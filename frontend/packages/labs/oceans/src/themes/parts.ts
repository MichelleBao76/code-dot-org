import recyclingBodyBottle from '@/assets/themes/recycling/parts/body-bottle.svg';
import recyclingBodyCarton from '@/assets/themes/recycling/parts/body-carton.svg';
import recyclingBodyJar from '@/assets/themes/recycling/parts/body-jar.svg';
import recyclingBodyJug from '@/assets/themes/recycling/parts/body-jug.svg';
import recyclingBodyTub from '@/assets/themes/recycling/parts/body-tub.svg';
import recyclingLabelDots from '@/assets/themes/recycling/parts/label-dots.svg';
import recyclingLabelLeaf from '@/assets/themes/recycling/parts/label-leaf.svg';
import recyclingLabelStar from '@/assets/themes/recycling/parts/label-star.svg';
import recyclingLabelStripes from '@/assets/themes/recycling/parts/label-stripes.svg';
import recyclingLabelText from '@/assets/themes/recycling/parts/label-text.svg';
import recyclingLidFlip from '@/assets/themes/recycling/parts/lid-flip.svg';
import recyclingLidPump from '@/assets/themes/recycling/parts/lid-pump.svg';
import recyclingLidScrew from '@/assets/themes/recycling/parts/lid-screw.svg';
import recyclingLidSport from '@/assets/themes/recycling/parts/lid-sport.svg';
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
import wheatHeadBearded from '@/assets/themes/wheat/parts/head-bearded.svg';
import wheatHeadDrooping from '@/assets/themes/wheat/parts/head-drooping.svg';
import wheatHeadPlump from '@/assets/themes/wheat/parts/head-plump.svg';
import wheatHeadSmooth from '@/assets/themes/wheat/parts/head-smooth.svg';
import wheatHeadThin from '@/assets/themes/wheat/parts/head-thin.svg';
import wheatLeavesCurled from '@/assets/themes/wheat/parts/leaves-curled.svg';
import wheatLeavesDroopy from '@/assets/themes/wheat/parts/leaves-droopy.svg';
import wheatLeavesMany from '@/assets/themes/wheat/parts/leaves-many.svg';
import wheatLeavesUpright from '@/assets/themes/wheat/parts/leaves-upright.svg';
import wheatStalkBent from '@/assets/themes/wheat/parts/stalk-bent.svg';
import wheatStalkLeaning from '@/assets/themes/wheat/parts/stalk-leaning.svg';
import wheatStalkShort from '@/assets/themes/wheat/parts/stalk-short.svg';
import wheatStalkTall from '@/assets/themes/wheat/parts/stalk-tall.svg';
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
    slots: [
      {
        partType: 'containers',
        tint: 'primary',
        options: {
          bottle: {
            src: recyclingBodyBottle,
            knnData: [160, 80, 1],
            anchors: {top: [150, 32], label: [150, 130]},
          },
          carton: {
            src: recyclingBodyCarton,
            knnData: [148, 80, 0],
            anchors: {top: [169, 54], label: [150, 140]},
          },
          jar: {
            src: recyclingBodyJar,
            knnData: [108, 110, 3],
            anchors: {top: [150, 84], label: [150, 148]},
          },
          jug: {
            src: recyclingBodyJug,
            knnData: [150, 110, 1],
            anchors: {top: [150, 42], label: [150, 140]},
            exclusions: ['short'],
          },
          tub: {
            src: recyclingBodyTub,
            knnData: [96, 116, 1],
            anchors: {top: [150, 96], label: [150, 152]},
            exclusions: ['short'],
          },
        },
      },
      {
        partType: 'lids',
        tint: 'secondary',
        attachTo: 'top',
        origin: [150, 40],
        options: {
          screw: {src: recyclingLidScrew, knnData: [20]},
          flip: {src: recyclingLidFlip, knnData: [18]},
          sport: {src: recyclingLidSport, knnData: [30]},
          pump: {src: recyclingLidPump, knnData: [38]},
        },
      },
      {
        partType: 'labels',
        tint: 'none',
        attachTo: 'label',
        origin: [150, 121],
        options: {
          text: {src: recyclingLabelText, knnData: [1]},
          stripes: {src: recyclingLabelStripes, knnData: [2]},
          dots: {src: recyclingLabelDots, knnData: [3]},
          star: {src: recyclingLabelStar, knnData: [2]},
          leaf: {src: recyclingLabelLeaf, knnData: [1]},
        },
      },
    ],
    colors: {
      blue: {rgb: [70, 140, 215]},
      darkBlue: {rgb: [40, 90, 170]},
      green: {rgb: [80, 170, 90]},
      darkGreen: {rgb: [40, 120, 70]},
      brown: {rgb: [165, 110, 60]},
      darkBrown: {rgb: [120, 75, 40]},
      red: {rgb: [220, 70, 60], exclusions: ['short']},
      clear: {rgb: [215, 230, 235], exclusions: ['short']},
      yellow: {rgb: [245, 205, 60], exclusions: ['short']},
      purple: {rgb: [150, 100, 200], exclusions: ['short']},
      black: {rgb: [80, 80, 80], exclusions: ['short']},
    },
    words: {
      short: [
        ['word-blue', 'word-green', 'word-brown'],
        ['word-tall', 'word-boxy', 'word-round'],
      ],
      long: [
        [
          'word-useful',
          'word-fancy',
          'word-cheap',
          'word-cool',
          'word-old',
          'word-cute',
          'word-boring',
          'word-sturdy',
          'word-flimsy',
          'word-stylish',
          'word-messy',
          'word-expensive',
        ],
      ],
    },
  },
  wheat: {
    slots: [
      {
        partType: 'wheatLeaves',
        tint: 'secondary',
        options: {
          upright: {src: wheatLeavesUpright, knnData: [2, 0]},
          many: {src: wheatLeavesMany, knnData: [5, 0]},
          droopy: {src: wheatLeavesDroopy, knnData: [3, 2]},
          curled: {src: wheatLeavesCurled, knnData: [2, 3]},
        },
      },
      {
        partType: 'stalks',
        tint: 'primary',
        options: {
          tall: {
            src: wheatStalkTall,
            knnData: [130, 0],
            anchors: {head: [150, 62]},
          },
          short: {
            src: wheatStalkShort,
            knnData: [92, 0],
            anchors: {head: [150, 100]},
          },
          bent: {
            src: wheatStalkBent,
            knnData: [120, 2],
            anchors: {head: [178, 78]},
          },
          leaning: {
            src: wheatStalkLeaning,
            knnData: [118, 2],
            anchors: {head: [122, 82]},
          },
          wavy: {
            src: wheatStalkWavy,
            knnData: [124, 1],
            anchors: {head: [150, 72]},
          },
        },
      },
      {
        partType: 'heads',
        tint: 'primary',
        attachTo: 'head',
        origin: [150, 60],
        options: {
          bearded: {src: wheatHeadBearded, knnData: [10, 26, 6]},
          smooth: {src: wheatHeadSmooth, knnData: [10, 0, 6]},
          plump: {src: wheatHeadPlump, knnData: [15, 0, 5]},
          thin: {
            src: wheatHeadThin,
            knnData: [7, 0, 7],
            exclusions: ['short'],
          },
          drooping: {
            src: wheatHeadDrooping,
            knnData: [9, 14, 6],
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
        ['word-bearded', 'word-smooth', 'word-plump'],
      ],
      long: [
        [
          'word-healthy',
          'word-ripe',
          'word-strong',
          'word-weak',
          'word-tasty',
          'word-valuable',
          'word-ready',
          'word-dry',
          'word-fresh',
          'word-thirsty',
          'word-sickly',
          'word-beautiful',
        ],
      ],
    },
  },
};
