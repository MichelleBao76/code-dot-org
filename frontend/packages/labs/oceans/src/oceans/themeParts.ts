import type {ThemePartOption, ThemeParts, ThemePartSlot} from '../themes/types';
import {FieldType, type FieldInfo} from '../utils/fishData';
import {loadImage} from '../utils/loadImage';

import constants, {AppMode} from './constants';
import {OceanObject} from './OceanObject';
import {getState} from './state';

/** A part option after its knnData is normalized and given a one-hot ID. */
export interface PreparedPartOption {
  /** The option's key in its slot, e.g. 'can'. */
  key: string;
  src: string;
  knnData: number[];
  fieldInfos: FieldInfo[];
  anchors: Record<string, [number, number] | [number, number, number]>;
  weight: number;
  notWith: string[];
  onlyWith: string[];
  exclusions: string[];
}

export interface PreparedPartSlot {
  slot: ThemePartSlot;
  options: PreparedPartOption[];
}

export interface PreparedPartColor {
  rgb: [number, number, number];
  knnData: number[];
  fieldInfos: FieldInfo[];
  exclusions: string[];
}

export interface PreparedParts {
  slots: PreparedPartSlot[];
  colors: PreparedPartColor[];
}

const PART_MODES: string[] = [AppMode.FishShort, AppMode.FishLong];

const oneHot = (index: number, length: number): number[] =>
  Array.from({length}, (_, i) => (i === index ? 1 : 0));

/**
 * Normalize each attribute to 0-1 across the slot's options and append a
 * one-hot ID, the same way fish parts are prepared (see initFishData).
 */
const prepareSlot = (slot: ThemePartSlot): PreparedPartSlot => {
  const keys = Object.keys(slot.options);
  const options: ThemePartOption[] = Object.values(slot.options);
  const width = options[0]?.knnData.length ?? 0;
  const min = new Array<number>(width).fill(Number.POSITIVE_INFINITY);
  const max = new Array<number>(width).fill(Number.NEGATIVE_INFINITY);
  options.forEach(option =>
    option.knnData.forEach((value, i) => {
      min[i] = Math.min(min[i], value);
      max[i] = Math.max(max[i], value);
    }),
  );
  return {
    slot,
    options: options.map((option, idx) => {
      const knnData = option.knnData.map((value, i) =>
        max[i] === min[i] ? 0 : (value - min[i]) / (max[i] - min[i]),
      );
      const fieldInfos: FieldInfo[] = knnData.map((_, i) => ({
        partType: slot.partType,
        fieldType: FieldType.ATTRIBUTE,
        index: i,
      }));
      if (options.length > 1) {
        const id = oneHot(idx, options.length);
        knnData.push(...id);
        id.forEach((_, i) =>
          fieldInfos.push({
            partType: slot.partType,
            fieldType: FieldType.ID,
            index: i,
          }),
        );
      }
      return {
        key: keys[idx],
        src: option.src,
        knnData,
        fieldInfos,
        anchors: option.anchors ?? {},
        weight: option.weight ?? 1,
        notWith: option.notWith ?? [],
        onlyWith: option.onlyWith ?? [],
        exclusions: option.exclusions ?? [],
      };
    }),
  };
};

const prepared = new WeakMap<ThemeParts, PreparedParts>();

/** Normalized parts for a theme, computed once per theme. */
export const prepareParts = (parts: ThemeParts): PreparedParts => {
  let result = prepared.get(parts);
  if (!result) {
    result = {
      slots: parts.slots.map(prepareSlot),
      colors: Object.values(parts.colors).map(color => ({
        rgb: color.rgb,
        knnData: color.rgb.map(c => c / 255),
        fieldInfos: color.rgb.map((_, i) => ({
          partType: 'colors',
          fieldType: FieldType.ATTRIBUTE,
          index: i,
        })),
        exclusions: color.exclusions ?? [],
      })),
    };
    prepared.set(parts, result);
  }
  return result;
};

