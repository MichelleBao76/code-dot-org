import type {AppModeValue} from '../oceans/constants';

/** Oceans guide pictures a theme can replace. */
export type GuideImageRole = 'bottle' | 'can' | 'seahorse' | 'turtle';

/**
 * One choice for a part slot. Part art is drawn on a 300x200 frame (the fish
 * canvas size) with the slot's attach point at `ThemePartSlot.origin`.
 */
export interface ThemePartOption {
  /** Part art; '' for an option that draws nothing (e.g. no stain). */
  src: string;
  /**
   * Measured attributes the classifier learns from, e.g. [height, spikiness].
   * Every option in a slot needs the same number of values.
   */
  knnData: number[];
  /**
   * Points later slots attach to, in frame coordinates, e.g. {top: [150, 40]}.
   * An optional third value turns the attached part, in degrees clockwise.
   */
  anchors?: Record<string, [number, number] | [number, number, number]>;
  /** How often this option is picked relative to the others. Default 1. */
  weight?: number;
  /**
   * Option keys from earlier slots this option is never paired with, e.g. a
   * red food stain is never put on a red can, where it would be hard to see.
   */
  notWith?: string[];
  /**
   * Option keys from earlier slots this option needs one of, e.g. grey
   * grime only on the newspaper.
   */
  onlyWith?: string[];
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
  /**
   * How the part combines with the parts drawn before it:
   * - 'over' (default): drawn on top.
   * - 'clip': drawn only where earlier parts are, e.g. a stain on an object.
   * - 'cut': cuts its shape out of earlier parts, e.g. a torn-off piece.
   */
  blend?: 'over' | 'clip' | 'cut';
}

export interface ThemePartColor {
  rgb: [number, number, number];
  exclusions?: AppModeValue[];
}

/** How a theme builds its items from parts for Fish Short and Fish Long. */
export interface ThemeParts {
  slots: ThemePartSlot[];
  /**
   * Palette for tinted slots. Leave empty when no slot is tinted and items
   * keep their art's own colours; colour then isn't something A.I. learns.
   */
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
