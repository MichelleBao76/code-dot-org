import {beforeEach, expect, it, vi} from 'vitest';

const load = vi.fn();
vi.mock('@tensorflow-models/mobilenet', () => ({load}));

beforeEach(() => {
  vi.resetModules();
  load.mockReset();
});

it('loads the image model once and reuses it for later activities', async () => {
  load.mockResolvedValue({infer: vi.fn()});
  const {initMobilenet} = await import('@/oceans/OceanObject');
  await initMobilenet();
  await initMobilenet();
  await Promise.all([initMobilenet(), initMobilenet()]);
  expect(load).toHaveBeenCalledTimes(1);
});

it('tries again after a failed load, such as starting offline', async () => {
  load
    .mockRejectedValueOnce(new TypeError('Failed to fetch'))
    .mockResolvedValue({infer: vi.fn()});
  const {initMobilenet} = await import('@/oceans/OceanObject');
  await expect(initMobilenet()).rejects.toThrow('Failed to fetch');
  await expect(initMobilenet()).resolves.toBeUndefined();
  expect(load).toHaveBeenCalledTimes(2);
});