/** Drop options and colours the current mode excludes. */
const forMode = (parts: PreparedParts, appMode: string): PreparedParts => ({
  slots: parts.slots.map(({slot, options}) => {
    const kept = options.filter(o => !o.exclusions.includes(appMode));
    return {slot, options: kept.length ? kept : options};
  }),
  colors: (() => {
    const kept = parts.colors.filter(c => !c.exclusions.includes(appMode));
    return kept.length >= 2 || parts.colors.length === 0 ? kept : parts.colors;
  })(),
});

/**
 * The theme's part-built items for the current mode, or null when the theme
 * has none or the mode doesn't use them (only Fish Short and Fish Long do).
 */
export const activeThemeParts = (): PreparedParts | null => {
  const {theme, appMode} = getState();
  if (!theme?.parts || !appMode || !PART_MODES.includes(appMode)) {
    return null;
  }
  return forMode(prepareParts(theme.parts), appMode);
};

/** Loaded part images, keyed by source path. */
const partImages = new Map<string, HTMLImageElement>();

/** Load every part image the selected theme uses; a no-op for other themes. */
export const loadThemePartImages = async (): Promise<void> => {
  const parts = getState().theme?.parts;
  if (!parts) {
    return;
  }
  const srcs = new Set<string>();
  parts.slots.forEach(slot =>
    Object.values(slot.options).forEach(option => {
      if (option.src) {
        srcs.add(option.src);
      }
    }),
  );
  await Promise.all(
    [...srcs].map(src =>
      loadImage(src).then(img => {
        partImages.set(src, img);
      }),
    ),
  );
};

let tintCanvas: HTMLCanvasElement | null = null;

let itemCanvas: HTMLCanvasElement | null = null;

const pick = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

/** Pick an option, favouring options with a higher weight. */
const pickWeighted = (options: PreparedPartOption[]): PreparedPartOption => {
  const total = options.reduce((sum, o) => sum + o.weight, 0);
  let r = Math.random() * total;
  for (const option of options) {
    r -= option.weight;
    if (r < 0) {
      return option;
    }
  }
  return options[options.length - 1];
};

const makeCanvas = (width: number, height: number): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

/**
 * A theme item built from parts (e.g. a plant from leaves, stem and flower),
 * the theme version of a generated fish. The classifier learns from each
 * part's attributes and the item's colours, so the Fish Short and Fish Long
 * lessons (and the "what A.I. learned" panel) work the same as with fish.
 */
export class ThemedPartsOceanObject extends OceanObject {
  /** The parts model this item was built from. */
  parts: PreparedParts;

  /** Chosen option for each slot, in slot order. */
  choices?: PreparedPartOption[];

  /** Chosen primary and secondary colours. */
  palette?: {primary: PreparedPartColor; secondary: PreparedPartColor} | null;

  /** When true the item is drawn mirrored. */
  faceLeft?: boolean;

  /** Per-frame start time for words-mode animation. */
  startTime?: number;

  /** Per-frame speed for words-mode animation (ms to cross the screen). */
  speed?: number;

  constructor(
    id: number | string,
    parts: PreparedParts | null = activeThemeParts(),
  ) {
    super(id);
    if (!parts) {
      throw new Error('ThemedPartsOceanObject needs a theme with parts');
    }
    this.parts = parts;
  }

  /**
   * Choose a primary colour by index, so a batch of items can cycle through
   * every colour evenly (like generated fish do).
   *
   * @param index - Position in the theme's colour list.
   */
  setPrimaryColor(index: number): void {
    const {colors} = this.parts;
    if (colors.length === 0) {
      this.palette = null;
      return;
    }
    const primary = colors[index % colors.length];
    const secondary = pick(colors.filter(c => c !== primary));
    this.palette = {primary, secondary};
  }

  /** Pick any parts and colours not chosen yet, then build knnData. */
  randomize(): void {
    if (!this.choices) {
      const chosen: string[] = [];
      this.choices = this.parts.slots.map(({options}) => {
        const allowed = options.filter(
          o =>
            !o.notWith.some(key => chosen.includes(key)) &&
            (o.onlyWith.length === 0 ||
              o.onlyWith.some(key => chosen.includes(key))),
        );
        const option = pickWeighted(allowed.length ? allowed : options);
        chosen.push(option.key);
        return option;
      });
    }
    if (this.palette === undefined) {
      this.setPrimaryColor(
        Math.floor(Math.random() * this.parts.colors.length),
      );
    }
    const colors = this.palette
      ? [this.palette.primary, this.palette.secondary]
      : [];
    this.knnData = [
      ...this.choices.flatMap(c => c.knnData),
      ...colors.flatMap(c => c.knnData),
    ];
    this.fieldInfos = [
      ...this.choices.flatMap(c => c.fieldInfos),
      ...colors.flatMap(c => c.fieldInfos),
    ];
  }

