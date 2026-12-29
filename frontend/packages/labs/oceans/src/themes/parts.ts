import recyclingBottleCrumpled from '@/assets/themes/recycling/parts/bottle-crumpled.svg';
import recyclingBottle from '@/assets/themes/recycling/parts/bottle.svg';
import recyclingCanCrumpled from '@/assets/themes/recycling/parts/can-crumpled.svg';
import recyclingCan from '@/assets/themes/recycling/parts/can.svg';
import recyclingCartonCrumpled from '@/assets/themes/recycling/parts/carton-crumpled.svg';
import recyclingCarton from '@/assets/themes/recycling/parts/carton.svg';
import recyclingChipbag from '@/assets/themes/recycling/parts/chipbag.svg';
import recyclingCupCrumpled from '@/assets/themes/recycling/parts/cup-crumpled.svg';
import recyclingCup from '@/assets/themes/recycling/parts/cup.svg';
import recyclingJar from '@/assets/themes/recycling/parts/jar.svg';
import recyclingNewspaperCrumpled from '@/assets/themes/recycling/parts/newspaper-crumpled.svg';
import recyclingNewspaper from '@/assets/themes/recycling/parts/newspaper.svg';
import recyclingPaperbagCrumpled from '@/assets/themes/recycling/parts/paperbag-crumpled.svg';
import recyclingPaperbag from '@/assets/themes/recycling/parts/paperbag.svg';
import recyclingPlasticbagCrumpled from '@/assets/themes/recycling/parts/plasticbag-crumpled.svg';
import recyclingPlasticbag from '@/assets/themes/recycling/parts/plasticbag.svg';
import recyclingSock from '@/assets/themes/recycling/parts/sock.svg';
import recyclingStainGrime from '@/assets/themes/recycling/parts/stain-grime.svg';
import recyclingStainMudHigh from '@/assets/themes/recycling/parts/stain-mud-high.svg';
import recyclingStainMudLeft from '@/assets/themes/recycling/parts/stain-mud-left.svg';
import recyclingStainMudLow from '@/assets/themes/recycling/parts/stain-mud-low.svg';
import recyclingStainMudMiddle from '@/assets/themes/recycling/parts/stain-mud-middle.svg';
import recyclingStainMudRight from '@/assets/themes/recycling/parts/stain-mud-right.svg';
import recyclingTearSide from '@/assets/themes/recycling/parts/tear-side.svg';
import recyclingTearTop from '@/assets/themes/recycling/parts/tear-top.svg';
import weedsCenterBig from '@/assets/themes/weeds/parts/center-big.svg';
import weedsCenterDot from '@/assets/themes/weeds/parts/center-dot.svg';
import weedsCenterStamens from '@/assets/themes/weeds/parts/center-stamens.svg';
import weedsFlowerBell from '@/assets/themes/weeds/parts/flower-bell.svg';
import weedsFlowerDaisy from '@/assets/themes/weeds/parts/flower-daisy.svg';
import weedsFlowerPuff from '@/assets/themes/weeds/parts/flower-puff.svg';
import weedsFlowerStar from '@/assets/themes/weeds/parts/flower-star.svg';
import weedsFlowerTulip from '@/assets/themes/weeds/parts/flower-tulip.svg';
import weedsLeavesBroad from '@/assets/themes/weeds/parts/leaves-broad.svg';
import weedsLeavesFern from '@/assets/themes/weeds/parts/leaves-fern.svg';
import weedsLeavesGrassy from '@/assets/themes/weeds/parts/leaves-grassy.svg';
import weedsLeavesRound from '@/assets/themes/weeds/parts/leaves-round.svg';
import weedsLeavesSpiky from '@/assets/themes/weeds/parts/leaves-spiky.svg';
import weedsStemCurvy from '@/assets/themes/weeds/parts/stem-curvy.svg';
import weedsStemLeaning from '@/assets/themes/weeds/parts/stem-leaning.svg';
import weedsStemShort from '@/assets/themes/weeds/parts/stem-short.svg';
import weedsStemTall from '@/assets/themes/weeds/parts/stem-tall.svg';
import wheatHeadChunky from '@/assets/themes/wheat/parts/head-chunky.svg';
import wheatHeadFuzzy from '@/assets/themes/wheat/parts/head-fuzzy.svg';
import wheatHeadSkinny from '@/assets/themes/wheat/parts/head-skinny.svg';
import wheatHeadSmooth from '@/assets/themes/wheat/parts/head-smooth.svg';
import wheatLeavesBushy from '@/assets/themes/wheat/parts/leaves-bushy.svg';
import wheatLeavesDroopy from '@/assets/themes/wheat/parts/leaves-droopy.svg';
import wheatLeavesTwo from '@/assets/themes/wheat/parts/leaves-two.svg';
import wheatStalkDroopy from '@/assets/themes/wheat/parts/stalk-droopy.svg';
import wheatStalkLeaning from '@/assets/themes/wheat/parts/stalk-leaning.svg';
import wheatStalkStraight from '@/assets/themes/wheat/parts/stalk-straight.svg';
import wheatStalkWavy from '@/assets/themes/wheat/parts/stalk-wavy.svg';

