// Theme image dictionary: the selected theme ID is the key, and its entry
// lists the images that replace the Oceans fish and trash. Placeholder SVG art
// stands in until reviewed illustrations exist; replace a file (same name) to
// swap one. Images must be static imports so Vite bundles them.
import trashSixPack from '@/assets/images/trash/Trash_6pack.png';
import trashApple from '@/assets/images/trash/Trash_Apple.png';
import trashBanana from '@/assets/images/trash/Trash_Banana.png';
import trashBattery from '@/assets/images/trash/Trash_Battery.png';
import trashBottle from '@/assets/images/trash/Trash_Bottle.png';
import trashBulb from '@/assets/images/trash/Trash_Bulb.png';
import trashCan from '@/assets/images/trash/Trash_Can.png';
import trashCoffee from '@/assets/images/trash/Trash_Coffee.png';
import trashLaundry from '@/assets/images/trash/Trash_Laundry.png';
import trashSock from '@/assets/images/trash/Trash_Sock.png';
import trashSoda from '@/assets/images/trash/Trash_Soda.png';
import trashTire from '@/assets/images/trash/Trash_Tire.png';
import recyclingBackground from '@/assets/themes/recycling/background.svg';
import cardboardBox from '@/assets/themes/recycling/cardboard-box.svg';
import recyclingClassroom from '@/assets/themes/recycling/classroom.webp';
import drinkCan from '@/assets/themes/recycling/drink-can.svg';
import eggshells from '@/assets/themes/recycling/eggshells.svg';
import glassJar from '@/assets/themes/recycling/glass-jar.svg';
import guideEggshells from '@/assets/themes/recycling/guide-eggshells.svg';
import guideLeaves from '@/assets/themes/recycling/guide-leaves.svg';
import leaves from '@/assets/themes/recycling/leaves.svg';
import newspaper from '@/assets/themes/recycling/newspaper.svg';
import aphid from '@/assets/themes/weeds/aphid.svg';
import weedsBackground from '@/assets/themes/weeds/background.svg';
import bindweed from '@/assets/themes/weeds/bindweed.svg';
import carrot from '@/assets/themes/weeds/carrot.svg';
import caterpillar from '@/assets/themes/weeds/caterpillar.svg';
import weedsClassroom from '@/assets/themes/weeds/classroom.webp';
import crabgrass from '@/assets/themes/weeds/crabgrass.svg';
import dandelion from '@/assets/themes/weeds/dandelion.svg';
import guideAphid from '@/assets/themes/weeds/guide-aphid.svg';
import guideDandelion from '@/assets/themes/weeds/guide-dandelion.svg';
import guideSlug from '@/assets/themes/weeds/guide-slug.svg';
import guideTomato from '@/assets/themes/weeds/guide-tomato.svg';
import lettuce from '@/assets/themes/weeds/lettuce.svg';
import pepperPlant from '@/assets/themes/weeds/pepper-plant.svg';
import slug from '@/assets/themes/weeds/slug.svg';
import sunflower from '@/assets/themes/weeds/sunflower.svg';
import thistle from '@/assets/themes/weeds/thistle.svg';
import tomatoPlant from '@/assets/themes/weeds/tomato-plant.svg';
import wheatBackground from '@/assets/themes/wheat/background.svg';
import canaryGrass from '@/assets/themes/wheat/canary-grass.svg';
import chickpea from '@/assets/themes/wheat/chickpea.svg';
import wheatClassroom from '@/assets/themes/wheat/classroom.webp';
import earthworm from '@/assets/themes/wheat/earthworm.svg';
import guideCanaryGrass from '@/assets/themes/wheat/guide-canary-grass.svg';
import guideEarthworm from '@/assets/themes/wheat/guide-earthworm.svg';
import guideLadybug from '@/assets/themes/wheat/guide-ladybug.svg';
import guideSheaf from '@/assets/themes/wheat/guide-sheaf.svg';
import ladybug from '@/assets/themes/wheat/ladybug.svg';
import mustard from '@/assets/themes/wheat/mustard.svg';
import spider from '@/assets/themes/wheat/spider.svg';
import sugarcane from '@/assets/themes/wheat/sugarcane.svg';
import wheatGolden from '@/assets/themes/wheat/wheat-golden.svg';
import wheatGreen from '@/assets/themes/wheat/wheat-green.svg';
import wheatSheaf from '@/assets/themes/wheat/wheat-sheaf.svg';
import wildOat from '@/assets/themes/wheat/wild-oat.svg';

import type {OceansTheme} from './types';

export type ThemeImages = Pick<OceansTheme, 'images' | 'altText'>;

