import messages from '../../i18n/oceans.json';
import type {AppModeValue} from '../oceans/constants';

import {THEME_IMAGES} from './images';
import {THEME_PARTS} from './parts';
import {THEME_TEXT} from './text';
import type {OceansTheme, ResolvedOceansTheme} from './types';

const appModes = new Set<AppModeValue>([
  'fishvtrash',
  'creaturesvtrashdemo',
  'creaturesvtrash',
  'short',
  'long',
]);

const defaultTheme: OceansTheme = {
  id: 'oceans',
  name: 'AI for Oceans',
  modes: [
    'fishvtrash',
    'creaturesvtrashdemo',
    'creaturesvtrash',
    'short',
    'long',
  ],
  colors: {},
  images: {},
  terms: {},
};

/** Theme IDs. The selected ID is the key into THEMES and THEME_IMAGES. */
export type ThemeId = 'oceans' | 'weeds' | 'recycling' | 'wheat';

/**
 * Every theme, keyed by ID. The lab looks up the selected theme here; its
 * images come from THEME_IMAGES[id] and its text from THEME_TEXT[id].
 * Colors are contrast-checked: text on surface and the light text on the
 * warning-colored Continue / Run / Finish buttons both pass WCAG AA.
 */
export const THEMES: Record<ThemeId, OceansTheme> = {
  oceans: defaultTheme,
  weeds: {
    id: 'weeds',
    name: 'AI for Gardens (Weeds)',
    modes: [
      'fishvtrash',
      'creaturesvtrashdemo',
      'creaturesvtrash',
      'short',
      'long',
    ],
    colors: {
      primary: '#6aa84f',
      accent: '#3d7a35',
      warning: '#2f5d2a',
      text: '#2b3a22',
      surface: '#f4f1e6',
    },
    ...THEME_IMAGES.weeds,
    terms: {yesLabel: 'weed', noLabel: 'not a weed', place: 'the garden'},
    text: {en: THEME_TEXT.weeds},
    parts: THEME_PARTS.weeds,
  },
  recycling: {
    id: 'recycling',
    name: 'AI for Recycling',
    modes: [
      'fishvtrash',
      'creaturesvtrashdemo',
      'creaturesvtrash',
      'short',
      'long',
    ],
    colors: {
      primary: '#2f8fd6',
      accent: '#3aa865',
      warning: '#1f5f8b',
      text: '#1e2d38',
      surface: '#ffffff',
    },
    ...THEME_IMAGES.recycling,
    terms: {
      yesLabel: 'recyclable',
      noLabel: 'not recyclable',
      place: 'the recycling bin',
    },
    text: {en: THEME_TEXT.recycling},
    parts: THEME_PARTS.recycling,
  },
  wheat: {
    id: 'wheat',
    name: 'AI for Farms (Wheat)',
    modes: [
      'fishvtrash',
      'creaturesvtrashdemo',
      'creaturesvtrash',
      'short',
      'long',
    ],
    colors: {
      primary: '#d9a22e',
      accent: '#8a5a2e',
      warning: '#7a4a1e',
      text: '#3a2a14',
      surface: '#fdf6e3',
    },
    ...THEME_IMAGES.wheat,
    terms: {yesLabel: 'wheat', noLabel: 'not wheat', place: 'the field'},
    text: {en: THEME_TEXT.wheat},
    parts: THEME_PARTS.wheat,
  },
};

const themes: OceansTheme[] = Object.values(THEMES);

const findTheme = (id?: string): OceansTheme | undefined =>
  id && Object.prototype.hasOwnProperty.call(THEMES, id)
    ? THEMES[id as ThemeId]
    : undefined;

const fallbackColors = {
  primary: '#3fa2f7',
  accent: '#3fbed5',
  success: '#56c568',
  danger: '#eb5757',
  warning: '#febe40',
  text: '#2f353e',
  surface: '#ffffff',
};

const fallbackImages = {
  background: '',
  yesItems: [],
  noItems: [],
  belongsItems: [],
};

