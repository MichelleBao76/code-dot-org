import type {AppModeValue} from '../oceans/constants';

/** Oceans guide pictures a theme can replace. */
export type GuideImageRole = 'bottle' | 'can' | 'seahorse' | 'turtle';

/**
 * One choice for a part slot. Part art is drawn on a 300x200 frame (the fish
 * canvas size) with the slot's attach point at `ThemePartSlot.origin`.
 */
export interface ThemePartOption {
  src: string;
  /**
   * Measured attributes the classifier learns from, e.g. [height, spikiness].
   * Every option in a slot needs the same number of values.
   */
  knnData: number[];
  /** Points later slots attach to, in frame coordinates, e.g. {top: [150, 40]}. */
  anchors?: Record<string, [number, number]>;
  /** Leave this option out of these modes. */
  exclusions?: AppModeValue[];
}

/** A layer of a part-built item, drawn in array order (back to front). */
export interface ThemePartSlot {
  /** Text key naming the part in the "what A.I. learned" panel. */
  partType: string;
  options: Record<string, ThemePartOption>;
  /**
   * Colour to apply: 'primary' or 'secondary' palette colour, or 'none' to
   * keep the art's own colours. Tinting multiplies, so draw tinted parts in
   * white/grey with darker outlines and they keep their shading.
   */
  tint: 'primary' | 'secondary' | 'none';
  /** Anchor name (from an earlier slot's option) this part hangs from. */
  attachTo?: string;
  /** Where the attach point sits in this slot's art. Defaults to [0, 0]. */
  origin?: [number, number];
}

export interface ThemePartColor {
  rgb: [number, number, number];
  exclusions?: AppModeValue[];
}

/** How a theme builds its items from parts for Fish Short and Fish Long. */
export interface ThemeParts {
  slots: ThemePartSlot[];
  colors: Record<string, ThemePartColor>;
  /** Word choices (text keys), one array per column, like the Oceans word sets. */
  words: {short: string[][]; long: string[][]};
}

export interface OceansTheme {
  id: string;
  name: string;
  modes: AppModeValue[];
  colors: {
    primary?: string;
    accent?: string;
    success?: string;
    danger?: string;
    warning?: string;
    text?: string;
    surface?: string;
  };
  images?: {
    background?: string;
    /** Training classroom background (Oceans: the lab with fish posters). */
    classroom?: string;
    /** Pictures shown beside guide facts, replacing the Oceans ones by role. */
    guide?: Partial<Record<GuideImageRole, string>>;
    yesItems?: string[];
    noItems?: string[];
    belongsItems?: string[];
  };
  altText?: Record<string, string>;
  terms?: {yesLabel?: string; noLabel?: string; place?: string};
  text?: Record<string, Record<string, string>>;
  /** Part-built items for Fish Short and Fish Long. Oceans uses fish parts. */
  parts?: ThemeParts;
}

export interface ResolvedOceansTheme extends OceansTheme {
  colors: {
    primary: string;
    accent: string;
    success: string;
    danger: string;
    warning: string;
    text: string;
    surface: string;
  };
  images: {
    background: string;
    classroom?: string;
    guide?: Partial<Record<GuideImageRole, string>>;
    yesItems: string[];
    noItems: string[];
    belongsItems: string[];
  };
  altText: Record<string, string>;
  terms: {yesLabel: string; noLabel: string; place: string};
}