/**
 * Images per theme, keyed by theme ID. `yesItems` replace the fish the
 * student labels "yes"; `noItems` replace the trash; `belongsItems` replace
 * the sea creatures in the Creatures modes (things that belong with the "yes"
 * items but aren't them). Oceans has no entry and keeps its own art.
 */
export const THEME_IMAGES: Record<string, ThemeImages> = {
  weeds: {
    images: {
      background: weedsBackground,
      classroom: weedsClassroom,
      guide: {
        bottle: guideDandelion,
        can: guideTomato,
        seahorse: guideAphid,
        turtle: guideSlug,
      },
      yesItems: [dandelion, thistle, crabgrass, bindweed],
      noItems: [tomatoPlant, lettuce, carrot, sunflower, pepperPlant],
      // Creatures modes ask "Should this be removed from the garden?": garden
      // pests should go too, even though they aren't weeds.
      belongsItems: [aphid, slug, caterpillar],
    },
    altText: {
      [dandelion]: 'A dandelion.',
      [thistle]: 'A thistle.',
      [crabgrass]: 'A clump of crabgrass.',
      [bindweed]: 'A bindweed vine.',
      [tomatoPlant]: 'A tomato plant.',
      [lettuce]: 'A head of lettuce.',
      [carrot]: 'A carrot.',
      [sunflower]: 'A sunflower.',
      [pepperPlant]: 'A pepper plant.',
      [aphid]: 'An aphid, a small insect that feeds on plants.',
      [slug]: 'A slug.',
      [caterpillar]: 'A caterpillar that eats garden plants.',
    },
  },
  recycling: {
    images: {
      background: recyclingBackground,
      classroom: recyclingClassroom,
      // The Oceans bottle and can pictures already fit the recycling facts.
      guide: {seahorse: guideLeaves, turtle: guideEggshells},
      yesItems: [
        trashBottle,
        trashCan,
        trashLaundry,
        cardboardBox,
        newspaper,
        glassJar,
        drinkCan,
      ],
      noItems: [
        trashBattery,
        trashBulb,
        trashCoffee,
        trashSock,
        trashSoda,
        trashTire,
        trashSixPack,
      ],
      // Creatures modes ask "Can this be recycled or composted?": food scraps
      // and yard waste can't be recycled, but they can be composted.
      belongsItems: [trashBanana, trashApple, leaves, eggshells],
    },
    altText: {
      [trashBottle]: 'A plastic bottle.',
      [trashCan]: 'A metal can.',
      [trashLaundry]: 'A plastic detergent jug.',
      [cardboardBox]: 'A cardboard box.',
      [newspaper]: 'A newspaper.',
      [glassJar]: 'A glass jar.',
      [drinkCan]: 'An aluminum drink can.',
      [trashBanana]: 'A banana peel.',
      [trashApple]: 'An apple core.',
      [trashBattery]: 'A battery.',
      [trashBulb]: 'A light bulb.',
      [trashCoffee]: 'A paper coffee cup.',
      [trashSock]: 'A sock.',
      [trashSoda]: 'A fountain drink cup with a straw.',
      [trashTire]: 'A tire.',
      [trashSixPack]: 'Plastic six-pack rings.',
      [leaves]: 'A pile of fallen leaves.',
      [eggshells]: 'Cracked eggshells.',
    },
  },
  wheat: {
    images: {
      background: wheatBackground,
      classroom: wheatClassroom,
      guide: {
        bottle: guideSheaf,
        can: guideCanaryGrass,
        seahorse: guideEarthworm,
        turtle: guideLadybug,
      },
      yesItems: [wheatGolden, wheatGreen, wheatSheaf],
      // Little seed canary grass and wild oat are weeds that look like wheat.
      noItems: [canaryGrass, wildOat, mustard, chickpea, sugarcane],
      // Creatures modes ask "Does this belong in the wheat field?": helpful
      // soil and insect life belongs, even though it isn't wheat.
      belongsItems: [earthworm, ladybug, spider],
    },
    altText: {
      [wheatGolden]: 'A ripe golden wheat stalk.',
      [wheatGreen]: 'A young green wheat stalk.',
      [wheatSheaf]: 'A bundle of wheat.',
      [canaryGrass]: 'Little seed canary grass, a weed.',
      [wildOat]: 'Wild oat, a weed.',
      [mustard]: 'A mustard plant with yellow flowers.',
      [chickpea]: 'A chickpea plant.',
      [sugarcane]: 'Sugarcane.',
      [earthworm]: 'An earthworm.',
      [ladybug]: 'A ladybug.',
      [spider]: 'A spider.',
    },
  },
};
