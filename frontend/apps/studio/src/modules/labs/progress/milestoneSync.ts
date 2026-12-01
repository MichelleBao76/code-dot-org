import {DashboardApiClient, usersKeys} from '@code-dot-org/core/api';

import {queryClient} from '@/modules/queryClient';

import type {SendMilestone} from './pendingMilestones';

const send: SendMilestone = report =>
  DashboardApiClient.activities.reportMilestone({
    // `userId` is a required positional segment of the milestone route that
    // the controller never reads — identity comes from `current_user`
    // (session). Pass 0 so the real id is never exposed in a network
    // intercept.
    userId: 0,
    ...report,
  });

/**
 * How to send milestone reports right now, and for whom. The user comes from
 * the cache the root route primes, so it is current after a sign-in or
 * sign-out; null means a signed-out visitor.
 */
export function currentMilestoneContext(): {
  send: SendMilestone;
  userId: number | null;
} {
  const user = queryClient.getQueryData(usersKeys.currentUser()) as
    | {id?: number}
    | undefined;
  return {send, userId: typeof user?.id === 'number' ? user.id : null};
}