  /**
   * Draw the parts back to front into the item's own canvas (tinting,
   * turning and clipping each as its slot says), then onto the target.
   *
   * @param canvas - Target canvas element.
   * @param generateLogits - When true, kick off async mobilenet inference.
   */
  drawToCanvas(canvas: HTMLCanvasElement, generateLogits = true): void {
    const ctx = canvas.getContext('2d');
    if (!ctx || !this.choices || this.palette === undefined) {
      return;
    }
    const width = constants.fishCanvasWidth;
    const height = constants.fishCanvasHeight;
    tintCanvas ??= makeCanvas(width, height);
    itemCanvas ??= makeCanvas(width, height);
    const tintCtx = tintCanvas.getContext('2d', {willReadFrequently: true});
    const itemCtx = itemCanvas.getContext('2d');
    if (!tintCtx || !itemCtx) {
      return;
    }
    itemCtx.clearRect(0, 0, width, height);

    const anchors: Record<string, [number, number, number]> = {};
    this.parts.slots.forEach(({slot}, i) => {
      const option = this.choices![i];
      const img = partImages.get(option.src);
      const [ox, oy] = slot.origin ?? [0, 0];
      const [ax, ay, angle] = (slot.attachTo && anchors[slot.attachTo]) || [
        ox,
        oy,
        0,
      ];
      const rad = (angle * Math.PI) / 180;
      // Maps a point of this part's art onto the frame: attach point to
      // anchor, turned by the anchor's angle.
      const place = (x: number, y: number): [number, number] => [
        ax + (x - ox) * Math.cos(rad) - (y - oy) * Math.sin(rad),
        ay + (x - ox) * Math.sin(rad) + (y - oy) * Math.cos(rad),
      ];
      Object.entries(option.anchors).forEach(([name, [x, y, turn = 0]]) => {
        anchors[name] = [...place(x, y), angle + turn];
      });
      if (!img) {
        return;
      }

      tintCtx.setTransform(1, 0, 0, 1, 0, 0);
      tintCtx.clearRect(0, 0, width, height);
      tintCtx.translate(ax, ay);
      tintCtx.rotate(rad);
      tintCtx.translate(-ox, -oy);
      tintCtx.drawImage(img, 0, 0, width, height);
      tintCtx.setTransform(1, 0, 0, 1, 0, 0);

      const rgb =
        !this.palette || slot.tint === 'none'
          ? null
          : slot.tint === 'primary'
            ? this.palette.primary.rgb
            : this.palette.secondary.rgb;
      if (rgb) {
        const imageData = tintCtx.getImageData(0, 0, width, height);
        const data = imageData.data;
        for (let p = 0; p < data.length; p += 4) {
          if (data[p + 3] > 0) {
            // Multiply: white takes the colour, darker lines stay dark.
            data[p] = (data[p] * rgb[0]) / 255;
            data[p + 1] = (data[p + 1] * rgb[1]) / 255;
            data[p + 2] = (data[p + 2] * rgb[2]) / 255;
          }
        }
        tintCtx.putImageData(imageData, 0, 0);
      }
      // 'clip' lands only on what is drawn (a stain); 'cut' erases (a tear).
      itemCtx.globalCompositeOperation =
        slot.blend === 'clip'
          ? 'source-atop'
          : slot.blend === 'cut'
            ? 'destination-out'
            : 'source-over';
      itemCtx.drawImage(tintCanvas!, 0, 0);
      itemCtx.globalCompositeOperation = 'source-over';
    });

    ctx.save();
    if (this.faceLeft) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(itemCanvas, 0, 0);
    ctx.restore();
    if (generateLogits) {
      void this.generateLogitsAsync(canvas);
    }
  }
}
