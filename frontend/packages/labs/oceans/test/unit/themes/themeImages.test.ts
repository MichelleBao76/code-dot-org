import {beforeEach, describe, expect, it, vi} from 'vitest';

vi.mock('@tensorflow-models/mobilenet', () => ({load: vi.fn()}));
vi.mock('@tensorflow/tfjs', () => ({tensor: vi.fn()}));
vi.mock('../../../src/utils/loadImage', () => ({
  loadImage: vi.fn((src: string) =>
    Promise.resolve({src: `http://localhost${src}`, width: 10, height: 10}),
  ),
}));

import {AppMode, Modes} from '../../../src/oceans/constants';
import {backgroundPathForMode} from '../../../src/oceans/helpers';
import I18n from '../../../src/oceans/i18n';
import guidesHoc from '../../../src/oceans/models/guidesHoc';
import {
  FishOceanObject,
  loadAllSeaCreatureImages,
  loadAllTrashImages,
  loadAllYesItemImages,
  SeaCreatureOceanObject,
  ThemedYesOceanObject,
  themeHasYesImages,
  TrashOceanObject,
} from '../../../src/oceans/OceanObject';
import {resetState, setState} from '../../../src/oceans/state';
import {THEME_IMAGES} from '../../../src/themes/images';
import {resolveTheme, THEMES} from '../../../src/themes/registry';
import {THEME_TEXT} from '../../../src/themes/text';
import {initFishData} from '../../../src/utils/fishData';
import {generateOcean} from '../../../src/utils/generateOcean';

const THEMED = ['weeds', 'recycling', 'wheat'] as const;

const useTheme = (id: string) => {
  resetState();
  setState({
    appMode: AppMode.FishVTrash,
    loadTrashImages: true,
    theme: resolveTheme(id),
  });
};

beforeEach(() => {
  initFishData();
});

describe('theme dictionary', () => {
  it('has images and text for every themed ID', () => {
    for (const id of THEMED) {
      expect(THEMES[id].id).toBe(id);
      expect(THEME_IMAGES[id].images?.yesItems?.length).toBeGreaterThan(0);
      expect(THEME_IMAGES[id].images?.noItems?.length).toBeGreaterThan(0);
      expect(THEME_TEXT[id].isThisAFish).toMatch(/\?$/);
    }
  });

  it('resolves the selected ID to its images', () => {
    for (const id of THEMED) {
      expect(resolveTheme(id).images.yesItems).toEqual(
        THEME_IMAGES[id].images?.yesItems,
      );
    }
    expect(resolveTheme('oceans').images.yesItems).toEqual([]);
  });
});

describe('theme images in the game', () => {
  it('replaces fish with the theme yes images', () => {
    for (const id of THEMED) {
      useTheme(id);
      expect(themeHasYesImages()).toBe(true);
      const ocean = generateOcean(10, 0, true, false, false);
      expect(ocean.every(item => item instanceof ThemedYesOceanObject)).toBe(
        true,
      );
    }
  });

  it('still generates fish for Oceans', () => {
    useTheme('oceans');
    expect(themeHasYesImages()).toBe(false);
    const ocean = generateOcean(10, 0, true, false, false);
    expect(ocean.every(item => item instanceof FishOceanObject)).toBe(true);
  });

  it('gives each themed item its alt text', async () => {
    useTheme('wheat');
    await loadAllYesItemImages();
    const item = new ThemedYesOceanObject(1);
    item.randomize();
    expect(item.image).toBeDefined();
    expect(item.altText).toMatch(/wheat/i);
  });

  it('replaces trash with the theme no images', async () => {
    useTheme('weeds');
    await loadAllTrashImages();
    const item = new TrashOceanObject(1);
    item.randomize();
    expect([
      'A tomato plant.',
      'A head of lettuce.',
      'A carrot.',
      'A sunflower.',
      'A pepper plant.',
    ]).toContain(item.altText);
  });

  it('replaces sea creatures with the theme belongs images', async () => {
    for (const id of THEMED) {
      useTheme(id);
      setState({appMode: AppMode.CreaturesVTrash, loadCreatureImages: true});
      await loadAllSeaCreatureImages();
      const item = new SeaCreatureOceanObject(1);
      item.randomize();
      expect(THEME_IMAGES[id].images?.belongsItems?.length).toBeGreaterThan(0);
      expect(item.altText).toBeTruthy();
      expect(item.altText).not.toMatch(/sea|ocean|crab|octopus|starfish/i);
    }
  });

  it('uses the theme background and classroom', () => {
    useTheme('recycling');
    const {background, classroom} = resolveTheme('recycling').images;
    expect(backgroundPathForMode(Modes.Predicting)).toBe(background);
    expect(backgroundPathForMode(Modes.Pond)).toBe(background);
    expect(backgroundPathForMode(Modes.Training)).toBe(classroom);

    useTheme('oceans');
    expect(backgroundPathForMode(Modes.Predicting)).not.toBe(background);
    expect(backgroundPathForMode(Modes.Training)).not.toBe(classroom);
  });

  it('marks each guide picture with a role a theme can swap', () => {
    const roles = guidesHoc
      .map(entry => entry.imageRole)
      .filter((role): role is NonNullable<typeof role> => !!role);
    expect(new Set(roles)).toEqual(
      new Set(['bottle', 'can', 'seahorse', 'turtle']),
    );
    expect(resolveTheme('wheat').images.guide?.can).toBeTruthy();
    expect(resolveTheme('oceans').images.guide).toBeUndefined();
  });
});

describe('theme text', () => {
  it('asks each theme question through theme text', () => {
    I18n.initI18n({}, THEME_TEXT.wheat);
    expect(I18n.t('isThisAFish')).toBe('Is this wheat?');
    expect(I18n.t('fish')).toBe('Wheat');

    I18n.initI18n({}, {});
    expect(I18n.t('isThisAFish')).toBe('Is this a fish?');
  });

  it('themes every Creatures line', () => {
    for (const id of THEMED) {
      for (const key of [
        'doesThisBelongInWater',
        'waterCreature',
        'creaturesvtrashdemo-predicting-init1',
        'creaturesvtrashdemo-predicting-init2',
        'creaturesvtrashdemo-predicting-init3',
        'creaturesvtrashdemo-predicting-pause1',
        'creaturesvtrashdemo-predicting-pause2',
        'creaturesvtrash-training-init1',
        'creaturesvtrash-training-init2',
        'creaturesvtrash-training-init4',
        'creaturesvtrash-training-init5',
        'creaturesvtrash-predicting-init1',
        'creaturesvtrash-pond-init1',
      ]) {
        expect(THEME_TEXT[id][key]).toBeTruthy();
        expect(THEME_TEXT[id][key]).not.toMatch(/ocean|fish|water|sea/i);
      }
    }
  });

  it('replaces both ocean facts in every theme', () => {
    for (const id of THEMED) {
      for (const key of [
        'fishvtrash-training-pause1',
        'fishvtrash-training-pause3',
      ]) {
        expect(THEME_TEXT[id][key]).toBeTruthy();
        expect(THEME_TEXT[id][key]).not.toMatch(/ocean|fish/i);
      }
    }
  });
});