export const themeRegistry: ReadonlyArray<OceansTheme> = themes;

export const resolveTheme = (id?: string): ResolvedOceansTheme => {
  const theme = findTheme(id) ?? defaultTheme;
  return {
    ...theme,
    colors: {...fallbackColors, ...theme.colors},
    images: {...fallbackImages, ...theme.images},
    altText: theme.altText ?? {},
    terms: {
      yesLabel: 'fish',
      noLabel: 'not fish',
      place: 'the water',
      ...theme.terms,
    },
  };
};

export const isThemeModeSupported = (
  themeId: string,
  mode: string,
): boolean => {
  const theme = findTheme(themeId);
  return !!theme && theme.modes.includes(mode as AppModeValue);
};

export const contrastRatio = (
  foreground: string,
  background: string,
): number => {
  const luminance = (color: string): number => {
    if (!/^#[\da-f]{6}$/i.test(color)) return NaN;
    const channels = color
      .slice(1)
      .match(/.{2}/g)!
      .map(channel => parseInt(channel, 16) / 255);
    const [r, g, b] = channels.map(value =>
      value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const a = luminance(foreground);
  const b = luminance(background);
  return Number.isFinite(a) && Number.isFinite(b)
    ? (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    : NaN;
};

export const validateTheme = (theme: OceansTheme): string[] => {
  const errors: string[] = [];
  if (!/^[a-z0-9-]+$/.test(theme.id))
    errors.push('id must contain lowercase letters, numbers, or hyphens');
  if (!theme.name.trim()) errors.push('name is required');
  if (!theme.modes.length) errors.push('at least one mode is required');
  theme.modes.forEach(mode => {
    if (!appModes.has(mode)) errors.push(`unsupported mode: ${mode}`);
  });
  Object.entries(theme.colors).forEach(([token, value]) => {
    if (!/^#[\da-f]{6}$/i.test(value ?? ''))
      errors.push(`colors.${token} must be a six-digit hex color`);
  });
  const textColor = theme.colors.text ?? fallbackColors.text;
  const surface = theme.colors.surface ?? fallbackColors.surface;
  const ratio = contrastRatio(textColor, surface);
  if (!Number.isFinite(ratio) || ratio < 4.5)
    errors.push('text and surface colors must meet WCAG AA contrast (4.5:1)');
  Object.entries(theme.images ?? {}).forEach(([set, paths]) => {
    if (set === 'background' || !Array.isArray(paths)) return;
    paths.forEach(path => {
      if (!theme.altText?.[path]?.trim())
        errors.push(`images.${set} entry ${path} needs altText`);
    });
  });
  // Part names and words are the theme's own keys, so its text defines them.
  const partKeys = new Set([
    ...(theme.parts?.slots ?? []).map(slot => slot.partType),
    ...Object.values(theme.parts?.words ?? {}).flat(2),
  ]);
  Object.values(theme.text ?? {}).forEach(localeStrings => {
    Object.keys(localeStrings).forEach(key => {
      if (!(key in messages) && !partKeys.has(key))
        errors.push(`text key ${key} is not defined in i18n/oceans.json`);
    });
  });
  if (theme.parts) {
    const english = theme.text?.en ?? {};
    partKeys.forEach(key => {
      if (!(key in messages) && !english[key])
        errors.push(`parts key ${key} needs English text`);
    });
    const earlierKeys = new Set<string>();
    theme.parts.slots.forEach(slot => {
      Object.values(slot.options).forEach(option =>
        [...(option.notWith ?? []), ...(option.onlyWith ?? [])].forEach(key => {
          if (!earlierKeys.has(key))
            errors.push(`parts option ${key} is not an earlier option`);
        }),
      );
      Object.keys(slot.options).forEach(key => earlierKeys.add(key));
    });
    theme.parts.slots.forEach(slot => {
      const sizes = new Set(
        Object.values(slot.options).map(option => option.knnData.length),
      );
      if (sizes.size > 1)
        errors.push(`parts ${slot.partType} options need equal knnData sizes`);
    });
  }
  return errors;
};
