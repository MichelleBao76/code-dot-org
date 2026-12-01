import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

import {ApiError} from '@code-dot-org/core/api';

import {
  MAX_PENDING_MILESTONES,
  PENDING_MILESTONES_KEY,
  flushPendingMilestones,
  isRetryable,
  pendingMilestoneCount,
  reportOrQueueMilestone,
  startPendingMilestoneSync,
  type MilestoneReport,
} from '../pendingMilestones';

const level = (levelId: number): MilestoneReport => ({
  scriptLevelId: `sl-${levelId}`,
  levelId,
  result: true,
});

const offline = () => new TypeError('Failed to fetch');
const httpError = (status: number) =>
  new ApiError('failed', {status, url: '/milestone', method: 'POST'});

let online = true;
beforeEach(() => {
  localStorage.clear();
  online = true;
  vi.spyOn(navigator, 'onLine', 'get').mockImplementation(() => online);
});
afterEach(() => vi.restoreAllMocks());

describe('reporting a finished level', () => {
  it('sends it right away when online', async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    expect(await reportOrQueueMilestone(level(1), {send, userId: 7})).toBe(
      'sent',
    );
    expect(send).toHaveBeenCalledWith(level(1));
    expect(pendingMilestoneCount(7)).toBe(0);
  });

  it('saves it on the device without trying when the browser is offline', async () => {
    online = false;
    const send = vi.fn();
    expect(await reportOrQueueMilestone(level(1), {send, userId: 7})).toBe(
      'queued',
    );
    expect(send).not.toHaveBeenCalled();
    expect(pendingMilestoneCount(7)).toBe(1);
  });

  it('saves it when the request cannot reach the server', async () => {
    const send = vi.fn().mockRejectedValue(offline());
    expect(await reportOrQueueMilestone(level(1), {send, userId: 7})).toBe(
      'queued',
    );
    expect(pendingMilestoneCount(7)).toBe(1);
  });

  it('does not keep a report the server rejected outright', async () => {
    const send = vi.fn().mockRejectedValue(httpError(403));
    expect(await reportOrQueueMilestone(level(1), {send, userId: 7})).toBe(
      'failed',
    );
    expect(pendingMilestoneCount(7)).toBe(0);
  });

  it('reports failure instead of throwing when storage is blocked', async () => {
    online = false;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    await expect(
      reportOrQueueMilestone(level(1), {send: vi.fn(), userId: 7}),
    ).resolves.toBe('failed');
  });

  it('keeps one report per level when a level is finished twice', async () => {
    online = false;
    await reportOrQueueMilestone(level(1), {send: vi.fn(), userId: 7});
    await reportOrQueueMilestone(level(1), {send: vi.fn(), userId: 7});
    await reportOrQueueMilestone(level(2), {send: vi.fn(), userId: 7});
    expect(pendingMilestoneCount(7)).toBe(2);
  });

  it('caps how many reports are kept', async () => {
    online = false;
    for (let id = 0; id < MAX_PENDING_MILESTONES + 5; id++) {
      await reportOrQueueMilestone(level(id), {send: vi.fn(), userId: 7});
    }
    expect(pendingMilestoneCount(7)).toBe(MAX_PENDING_MILESTONES);
  });
});

describe('sending saved reports after reconnecting', () => {
  beforeEach(async () => {
    online = false;
    for (const id of [1, 2, 3]) {
      await reportOrQueueMilestone(level(id), {send: vi.fn(), userId: 7});
    }
    online = true;
  });

  it('sends them oldest first and clears them', async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    expect(await flushPendingMilestones({send, userId: 7})).toBe(3);
    expect(send.mock.calls.map(([report]) => report.levelId)).toEqual([
      1, 2, 3,
    ]);
    expect(localStorage.getItem(PENDING_MILESTONES_KEY)).toBeNull();
  });

  it('stops and keeps the rest when the connection drops again', async () => {
    const send = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(offline());
    expect(await flushPendingMilestones({send, userId: 7})).toBe(1);
    expect(pendingMilestoneCount(7)).toBe(2);
  });

  it('drops a report the server rejects and keeps going', async () => {
    const send = vi
      .fn()
      .mockRejectedValueOnce(httpError(422))
      .mockResolvedValue(undefined);
    expect(await flushPendingMilestones({send, userId: 7})).toBe(2);
    expect(pendingMilestoneCount(7)).toBe(0);
  });

  it('retries later when the server is temporarily down', async () => {
    const send = vi.fn().mockRejectedValue(httpError(503));
    expect(await flushPendingMilestones({send, userId: 7})).toBe(0);
    expect(pendingMilestoneCount(7)).toBe(3);
  });

  it('only sends reports for the account using the device now', async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    expect(await flushPendingMilestones({send, userId: 8})).toBe(0);
    expect(await flushPendingMilestones({send, userId: null})).toBe(0);
    expect(send).not.toHaveBeenCalled();
    expect(pendingMilestoneCount(7)).toBe(3);
  });

  it('shares one run when asked twice at once', async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    const [a, b] = await Promise.all([
      flushPendingMilestones({send, userId: 7}),
      flushPendingMilestones({send, userId: 7}),
    ]);
    expect([a, b]).toEqual([3, 3]);
    expect(send).toHaveBeenCalledTimes(3);
  });

  it('sends on start and again whenever the browser reconnects', async () => {
    const send = vi.fn().mockRejectedValue(offline());
    const stop = startPendingMilestoneSync(() => ({send, userId: 7}));
    await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    send.mockResolvedValue(undefined);
    window.dispatchEvent(new Event('online'));
    await vi.waitFor(() => expect(pendingMilestoneCount(7)).toBe(0));
    stop();
  });
});

it('treats only lost connections and temporary server errors as retryable', () => {
  expect(isRetryable(offline())).toBe(true);
  expect(isRetryable(httpError(500))).toBe(true);
  expect(isRetryable(httpError(429))).toBe(true);
  expect(isRetryable(httpError(401))).toBe(false);
  expect(isRetryable(httpError(404))).toBe(false);
});

it('ignores unreadable saved data', () => {
  localStorage.setItem(PENDING_MILESTONES_KEY, '{oops');
  expect(pendingMilestoneCount(7)).toBe(0);
  localStorage.setItem(
    PENDING_MILESTONES_KEY,
    JSON.stringify([{levelId: 'x'}, {...level(1), userId: 7, queuedAt: 1}]),
  );
  expect(pendingMilestoneCount(7)).toBe(1);
});
