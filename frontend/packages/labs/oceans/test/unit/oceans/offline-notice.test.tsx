import {act, cleanup, render} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import ConnectivityStatus from '@/oceans/components/common/ConnectivityStatus';
import {AppMode} from '@/oceans/constants';
import I18n from '@/oceans/i18n';
import {offlineNoticeLines, offlineStageKeys} from '@/oceans/offlineActivities';
import {stopProgress} from '@/oceans/progress';
import {resetState} from '@/oceans/state';

const setOnline = (online: boolean) => {
  Object.defineProperty(navigator, 'onLine', {
    configurable: true,
    get: () => online,
  });
  act(() => {
    window.dispatchEvent(new Event(online ? 'online' : 'offline'));
  });
};

afterEach(() => {
  cleanup();
  stopProgress();
  Object.defineProperty(navigator, 'onLine', {
    configurable: true,
    get: () => true,
  });
});
beforeEach(() => {
  resetState();
  localStorage.clear();
  I18n.initI18n();
});

const text = (appMode: string | null, offlineActivities: string[] = []) =>
  offlineNoticeLines({appMode, offlineActivities}).map(line => line.text);

describe('what the offline notice lists', () => {
  it('lists every part of a training activity', () => {
    for (const mode of [
      AppMode.FishVTrash,
      AppMode.CreaturesVTrash,
      AppMode.FishShort,
    ]) {
      expect(text(mode)).toEqual([
        'You are offline. You can keep working in this activity.',
        'Available offline here: training the AI, watching it sort, and ' +
          'exploring the results.',
        'Needs internet: moving on to the next lesson.',
      ]);
    }
  });

  it('adds choosing a new word in the long word activity', () => {
    expect(text(AppMode.FishLong)[1]).toBe(
      'Available offline here: training the AI, watching it sort, ' +
        'exploring the results, and choosing a new word.',
    );
  });

  it('lists only sorting in the demo, which has no training or results', () => {
    expect(offlineStageKeys(AppMode.CreaturesVTrashDemo)).toEqual([
      'offlineStageSorting',
    ]);
    expect(text(AppMode.CreaturesVTrashDemo)[1]).toBe(
      'Available offline here: watching it sort.',
    );
  });

  it('lists activities the host has downloaded', () => {
    expect(text(AppMode.FishVTrash, ['Lesson 2', 'Lesson 3', ' '])).toEqual([
      'You are offline. You can keep working in this activity.',
      'Available offline here: training the AI, watching it sort, and ' +
        'exploring the results.',
      'Also downloaded for offline use: Lesson 2 and Lesson 3.',
      'Needs internet: other lessons that are not downloaded.',
    ]);
  });

  it('every stage message exists', () => {
    for (const mode of Object.values(AppMode)) {
      for (const key of offlineStageKeys(mode)) {
        expect(I18n.t(key)).not.toBe('');
      }
    }
  });
});

describe('connectivity status', () => {
  it('shows and announces the list when the connection drops', () => {
    const {container, getByRole} = render(
      <ConnectivityStatus
        state={{appMode: AppMode.FishLong, offlineActivities: ['Lesson 4']}}
      />,
    );
    expect(container.textContent).toBe('');
    setOnline(false);
    const status = getByRole('status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toContain('choosing a new word');
    expect(status.textContent).toContain(
      'Also downloaded for offline use: Lesson 4.',
    );
    setOnline(true);
    expect(getByRole('status').textContent).toContain(
      'Connection detected again',
    );
    expect(getByRole('status').textContent).not.toContain('Available offline');
  });

  it('updates the list when more activities finish downloading', () => {
    const {getByRole, rerender} = render(
      <ConnectivityStatus
        state={{appMode: AppMode.FishVTrash, offlineActivities: []}}
      />,
    );
    setOnline(false);
    expect(getByRole('status').textContent).toContain(
      'moving on to the next lesson',
    );
    rerender(
      <ConnectivityStatus
        state={{appMode: AppMode.FishVTrash, offlineActivities: ['Lesson 2']}}
      />,
    );
    expect(getByRole('status').textContent).toContain('Lesson 2');
  });
});