import type {ThemeParts} from './types';

/**
 * Part-built items for Fish Short and Fish Long, keyed by theme ID like
 * THEME_IMAGES. Each theme's items are mixed from parts the way fish are, so
 * A.I. learns from the parts and the "what A.I. learned" panel still works.
 *
 * Part art is a 300x200 frame. Tinted parts are white/grey; the game
 * multiplies them by the palette colour. Placeholder art: replace a file with
 * the same name to swap in final art.
 *
 * Options marked `exclusions: ['short']` are left out of Fish Short
 * so its words (3 colours, 3 shapes) stay clear.
 */
/** Mud would be hard to see on the brown paper bag. */
const NO_MUD = ['paperBag', 'paperBagCrumpled'];

/** Paper and plastic items, the only ones that get torn. */
const TEARABLE = [
  'newspaper',
  'newspaperCrumpled',
  'paperBag',
  'paperBagCrumpled',
  'plasticBag',
  'plasticBagCrumpled',
  'chipBag',
];

/** Grey grime only shows up on the newspaper. */
const NEWSPAPER = ['newspaper', 'newspaperCrumpled'];

export const THEME_PARTS: Record<string, ThemeParts> = {
  weeds: {
    slots: [
      {
        partType: 'leaves',
        tint: 'none',
        options: {
          broad: {src: weedsLeavesBroad, knnData: [3, 0]},
          grassy: {src: weedsLeavesGrassy, knnData: [1, 1]},
          spiky: {src: weedsLeavesSpiky, knnData: [2, 3]},
          round: {
            src: weedsLeavesRound,
            knnData: [2.5, 0],
            exclusions: ['short'],
          },
          fern: {
            src: weedsLeavesFern,
            knnData: [1, 2],
            exclusions: ['short'],
          },
        },
      },
      {
        partType: 'stems',
        tint: 'none',
        options: {
          short: {
            src: weedsStemShort,
            knnData: [97, 0],
            anchors: {top: [150, 95]},
          },
          tall: {
            src: weedsStemTall,
            knnData: [140, 0],
            anchors: {top: [150, 52]},
          },
          curvy: {
            src: weedsStemCurvy,
            knnData: [124, 2],
            anchors: {top: [168, 68]},
          },
          leaning: {
            src: weedsStemLeaning,
            knnData: [112, 1],
            anchors: {top: [120, 80]},
          },
        },
      },
      {
        partType: 'flowers',
        tint: 'primary',
        attachTo: 'top',
        origin: [150, 60],
        options: {
          daisy: {
            src: weedsFlowerDaisy,
            knnData: [14, 2, 1],
            anchors: {center: [150, 60]},
          },
          star: {
            src: weedsFlowerStar,
            knnData: [5, 3, 3],
            anchors: {center: [150, 60]},
          },
          bell: {
            src: weedsFlowerBell,
            knnData: [1, 2, 0],
            anchors: {center: [150, 90]},
          },
          puff: {
            src: weedsFlowerPuff,
            knnData: [40, 3, 0],
            anchors: {center: [150, 60]},
            exclusions: ['short'],
          },
          tulip: {
            src: weedsFlowerTulip,
            knnData: [3, 2, 2],
            anchors: {center: [150, 46]},
            exclusions: ['short'],
          },
        },
      },
      {
        partType: 'flowerCenters',
        tint: 'secondary',
        attachTo: 'center',
        origin: [150, 60],
        options: {
          dot: {src: weedsCenterDot, knnData: [8]},
          big: {src: weedsCenterBig, knnData: [12]},
          stamens: {src: weedsCenterStamens, knnData: [11]},
        },
      },
    ],
    colors: {
      yellow: {rgb: [250, 215, 60]},
      darkYellow: {rgb: [235, 180, 30]},
      purple: {rgb: [160, 110, 210]},
      darkPurple: {rgb: [120, 70, 170]},
      red: {rgb: [225, 70, 70]},
      darkRed: {rgb: [185, 40, 60]},
      white: {rgb: [245, 245, 240], exclusions: ['short']},
      pink: {rgb: [250, 150, 200], exclusions: ['short']},
      orange: {rgb: [245, 145, 50], exclusions: ['short']},
      blue: {rgb: [100, 150, 230], exclusions: ['short']},
    },
    words: {
      short: [
        ['word-yellow', 'word-purple', 'word-red'],
        ['word-spiky', 'word-grassy', 'word-leafy'],
      ],
      long: [
        [
          'word-pretty',
          'word-strange',
          'word-cheerful',
          'word-fancy',
          'word-plain',
          'word-wild',
          'word-delicate',
          'word-sneaky',
          'word-healthy',
          'word-magical',
          'word-gloomy',
          'word-friendly',
        ],
      ],
    },
  },
  recycling: {
    // Everyday objects in the flat style of the Oceans trash, smooth or
    // crumpled, that can be stained or torn. The Fish Short words (clean,
    // stained, crumpled, smooth, torn, transparent) each match something
    // drawn. Objects keep their own colours; the only stain is mud, never on
    // the brown paper bag (notWith).
    slots: [
      {
        // knnData: [see-through, crumpled]
        partType: 'items',
        tint: 'none',
        options: {
          bottle: {src: recyclingBottle, knnData: [1, 0], weight: 1.5},
          bottleCrumpled: {
            src: recyclingBottleCrumpled,
            knnData: [1, 1],
            weight: 1.5,
          },
          can: {src: recyclingCan, knnData: [0, 0]},
          canCrumpled: {src: recyclingCanCrumpled, knnData: [0, 1]},
          carton: {src: recyclingCarton, knnData: [0, 0]},
          cartonCrumpled: {src: recyclingCartonCrumpled, knnData: [0, 1]},
          jar: {src: recyclingJar, knnData: [1, 0], weight: 1.5},
          paperBag: {src: recyclingPaperbag, knnData: [0, 0]},
          paperBagCrumpled: {src: recyclingPaperbagCrumpled, knnData: [0, 1]},
          chipBag: {src: recyclingChipbag, knnData: [0, 0]},
          sock: {src: recyclingSock, knnData: [0, 0]},
          cup: {src: recyclingCup, knnData: [1, 0], weight: 1.5},
          cupCrumpled: {
            src: recyclingCupCrumpled,
            knnData: [1, 1],
            weight: 1.5,
          },
          newspaper: {src: recyclingNewspaper, knnData: [0, 0]},
          newspaperCrumpled: {src: recyclingNewspaperCrumpled, knnData: [0, 1]},
          // A thin plastic bag is partly see-through.
          plasticBag: {src: recyclingPlasticbag, knnData: [0.5, 0]},
          plasticBagCrumpled: {
            src: recyclingPlasticbagCrumpled,
            knnData: [0.5, 1],
          },
        },
      },
      {
        // Mud only. knnData: [stained]
        partType: 'stains',
        tint: 'none',
        blend: 'clip',
        options: {
          none: {src: '', knnData: [0], weight: 3},
          mudLow: {
            src: recyclingStainMudLow,
            knnData: [1],
            weight: 0.6,
            notWith: NO_MUD,
          },
          mudMiddle: {
            src: recyclingStainMudMiddle,
            knnData: [1],
            weight: 0.6,
            notWith: NO_MUD,
          },
          mudHigh: {
            src: recyclingStainMudHigh,
            knnData: [1],
            weight: 0.6,
            notWith: NO_MUD,
          },
          mudLeft: {
            src: recyclingStainMudLeft,
            knnData: [1],
            weight: 0.6,
            notWith: NO_MUD,
          },
          mudRight: {
            src: recyclingStainMudRight,
            knnData: [1],
            weight: 0.6,
            notWith: NO_MUD,
          },
          grime: {
            src: recyclingStainGrime,
            knnData: [1],
            onlyWith: NEWSPAPER,
          },
        },
      },
      {
        // knnData: [torn]
        partType: 'damage',
        tint: 'none',
        blend: 'cut',
        options: {
          none: {src: '', knnData: [0], weight: 2},
          // A ragged tear from the top edge or the side, only on paper and
          // plastic items.
          tearTop: {src: recyclingTearTop, knnData: [1], onlyWith: TEARABLE},
          tearSide: {src: recyclingTearSide, knnData: [1], onlyWith: TEARABLE},
        },
      },
    ],
    colors: {},
    words: {
      short: [
        ['word-clean', 'word-stained', 'word-crumpled'],
        ['word-smooth', 'word-torn', 'word-transparent'],
      ],
      long: [
        [
          'word-grimy',
          'word-irregular',
          'word-intact',
          'word-structured',
          'word-messy',
          'word-gross',
          'word-wornOut',
          'word-reusable',
          'word-broken',
          'word-tidy',
          'word-wasteful',
          'word-useful',
        ],
      ],
    },
  },
  wheat: {
    // Shapes a child can see: fuzzy (bristly) or smooth heads, straight or
    // droopy stalks. Fish Short leaves out the extra shapes.
    slots: [
      {
        // knnData: [leaf count, droop]
        partType: 'wheatLeaves',
        tint: 'secondary',
        options: {
          two: {src: wheatLeavesTwo, knnData: [2, 0]},
          bushy: {src: wheatLeavesBushy, knnData: [6, 0]},
          droopy: {src: wheatLeavesDroopy, knnData: [4, 1]},
        },
      },
      {
        // knnData: [height, wavy, bend]; the head anchor turns the head to follow the stalk
        partType: 'stalks',
        tint: 'primary',
        options: {
          straight: {
            src: wheatStalkStraight,
            knnData: [78, 0, 0],
            anchors: {head: [150, 118, 0]},
          },
          wavy: {
            src: wheatStalkWavy,
            knnData: [78, 1, 0],
            anchors: {head: [150, 118, 0]},
            exclusions: ['short'],
          },
          droopy: {
            src: wheatStalkDroopy,
            knnData: [90, 0, 2],
            anchors: {head: [230, 92, 165]},
          },
          leaning: {
            src: wheatStalkLeaning,
            knnData: [80, 0, 1],
            anchors: {head: [112, 124, -39]},
            exclusions: ['short'],
          },
        },
      },
      {
        // knnData: [grain size, bristle length, rows]
        partType: 'heads',
        tint: 'primary',
        attachTo: 'head',
        origin: [150, 120],
        options: {
          fuzzy: {src: wheatHeadFuzzy, knnData: [12, 26, 6]},
          smooth: {src: wheatHeadSmooth, knnData: [12, 0, 6]},
          chunky: {
            src: wheatHeadChunky,
            knnData: [17, 0, 5],
            exclusions: ['short'],
          },
          skinny: {
            src: wheatHeadSkinny,
            knnData: [8, 8, 7],
            exclusions: ['short'],
          },
        },
      },
    ],
    colors: {
      golden: {rgb: [235, 190, 70]},
      darkGolden: {rgb: [205, 150, 40]},
      green: {rgb: [130, 180, 80]},
      darkGreen: {rgb: [80, 135, 60]},
      brown: {rgb: [160, 110, 60]},
      darkBrown: {rgb: [115, 80, 45]},
      paleYellow: {rgb: [245, 225, 150], exclusions: ['short']},
      reddish: {rgb: [195, 100, 65], exclusions: ['short']},
      olive: {rgb: [150, 150, 80], exclusions: ['short']},
      grey: {rgb: [160, 155, 140], exclusions: ['short']},
    },
    words: {
      short: [
        ['word-golden', 'word-green', 'word-brown'],
        ['word-fuzzy', 'word-droopy', 'word-straight'],
      ],
      long: [
        [
          'word-healthy',
          'word-strong',
          'word-weak',
          'word-thirsty',
          'word-tasty',
          'word-pretty',
          'word-neat',
          'word-messy',
          'word-wild',
          'word-tired',
          'word-happy',
          'word-sturdy',
        ],
      ],
    },
  },
};
