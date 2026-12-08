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
import glassJar from '@/assets/themes/recycling/glass-jar.svg';
import newspaper from '@/assets/themes/recycling/newspaper.svg';
import weedsBackground from '@/assets/themes/weeds/background.svg';
import bindweed from '@/assets/themes/weeds/bindweed.svg';
import carrot from '@/assets/themes/weeds/carrot.svg';
import weedsClassroom from '@/assets/themes/weeds/classroom.webp';
import crabgrass from '@/assets/themes/weeds/crabgrass.svg';
import dandelion from '@/assets/themes/weeds/dandelion.svg';
import guideDandelion from '@/assets/themes/weeds/guide-dandelion.svg';
import guideTomato from '@/assets/themes/weeds/guide-tomato.svg';
import lettuce from '@/assets/themes/weeds/lettuce.svg';
import pepperPlant from '@/assets/themes/weeds/pepper-plant.svg';
import sunflower from '@/assets/themes/weeds/sunflower.svg';
import thistle from '@/assets/themes/weeds/thistle.svg';
import tomatoPlant from '@/assets/themes/weeds/tomato-plant.svg';
import wheatBackground from '@/assets/themes/wheat/background.svg';
import canaryGrass from '@/assets/themes/wheat/canary-grass.svg';
import chickpea from '@/assets/themes/wheat/chickpea.svg';
import wheatClassroom from '@/assets/themes/wheat/classroom.webp';
import guideCanaryGrass from '@/assets/themes/wheat/guide-canary-grass.svg';
import guideSheaf from '@/assets/themes/wheat/guide-sheaf.svg';
import mustard from '@/assets/themes/wheat/mustard.svg';
import sugarcane from '@/assets/themes/wheat/sugarcane.svg';
import wheatGolden from '@/assets/themes/wheat/wheat-golden.svg';
import wheatGreen from '@/assets/themes/wheat/wheat-green.svg';
import wheatSheaf from '@/assets/themes/wheat/wheat-sheaf.svg';
import wildOat from '@/assets/themes/wheat/wild-oat.svg';

import type {OceansTheme} from './types';

export type ThemeImages = Pick<OceansTheme, 'images' | 'altText'>;

/**
 * Images per theme, keyed by theme ID. `yesItems` replace the fish the
 * student labels "yes"; `noItems` replace the trash. Oceans has no entry and
 * keeps its own art.
 */
export const THEME_IMAGES: Record<string, ThemeImages> = {
  weeds: {
    images: {
      background: weedsBackground,
      classroom: weedsClassroom,
      guide: {bottle: guideDandelion, can: guideTomato},
      yesItems: [dandelion, thistle, crabgrass, bindweed],
      noItems: [tomatoPlant, lettuce, carrot, sunflower, pepperPlant],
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
    },
  },
  recycling: {
    images: {
      background: recyclingBackground,
      classroom: recyclingClassroom,
      // The Oceans bottle and can pictures already fit the recycling facts.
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
        trashBanana,
        trashApple,
        trashBattery,
        trashBulb,
        trashCoffee,
        trashSock,
        trashSoda,
        trashTire,
        trashSixPack,
      ],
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
    },
  },
  wheat: {
    images: {
      background: wheatBackground,
      classroom: wheatClassroom,
      guide: {bottle: guideSheaf, can: guideCanaryGrass},
      yesItems: [wheatGolden, wheatGreen, wheatSheaf],
      // Little seed canary grass and wild oat are weeds that look like wheat.
      noItems: [canaryGrass, wildOat, mustard, chickpea, sugarcane],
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
    },
  },
};
