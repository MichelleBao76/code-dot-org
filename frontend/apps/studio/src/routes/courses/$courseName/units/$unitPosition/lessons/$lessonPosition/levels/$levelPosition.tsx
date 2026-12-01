import {Alert, Snackbar, Typography} from '@mui/material';
import {createFileRoute, notFound, useRouter} from '@tanstack/react-router';
import {useCallback, useEffect, useState} from 'react';

import {
  DashboardApiClient,
  coursesKeys,
  levelsKeys,
} from '@code-dot-org/core/api';
import {Lab} from '@code-dot-org/lab/host';

import {currentMilestoneContext} from '@/modules/labs/progress/milestoneSync';
import {
  reportOrQueueMilestone,
  type ReportOutcome,
} from '@/modules/labs/progress/pendingMilestones';
import FullHeightLabFrame from '@/modules/labs/router/FullHeightLabFrame';
import {getLabEntrypointByAppName} from '@/modules/labs/router/getLabEntrypointByAppName';
import LevelNavigation from '@/modules/labs/router/LevelNavigation';
import {
  CourseLevelNotFoundError,
  nextDestination,
  resolveCourseLevel,
} from '@/modules/labs/router/resolveCourseLevel';
import queryClient from '@/modules/router/queryClient';
// Register fish/standalone_video level kinds before the loader fetches level
// properties, so per-level fields (mode, displayName) survive the parse.
import '@/modules/labs/oceans/levelKinds';

// Lazy, once. Memoizing the promise — rather than a boolean flipped before the
// await resolves — means concurrent callers await the same in-flight
// registration instead of racing past a half-set flag.
const registration: {promise?: Promise<void>} = {};
function registerCourseFixtures(): Promise<void> {
  return (registration.promise ??= (async () => {
    const [{registerMockFixture}, {oceansCourseFixtures}] = await Promise.all([
      import('@code-dot-org/core/api/mocks'),
      import('@/modules/labs/oceans/fixtures'),
    ]);
    oceansCourseFixtures.forEach(route => registerMockFixture(route));
  })());
}

export const Route = createFileRoute(
  '/courses/$courseName/units/$unitPosition/lessons/$lessonPosition/levels/$levelPosition',
)({
  loader: async ({params}) => {
    const {
      courseName,
      lessonPosition: lessonPosStr,
      levelPosition: levelPosStr,
    } = params;
    const unitPosition = parseInt(params.unitPosition, 10);
    const lessonPosition = parseInt(lessonPosStr, 10);
    const levelPosition = parseInt(levelPosStr, 10);
    if (
      !Number.isInteger(unitPosition) ||
      !Number.isInteger(lessonPosition) ||
      !Number.isInteger(levelPosition)
    ) {
      throw notFound();
    }

    if (import.meta.env.VITE_API_MODE === 'msw') {
      await registerCourseFixtures();
    }

    // gcTime: keep the course data for the whole visit. It is small, and the
    // next level in the lesson reuses it, so Continue still works if the
    // connection drops while a student spends a long time on one level.
    const structure = await queryClient.ensureQueryData({
      gcTime: Infinity,
      queryKey: coursesKeys.structure(courseName, unitPosition),
      queryFn: () =>
        DashboardApiClient.courses.getScriptStructure({
          course: courseName,
          unitPosition,
        }),
    });

    const scriptName = structure.lessons.find(
      l => l.position === lessonPosition,
    )?.script_name;
    if (!scriptName) {
      throw notFound();
    }

    // Keyed by lesson so every level in the lesson shares one cached fetch.
    const levelPropertiesMap = await queryClient.ensureQueryData({
      gcTime: Infinity,
      queryKey: levelsKeys.properties(
        undefined,
        undefined,
        scriptName,
        lessonPosition,
      ),
      queryFn: () =>
        DashboardApiClient.levels.getLevelProperties({
          scriptName,
          lessonPosition,
        }),
    });

    const resolved = (() => {
      try {
        return resolveCourseLevel(
          structure,
          levelPropertiesMap,
          lessonPosition,
          levelPosition,
        );
      } catch (error) {
        // Only a genuine position-not-found becomes a 404; unexpected errors
        // (bugs, malformed data) propagate instead of masquerading as notFound.
        if (error instanceof CourseLevelNotFoundError) {
          throw notFound();
        }
        throw error;
      }
    })();

    const LabEntrypoint = getLabEntrypointByAppName(
      resolved.properties.appName,
    );

    return {resolved, LabEntrypoint};
  },
  // The lab is full-bleed and fills the viewport itself (FullHeightLabFrame);
  // suppress the global StudioFooter so it doesn't sit below the fold.
  staticData: {hideFooter: true},
  // Preserve the whole query string. The oceans lab reads its own URL flags
  // (?guide, ?testFreeze, ?tts) straight from location.search, so we must not
  // strip to a known subset — pass search through untouched.
  validateSearch: (search: Record<string, unknown>) => search,
  // Title is set here, not in a component effect: HeadContent manages it per
  // matched route, so it needs no cleanup and is restored on navigation.
  head: ({loaderData}) => {
    const props = loaderData?.resolved.properties as
      | {displayName?: string}
      | undefined;
    const name =
      props?.displayName ?? loaderData?.resolved.scriptTitle ?? 'CodeAI';
    return {meta: [{title: `${name} | CodeAI`}]};
  },
  component: CourseLevelRoute,
  notFoundComponent: () => (
    // h1: this is the only heading on the page when the not-found state renders.
    <Typography variant="h5" component="h1" sx={{p: 4}}>
      Level not found.
    </Typography>
  ),
});

