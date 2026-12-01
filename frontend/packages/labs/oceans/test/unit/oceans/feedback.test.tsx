import {cleanup, render} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import SceneDescription from '@/oceans/components/common/SceneDescription';
import {AppMode, Modes} from '@/oceans/constants';
import {ENOUGH_EXAMPLES, getPerformanceFeedback} from '@/oceans/feedback';
import I18n from '@/oceans/i18n';
import {TrashOceanObject} from '@/oceans/OceanObject';
import {getState, resetState, setState} from '@/oceans/state';

afterEach(cleanup);
beforeEach(() => {
  resetState();
  I18n.initI18n();
});

const objects = (count: number) =>
  Array.from({length: count}, (_, index) => new TrashOceanObject(index));

/** Feedback key for a scored activity with `correct` of 10 objects right. */
const scoredKey = (appMode: string, correct: number) =>
  getPerformanceFeedback({
    ...getState(),
    appMode,
    fishData: objects(10),
    totalCorrectPredictions: correct,
  })?.key;

describe('feedback for activities with a right answer', () => {
  it.each([
    [10, 'a11yFeedbackStrong'],
    [9, 'a11yFeedbackStrong'],
    [8, 'a11yFeedbackSomeMistakes'],
    [7, 'a11yFeedbackSomeMistakes'],
    [6, 'a11yFeedbackNeedsTraining'],
    [0, 'a11yFeedbackNeedsTraining'],
  ])('%i of 10 correct gives %s', (correct, key) => {
    expect(scoredKey(AppMode.FishVTrash, correct)).toBe(key);
    expect(scoredKey(AppMode.CreaturesVTrash, correct)).toBe(key);
  });

  it('only says the AI is ready when the score is strong', () => {
    const needsMore = (correct: number) =>
      getPerformanceFeedback({
        ...getState(),
        appMode: AppMode.FishVTrash,
        fishData: objects(10),
        totalCorrectPredictions: correct,
      })?.needsMoreTraining;
    expect(needsMore(9)).toBe(false);
    expect(needsMore(8)).toBe(true);
  });

  it('gives no feedback before there are results to score', () => {
    expect(
      getPerformanceFeedback({
        ...getState(),
        appMode: AppMode.FishVTrash,
        fishData: [],
        totalCorrectPredictions: 0,
      }),
    ).toBeNull();
  });
});

describe('feedback for word activities', () => {
  const wordFeedback = (yesCount: number, noCount: number) =>
    getPerformanceFeedback({
      ...getState(),
      appMode: AppMode.FishLong,
      fishData: objects(10),
      totalCorrectPredictions: null,
      word: 'angry',
      yesCount,
      noCount,
    });

  it('asks for both labels when every example got the same one', () => {
    expect(wordFeedback(12, 0)).toMatchObject({
      key: 'a11yFeedbackOneLabel',
      needsMoreTraining: true,
    });
    expect(wordFeedback(0, 40)?.key).toBe('a11yFeedbackOneLabel');
  });

  it('suggests more training below the guides’ "enough" point', () => {
    expect(wordFeedback(4, 5)).toMatchObject({
      key: 'a11yFeedbackFewExamples',
      options: {count: 9},
      needsMoreTraining: true,
    });
    expect(wordFeedback(ENOUGH_EXAMPLES - 1, 1)?.key).toBe(
      'a11yFeedbackCheckWord',
    );
  });

  it('asks the student to check the results once training is enough', () => {
    expect(wordFeedback(15, 15)).toMatchObject({
      key: 'a11yFeedbackCheckWord',
      options: {word: 'angry'},
      needsMoreTraining: false,
    });
  });

  it('works the same way in the short word activity', () => {
    expect(
      getPerformanceFeedback({
        ...getState(),
        appMode: AppMode.FishShort,
        fishData: objects(10),
        totalCorrectPredictions: null,
        yesCount: 2,
        noCount: 1,
      })?.key,
    ).toBe('a11yFeedbackFewExamples');
  });
});

it('gives no feedback in the demo, which uses prepared training', () => {
  expect(
    getPerformanceFeedback({
      ...getState(),
      appMode: AppMode.CreaturesVTrashDemo,
      fishData: objects(10),
      totalCorrectPredictions: null,
    }),
  ).toBeNull();
});

it('every feedback message exists and fills in its values', () => {
  for (const key of [
    'a11yFeedbackStrong',
    'a11yFeedbackSomeMistakes',
    'a11yFeedbackNeedsTraining',
  ]) {
    expect(I18n.t(key)).toMatch(/Train More/);
  }
  expect(I18n.t('a11yFeedbackOneLabel', {word: 'angry'})).toContain(
    'what is angry and what is not',
  );
  expect(I18n.t('a11yFeedbackFewExamples', {count: 1})).toContain(
    'only 1 example.',
  );
  expect(I18n.t('a11yFeedbackFewExamples', {count: 9})).toContain(
    'only 9 examples.',
  );
  expect(I18n.t('a11yFeedbackCheckWord', {word: 'angry'})).toContain(
    'what you mean by angry',
  );
});

describe('screen reader announcements', () => {
  it('reads the word results with advice to train more', () => {
    setState({
      currentMode: Modes.Pond,
      appMode: AppMode.FishLong,
      fishData: objects(20),
      totalPondFish: 6,
      word: 'angry',
      yesCount: 3,
      noCount: 4,
    });
    const {getByRole} = render(<SceneDescription state={getState()} />);
    expect(getByRole('status').textContent).toBe(
      'The AI classified 6 of 20 objects as angry. The AI learned from ' +
        'only 7 examples. More examples usually give better results. ' +
        'Choose Train More to add some.',
    );
  });

  it('reads a strong score as well trained', () => {
    setState({
      currentMode: Modes.Pond,
      appMode: AppMode.FishVTrash,
      fishData: objects(20),
      totalCorrectPredictions: 19,
    });
    const {getByRole} = render(<SceneDescription state={getState()} />);
    expect(getByRole('status').textContent).toBe(
      'The AI correctly classified 19 out of 20 objects. The AI is well ' +
        'trained. You can continue, or choose Train More to make it even ' +
        'better.',
    );
  });

  it('reads how many examples are labeled after each answer', () => {
    setState({currentMode: Modes.Training, isRunning: true, yesCount: 1});
    const {getByRole, rerender} = render(
      <SceneDescription state={getState()} />,
    );
    expect(getByRole('status').textContent).toBe(
      '1 example labeled so far. The next object is arriving. Answer when ' +
        'the buttons are ready.',
    );
    setState({noCount: 2});
    rerender(<SceneDescription state={getState()} />);
    expect(getByRole('status').textContent).toMatch(
      /^3 examples labeled so far\./,
    );
  });

  it('does not read a count before the first answer', () => {
    setState({currentMode: Modes.Training, isRunning: true});
    const {getByRole} = render(<SceneDescription state={getState()} />);
    expect(getByRole('status').textContent).toBe(
      'The next object is arriving. Answer when the buttons are ready.',
    );
  });
});
