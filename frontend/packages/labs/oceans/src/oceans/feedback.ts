import {AppMode} from './constants';
import type {State} from './state';

/**
 * Number of labeled examples at which the lab's own guides stop asking the
 * student to keep training ("Great work! ... continue when ready").
 */
export const ENOUGH_EXAMPLES = 30;

/** Accuracy at or above which a scored model counts as well trained. */
export const STRONG_ACCURACY = 0.9;

/** Accuracy below which a scored model clearly needs more training. */
export const WEAK_ACCURACY = 0.7;

export interface PerformanceFeedback {
  /** Message id in `i18n/oceans.json`. */
  key: string;
  options?: Record<string, unknown>;
  /** True when the student should be told to train more. */
  needsMoreTraining: boolean;
}

type FeedbackState = Pick<
  State,
  | 'appMode'
  | 'totalCorrectPredictions'
  | 'fishData'
  | 'yesCount'
  | 'noCount'
  | 'word'
>;

/**
 * Describes how well the trained model did and whether more training would
 * help, for screen readers on the results screen.
 *
 * Fish vs Trash and Creatures vs Trash have a right answer for every object,
 * so feedback follows the score. Word modes have no right answer (the meaning
 * of the word is the student's), so feedback follows the training instead:
 * how many examples there were and whether both labels were used.
 *
 * @returns The feedback, or null when the activity has none (the demo, which
 *   uses prepared training, or before results are ready).
 */
export const getPerformanceFeedback = (
  state: FeedbackState,
): PerformanceFeedback | null => {
  if (state.appMode === AppMode.CreaturesVTrashDemo) return null;

  const total = state.fishData.length;
  if (state.totalCorrectPredictions !== null) {
    if (total === 0) return null;
    const accuracy = state.totalCorrectPredictions / total;
    if (accuracy >= STRONG_ACCURACY) {
      return {key: 'a11yFeedbackStrong', needsMoreTraining: false};
    }
    if (accuracy >= WEAK_ACCURACY) {
      return {key: 'a11yFeedbackSomeMistakes', needsMoreTraining: true};
    }
    return {key: 'a11yFeedbackNeedsTraining', needsMoreTraining: true};
  }

  if (
    state.appMode !== AppMode.FishShort &&
    state.appMode !== AppMode.FishLong
  ) {
    return null;
  }

  const examples = state.yesCount + state.noCount;
  const word = state.word ?? '';
  if (state.yesCount === 0 || state.noCount === 0) {
    return {
      key: 'a11yFeedbackOneLabel',
      options: {word},
      needsMoreTraining: true,
    };
  }
  if (examples < ENOUGH_EXAMPLES) {
    return {
      key: 'a11yFeedbackFewExamples',
      options: {count: examples},
      needsMoreTraining: true,
    };
  }
  return {
    key: 'a11yFeedbackCheckWord',
    options: {word},
    needsMoreTraining: false,
  };
};
