import {ApiError} from '@code-dot-org/core/api';

/** One level-completion report, as sent to the milestone endpoint. */
export interface MilestoneReport {
  scriptLevelId: string;
  levelId: number;
  result: boolean;
}

/** Sends one report; rejects when it could not be delivered. */
export type SendMilestone = (report: MilestoneReport) => Promise<void>;

interface PendingMilestone extends MilestoneReport {
  /**
   * Who completed the level. Reports are only sent while the same account
   * (or the same signed-out visitor) is using the device, so a report never
   * lands on someone else's account on a shared device.
   */
  userId: number | null;
  queuedAt: number;
}

export const PENDING_MILESTONES_KEY = 'codeai-pending-milestones-v1';

/** Keeps a long offline stretch from filling the device's storage. */
export const MAX_PENDING_MILESTONES = 200;

export type ReportOutcome = 'sent' | 'queued' | 'failed';

/**
 * True when sending again later could work: no response arrived (offline,
 * DNS, dropped connection) or the server was temporarily unavailable. A
 * rejection such as 403 or 422 would fail the same way every time.
 */
export function isRetryable(error: unknown): boolean {
  if (!(error instanceof ApiError)) return true;
  return error.status >= 500 || error.status === 408 || error.status === 429;
}

function read(): PendingMilestone[] {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(PENDING_MILESTONES_KEY) ?? '[]',
    );
    return Array.isArray(parsed)
      ? parsed.filter(
          (item): item is PendingMilestone =>
            typeof item === 'object' &&
            item !== null &&
            typeof item.scriptLevelId === 'string' &&
            typeof item.levelId === 'number' &&
            typeof item.result === 'boolean' &&
            (item.userId === null || typeof item.userId === 'number'),
        )
      : [];
  } catch {
    return [];
  }
}

/** @returns false when storage is blocked or full. */
function write(items: PendingMilestone[]): boolean {
  try {
    if (items.length === 0) localStorage.removeItem(PENDING_MILESTONES_KEY);
    else localStorage.setItem(PENDING_MILESTONES_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

const sameReport = (a: PendingMilestone, b: PendingMilestone) =>
  a.userId === b.userId &&
  a.scriptLevelId === b.scriptLevelId &&
  a.levelId === b.levelId;

function enqueue(report: MilestoneReport, userId: number | null): boolean {
  const item: PendingMilestone = {...report, userId, queuedAt: Date.now()};
  // Finishing a level twice offline needs one report, with the latest result.
  const items = read().filter(existing => !sameReport(existing, item));
  items.push(item);
  return write(items.slice(-MAX_PENDING_MILESTONES));
}

/** Number of reports waiting to be sent for this user. */
export function pendingMilestoneCount(userId: number | null): number {
  return read().filter(item => item.userId === userId).length;
}

/**
 * Reports a completed level, or saves the report on this device to send
 * later when the connection is down. Never rejects, so a failed report never
 * keeps the student from moving on.
 */
export async function reportOrQueueMilestone(
  report: MilestoneReport,
  {send, userId}: {send: SendMilestone; userId: number | null},
): Promise<ReportOutcome> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return enqueue(report, userId) ? 'queued' : 'failed';
  }
  try {
    await send(report);
    return 'sent';
  } catch (error) {
    if (isRetryable(error) && enqueue(report, userId)) return 'queued';
    return 'failed';
  }
}

let flushing: Promise<number> | null = null;
/** Set when a flush is asked for while one runs (say, a reconnect). */
let flushAgain: {send: SendMilestone; userId: number | null} | null = null;

async function sendPending(
  send: SendMilestone,
  userId: number | null,
): Promise<number> {
  let delivered = 0;
  for (const item of read().filter(pending => pending.userId === userId)) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) break;
    try {
      await send({
        scriptLevelId: item.scriptLevelId,
        levelId: item.levelId,
        result: item.result,
      });
      delivered++;
    } catch (error) {
      if (isRetryable(error)) break;
    }
    // Delivered or rejected for good: either way it should not be resent.
    // Re-read so reports queued meanwhile are kept.
    write(read().filter(existing => !sameReport(existing, item)));
  }
  return delivered;
}

/**
 * Sends this user's saved reports, oldest first. Stops at the first one that
 * still cannot be delivered and keeps it and the rest for next time; drops a
 * report the server rejects outright. Concurrent calls share one run.
 *
 * @returns How many reports were delivered.
 */
export function flushPendingMilestones({
  send,
  userId,
}: {
  send: SendMilestone;
  userId: number | null;
}): Promise<number> {
  if (flushing) {
    // The running pass may already have given up on a dropped connection;
    // run once more when it ends so this request is not lost.
    flushAgain = {send, userId};
    return flushing;
  }
  // Cleared in a .finally() rather than inside the run: with nothing to send,
  // the run finishes before `flushing` is assigned, and clearing it there
  // would leave a finished run blocking every later one.
  flushing = (async () => {
    let delivered = await sendPending(send, userId);
    while (flushAgain) {
      const next: {send: SendMilestone; userId: number | null} = flushAgain;
      flushAgain = null;
      delivered += await sendPending(next.send, next.userId);
    }
    return delivered;
  })().finally(() => {
    flushing = null;
  });
  return flushing;
}

/**
 * Sends saved reports now and whenever the browser reconnects.
 *
 * @param getContext - Read on every attempt, so a sign-in or sign-out in
 *   between is respected.
 * @returns A function that stops listening.
 */
export function startPendingMilestoneSync(
  getContext: () => {send: SendMilestone; userId: number | null},
): () => void {
  const flush = () => {
    void flushPendingMilestones(getContext());
  };
  flush();
  window.addEventListener('online', flush);
  return () => window.removeEventListener('online', flush);
}
