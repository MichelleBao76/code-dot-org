import {describe, expect, it, vi} from 'vitest';

vi.mock('@tensorflow-models/mobilenet', () => ({load: vi.fn()}));
vi.mock('@tensorflow/tfjs', () => ({tensor: vi.fn()}));

import {AppMode} from '../../../src/oceans/constants';
import {resetState, setState} from '../../../src/oceans/state';
import {
  activeThemeParts,
  prepareParts,
  ThemedPartsOceanObject,
} from '../../../src/oceans/themeParts';
import {THEME_PARTS} from '../../../src/themes/parts';
import {resolveTheme} from '../../../src/themes/registry';
import {THEME_TEXT} from '../../../src/themes/text';
import {initFishData} from '../../../src/utils/fishData';
import {generateOcean} from '../../../src/utils/generateOcean';

const THEMED = ['weeds', 'recycling', 'wheat'] as const;

const useTheme = (id: string, appMode: string) => {
  resetState();
  setState({appMode, theme: resolveTheme(id)});
};

describe('theme parts', () => {
  it('prepares each option with normalized attributes and a one-hot ID', () => {
    for (const id of THEMED) {
      const parts = prepareParts(THEME_PARTS[id]);
      parts.slots.forEach(({slot, options}) => {
        const attrs = Object.values(slot.options)[0].knnData.length;
        options.forEach(option => {
          expect(option.knnData).toHaveLength(attrs + options.length);
          expect(option.fieldInfos).toHaveLength(option.knnData.length);
          option.knnData.forEach(v => {
            expect(v).toBeGreaterThanOrEqual(0);
            expect(v).toBeLessThanOrEqual(1);
          });
        });
      });
    }
  });

  it('only builds items from parts in Fish Short and Fish Long', () => {
    useTheme('wheat', AppMode.FishVTrash);
    expect(activeThemeParts()).toBeNull();
    useTheme('oceans', AppMode.FishShort);
    expect(activeThemeParts()).toBeNull();
    useTheme('wheat', AppMode.FishLong);
    expect(activeThemeParts()).not.toBeNull();
  });

  it('keeps Fish Short to three colours and three shapes per theme', () => {
    for (const id of THEMED) {
      useTheme(id, AppMode.FishShort);
      const short = activeThemeParts()!;
      useTheme(id, AppMode.FishLong);
      const long = activeThemeParts()!;
      expect(short.colors).toHaveLength(6);
      expect(long.colors.length).toBeGreaterThan(short.colors.length);
      expect(THEME_PARTS[id].words.short.flat()).toHaveLength(6);
    }
  });

  it('gives every item knnData the classifier can explain by part', () => {
    for (const id of THEMED) {
      useTheme(id, AppMode.FishShort);
      const item = new ThemedPartsOceanObject(1);
      item.randomize();
      expect(item.knnData!.length).toBe(item.fieldInfos.length);
      const partTypes = new Set(item.fieldInfos.map(f => f.partType));
      expect(partTypes).toEqual(
        new Set([...THEME_PARTS[id].slots.map(s => s.partType), 'colors']),
      );
      partTypes.forEach(partType =>
        expect(THEME_TEXT[id][partType] ?? partType).toBeTruthy(),
      );
    }
  });

  it('fills Fish Short with part-built theme items', () => {
    initFishData();
    useTheme('weeds', AppMode.FishShort);
    const ocean = generateOcean(12);
    expect(ocean).toHaveLength(12);
    ocean.forEach(item => expect(item).toBeInstanceOf(ThemedPartsOceanObject));
  });

  it('words every Fish Short and Fish Long line for the theme', () => {
    for (const id of THEMED) {
      for (const key of [
        'wordQuestionShort',
        'isThisFish',
        'fishshort-predicting-init1',
        'fishshort-pond-init1',
        'fishlong-training-pause1',
        'fishlong-pond-init1',
        'mostImportantParts',
      ]) {
        expect(THEME_TEXT[id][key]).toBeTruthy();
        expect(THEME_TEXT[id][key]).not.toMatch(/fish/i);
      }
    }
  });
});