function CourseLevelRoute() {
  const {resolved, LabEntrypoint} = Route.useLoaderData();
  const router = useRouter();

  // Set when Continue is held because the next page needs the internet.
  const [offlineHold, setOfflineHold] = useState<ReportOutcome | null>(null);
  useEffect(() => {
    if (!offlineHold) return;
    const clear = () => setOfflineHold(null);
    window.addEventListener('online', clear);
    return () => window.removeEventListener('online', clear);
  }, [offlineHold]);

  const onContinue = useCallback(async () => {
    // Never rejects: offline, the report is saved on this device and sent on
    // reconnect, so a failed report never strands the student.
    const outcome = await reportOrQueueMilestone(
      {
        scriptLevelId: resolved.scriptLevelId,
        levelId: resolved.levelId,
        result: true,
      },
      currentMilestoneContext(),
    );

    const dest = nextDestination(resolved);
    if ('to' in dest) {
      // The next level in the lesson uses data already loaded for this one,
      // so it opens offline too.
      router.navigate({to: dest.to});
    } else if (navigator.onLine === false) {
      // A full page load offline would show the browser's offline page and
      // leave the lesson. Stay here and say why.
      setOfflineHold(outcome);
    } else {
      window.location.href = dest.href;
    }
  }, [resolved, router]);

  return (
    <FullHeightLabFrame>
      <LevelNavigation
        currentPosition={resolved.position}
        levels={resolved.levels}
      />
      <Lab
        levelId={resolved.levelId}
        levelPropertiesMap={{[String(resolved.levelId)]: resolved.properties}}
      >
        {LabEntrypoint ? (
          <LabEntrypoint onContinue={onContinue} />
        ) : (
          // h1: this is the only heading visible when no lab entrypoint exists.
          <Typography variant="h6" component="h1" sx={{p: 4}}>
            Unsupported level type: {resolved.properties.appName}
          </Typography>
        )}
      </Lab>
      <Snackbar
        open={offlineHold !== null}
        anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
      >
        <Alert
          severity="info"
          role="status"
          onClose={() => setOfflineHold(null)}
        >
          {offlineHold === 'failed'
            ? 'You are offline, and your progress could not be saved. ' +
              'Connect to the internet and try again.'
            : 'You are offline. Your progress is saved and will be sent ' +
              'when you reconnect. Connect to the internet to go on.'}
        </Alert>
      </Snackbar>
    </FullHeightLabFrame>
  );
}
