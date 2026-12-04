import {act, cleanup, fireEvent, render} from '@testing-library/react';
import * as React from 'react';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';

import Guide from '../../../src/oceans/components/common/Guide';
import {AppMode, Modes} from '../../../src/oceans/constants';
import guide from '../../../src/oceans/models/guide';
import {
  getState,
  resetState,
  setState,
  setSetStateCallback,
} from '../../../src/oceans/state';

vi.mock('../../../src/oceans/models/soundLibrary', () => ({
  default: {playSound: vi.fn()},
}));
vi.mock('../../../src/oceans/i18n', () => ({
  default: {t: (key: string) => key},
}));
vi.mock('react-typist', () => ({
  default: ({children}: {children: React.ReactNode}) => <div>{children}</div>,
}));

beforeEach(() => {
  vi.useFakeTimers();
  Object.defineProperty(document, 'elementsFromPoint', {
    configurable: true,
    value: () => [],
  });
  resetState();
  setState({
    appMode: AppMode.FishVTrash,
    currentMode: Modes.Training,
    yesCount: 5,
    guideDismissals: [1, 2, 3, 4].map(n => `fishvtrash-training-init${n}`),
  });
});

afterEach(() => {
  setSetStateCallback(() => {});
  cleanup();
  resetState();
  vi.useRealTimers();
});

it('keeps skipped text visible after continuing past Did you know', () => {
  const {container, rerender} = render(<Guide />);
  setSetStateCallback(() => rerender(<Guide />));
  const clickContinue = () =>
    fireEvent.click(container.querySelector('.ocean-guide__info-button')!);

  clickContinue();
  expect(guide.getCurrentGuide()?.id).toBe('fishvtrash-training-pause1');
  expect(
    container.querySelector('.ocean-guide__final-text--shown'),
  ).not.toBeNull();
  clickContinue();
  expect(guide.getCurrentGuide()?.id).toBe('fishvtrash-training-pause1');

  act(() => vi.advanceTimersByTime(501));
  clickContinue();
  expect(guide.getCurrentGuide()?.id).toBe('fishvtrash-training-pause2');
  expect(getState().guideShowing).toBe(false);

  fireEvent.click(container.querySelector('.ocean-guide__bg')!);
  expect(guide.getCurrentGuide()?.id).toBe('fishvtrash-training-pause2');
  expect(
    container.querySelector('.ocean-guide__final-text--shown'),
  ).not.toBeNull();

  fireEvent.click(container.querySelector('.ocean-guide__bg')!);
  expect(guide.getCurrentGuide()?.id).toBe('fishvtrash-training-pause2');

  act(() => vi.advanceTimersByTime(500));
  expect(
    container.querySelector('.ocean-guide__final-text--shown')?.textContent,
  ).toBe('fishvtrash-training-pause2');
  fireEvent.click(container.querySelector('.ocean-guide__bg')!);
  expect(getState().guideDismissals).toContain('fishvtrash-training-pause2');
  expect(guide.getCurrentGuide()).toBeNull();
  expect(container.querySelector('.guide-dialog')).toBeNull();
});
