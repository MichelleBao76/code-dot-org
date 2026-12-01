import {AppMode} from './constants';
import I18n from './i18n';
import type {State} from './state';

/**
 * Message ids for the parts of the current activity a student can still do
 * offline.
 *
 * Once the lab has loaded, everything it needs is in memory: images and
 * sounds are bundled, and the image model is loaded during the loading
 * screen. So every part of the activity that is already open keeps working
 * without a connection. Moving on to another lesson loads a new page and
 * needs the internet, unless the host has downloaded it (see
 * `offlineActivities`).
 */
export const offlineStageKeys = (appMode: State['appMode']): string[] => {
  switch (appMode) {
    case AppMode.CreaturesVTrashDemo:
      // The demo uses prepared training and ends after sorting.
      return ['offlineStageSorting'];
    case AppMode.FishLong:
      return [
        'offlineStageTraining',
        'offlineStageSorting',
        'offlineStageResults',
        'offlineStageNewWord',
      ];
    default:
      return [
        'offlineStageTraining',
        'offlineStageSorting',
        'offlineStageResults',
      ];
  }
};

/** Joins items as a sentence list in the lab's language ("a, b, and c"). */
const joinList = (items: string[]): string => {
  try {
    return new Intl.ListFormat(I18n.getLocale(), {
      style: 'long',
      type: 'conjunction',
    }).format(items);
  } catch {
    return items.join(', ');
  }
};

/**
 * The lines of the offline notice: what still works in this activity, any
 * other activities the host has downloaded, and what needs the internet.
 */
export const offlineNoticeLines = (
  state: Pick<State, 'appMode' | 'offlineActivities'>,
): Array<{key: string; text: string}> => {
  const stages = offlineStageKeys(state.appMode).map(key => I18n.t(key));
  const downloaded = (state.offlineActivities ?? []).filter(
    name => name.trim() !== '',
  );
  const lines = [
    {key: 'offlineNotice', text: I18n.t('offlineNotice')},
    {
      key: 'offlineAvailableHere',
      text: I18n.t('offlineAvailableHere', {stages: joinList(stages)}),
    },
  ];
  if (downloaded.length > 0) {
    lines.push({
      key: 'offlineAvailableDownloaded',
      text: I18n.t('offlineAvailableDownloaded', {
        activities: joinList(downloaded),
      }),
    });
  }
  lines.push({
    key:
      downloaded.length > 0
        ? 'offlineNeedsInternet'
        : 'offlineNeedsInternetAll',
    text: I18n.t(
      downloaded.length > 0
        ? 'offlineNeedsInternet'
        : 'offlineNeedsInternetAll',
    ),
  });
  return lines;
};
