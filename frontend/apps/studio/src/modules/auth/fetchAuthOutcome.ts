import {ZodError} from 'zod';

import {DashboardApiClient} from '@code-dot-org/core/api';
import {recordError, logger} from '@code-dot-org/core/plugins/observability';

import type {AuthOutcome} from './types';

/**
 * Classifies a fetch error into a loggable tag string.
 *
 * @param err - The error to classify.
 * @returns `http_<status>`, `parse_error`, or `network_error`.
 */
function classifyError(err: Error): string {
  if (
    'response' in err &&
    (err as {response: unknown}).response instanceof Response
  ) {
    return `http_${(err as {response: Response}).response.status}`;
  }
  if (err instanceof ZodError || err instanceof SyntaxError) {
    return 'parse_error';
  }
  return 'network_error';
}

/**
 * The last outcome the server confirmed on this page. The root route checks
 * auth on every navigation, so without it a student who loses the connection
 * mid-lesson would get the auth error page instead of the next level. Kept in
 * memory only: a reload, or another tab, always asks the server again.
 */
let lastConfirmedOutcome: AuthOutcome | null = null;

/** Forgets the last confirmed outcome. For tests. */
export function resetLastConfirmedAuthOutcome(): void {
  lastConfirmedOutcome = null;
}

/**
 * Fetches `GET /api/v1/users/current` and maps the result to an {@link AuthOutcome}.
 * Never rejects — network and parse failures are caught and returned as `error` status.
 * Called from the root route's `beforeLoad` so auth is resolved before any render.
 *
 * When the request cannot reach the server at all (the device is offline),
 * the last outcome the server confirmed on this page is reused, so navigating
 * between already-loaded levels keeps working. The server still checks the
 * session on every request, so this never grants access the session lacks.
 *
 * @returns The resolved auth outcome.
 */
export async function fetchAuthOutcome(): Promise<AuthOutcome> {
  try {
    const response = await DashboardApiClient.users.getCurrent();
    lastConfirmedOutcome = response.is_signed_in
      ? {status: 'signed-in', ...response}
      : {status: 'signed-out'};
    return lastConfirmedOutcome;
  } catch (err) {
    const error = err as Error;
    // fetch rejects with a TypeError when no response arrives at all.
    if (error instanceof TypeError && lastConfirmedOutcome) {
      logger.warn('auth bootstrap: offline, reusing last confirmed outcome', {
        error_kind: 'network_error',
      });
      return lastConfirmedOutcome;
    }
    const tag = classifyError(error);
    const observabilityEventId = recordError(error, {error_kind: tag});
    logger.error('auth bootstrap: terminal failure', {
      error_kind: tag,
      event_id: observabilityEventId,
    });
    return {status: 'error', observabilityEventId};
  }
}
