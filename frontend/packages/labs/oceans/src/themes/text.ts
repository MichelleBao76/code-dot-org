// Theme guide text (English), keyed by theme ID. Each entry maps an Oceans
// message key to its replacement; keys not listed keep the Oceans wording.
//
// Fact sources (review before using these themes with students):
// - Weeds: Oerke, "Crop losses to pests", Journal of Agricultural Science
//   (2006): weeds have the highest potential loss of any pest group, 34%.
//   https://doi.org/10.1017/S0021859605005708
// - Recycling: US EPA, Facts and Figures about Materials, Waste and Recycling
//   (2018 data): 32.1% recycling and composting rate.
//   https://www.epa.gov/facts-and-figures-about-materials-waste-and-recycling/national-overview-facts-and-figures-materials
// - Wheat: Government of India PIB fact sheet (2022), "India: Second Largest
//   Producer of Wheat in the World"; ICAR Indian Farming on Phalaris minor
//   (little seed canary grass): mimics wheat, 15-40% or more yield loss.
//   https://pib.gov.in/FactsheetDetails.aspx?Id=148774
//   https://epubs.icar.org.in/index.php/IndFarm/article/download/111438/43674/289729

export const THEME_TEXT: Record<string, Record<string, string>> = {
  weeds: {
    fish: 'Weed',
    isThisAFish: 'Is this a weed?',
    'fishvtrash-training-init1':
      'Weeds compete with crops and garden plants for water, sunlight, and nutrients.  In this activity, you will program or train A.I. (artificial intelligence) to tell weeds apart from the plants we want to grow.  Click anywhere on the screen to continue.',
    'fishvtrash-training-init3':
      'A.I. does not know if a plant is a weed, but it can process images and identify patterns.',
    'fishvtrash-training-init4':
      'To program A.I., use the buttons to label an image as “Weed” or “Not Weed”.  The training you provide will teach A.I. to recognize patterns on its own.  Let’s get started!',
    'fishvtrash-training-pause1':
      'Of all the pests that harm crops around the world, weeds can do the most damage: left alone, they could cost about a third of the harvest.',
    'fishvtrash-training-pause3':
      'Weeds take the water, sunlight, and nutrients that crops need to grow.',
    'fishvtrash-predicting-init1':
      'Now let’s see if A.I. knows what a “weed” looks like.',
    'fishvtrash-pond-init1':
      'Based on your training, here are some plants that A.I. identified as “weed”.  How did A.I. do?',
    'fishvtrash-pond-recall':
      'Click here to switch between plants identified as “weed” and “not weed”.',
  },
  recycling: {
    fish: 'Recyclable',
    isThisAFish: 'Can this be recycled?',
    'fishvtrash-training-init1':
      'Sorting waste correctly helps more of it get recycled.  In this activity, you will program or train A.I. (artificial intelligence) to tell recyclables apart from things that can’t be recycled.  Click anywhere on the screen to continue.',
    'fishvtrash-training-init3':
      'A.I. does not know if an object can be recycled, but it can process images and identify patterns.',
    'fishvtrash-training-init4':
      'To program A.I., use the buttons to label an image as “Recyclable” or “Not Recyclable”.  The training you provide will teach A.I. to recognize patterns on its own.  Let’s get started!',
    'fishvtrash-training-pause1':
      'In 2018, people in the United States recycled and composted only about 32% of their trash.',
    'fishvtrash-training-pause3':
      'What can be recycled is different from town to town, so check your local rules.',
    'fishvtrash-predicting-init1':
      'Now let’s see if A.I. knows what “recyclable” looks like.',
    'fishvtrash-pond-init1':
      'Based on your training, here are some objects that A.I. identified as “recyclable”.  How did A.I. do?',
    'fishvtrash-pond-recall':
      'Click here to switch between objects identified as “recyclable” and “not recyclable”.',
  },
  wheat: {
    fish: 'Wheat',
    isThisAFish: 'Is this wheat?',
    'fishvtrash-training-init1':
      'Farmers need to find the weeds and other plants growing among their wheat.  In this activity, you will program or train A.I. (artificial intelligence) to identify wheat.  Click anywhere on the screen to continue.',
    'fishvtrash-training-init3':
      'A.I. does not know if a plant is wheat, but it can process images and identify patterns.',
    'fishvtrash-training-init4':
      'To program A.I., use the buttons to label an image as “Wheat” or “Not Wheat”.  The training you provide will teach A.I. to recognize patterns on its own.  Let’s get started!',
    'fishvtrash-training-pause1':
      'India is the second-largest wheat producer in the world.',
    'fishvtrash-training-pause3':
      'A weed called little seed canary grass looks almost exactly like wheat until it flowers.  Left alone, it can cut a wheat harvest by 15–40% or more.',
    'fishvtrash-predicting-init1':
      'Now let’s see if A.I. knows what “wheat” looks like.',
    'fishvtrash-pond-init1':
      'Based on your training, here are some plants that A.I. identified as “wheat”.  How did A.I. do?',
    'fishvtrash-pond-recall':
      'Click here to switch between plants identified as “wheat” and “not wheat”.',
  },
};
