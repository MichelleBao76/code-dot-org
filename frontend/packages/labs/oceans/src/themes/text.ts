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
// Creatures modes:
// - Garden pests: Oerke (2006, above): animal pests 18% potential loss;
//   UC IPM (Pests in the Urban Landscape): aphid feeding can transmit viruses
//   from plant to plant. https://ucanr.edu/node/103920
// - Composting: US EPA, Composting (food is the most common material sent to
//   landfills, 24.1% of municipal solid waste; composting returns nutrients
//   to the soil). https://www.epa.gov/sustainable-management-food/composting
// - Wheat field life: Penn State Extension, Earthworms (burrows improve water
//   infiltration and soil aeration) https://extension.psu.edu/earthworms ;
//   NDSU Extension E2013 (an adult lady beetle eats about 100-300 aphids a
//   day) https://www.ndsu.edu/agriculture/node/2129 ; Oklahoma State
//   Extension (lady beetles in wheat fields prey mainly on aphids).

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
    waterCreature: 'Remove',
    doesThisBelongInWater: 'Should this be removed from the garden?',
    'creaturesvtrashdemo-predicting-init1':
      'So far, we trained A.I. to identify plants as either “weed” or “not weed”.',
    'creaturesvtrashdemo-predicting-init2':
      'What if this training data was used to decide what to remove from the garden?',
    'creaturesvtrashdemo-predicting-init3':
      'What would happen to garden pests like aphids and slugs?  Does our training approach cause unintended consequences?',
    'creaturesvtrashdemo-predicting-pause1':
      'Did you notice that A.I. identified some garden pests as “not weed”?',
    'creaturesvtrashdemo-predicting-pause2':
      'While these pests are not weeds, they still damage garden plants.',
    'creaturesvtrash-training-init1':
      'Let’s teach A.I. to learn what should be removed from the garden.',
    'creaturesvtrash-training-init2':
      'As aphids feed, they can spread viruses from one plant to another.',
    'creaturesvtrash-training-init4':
      'Left uncontrolled, insects and other animal pests could cost about 18% of the world’s crop harvests.',
    'creaturesvtrash-training-init5':
      'Keep training to teach A.I. what should be removed from the garden.',
    'creaturesvtrash-predicting-init1':
      'Do you think A.I. will now do a better job finding what should be removed from the garden?  Let’s watch.',
    'creaturesvtrash-pond-init1':
      'Based on your training, here are some things that A.I. identified as “remove from the garden”.  How did A.I. do?',
    wordQuestionShort:
      'What type of plant do you want to train A.I. to detect?',
    isThisFish: 'Is this plant {word}?',
    'fishshort-words-init2':
      'Let’s teach A.I. a new word by showing it examples of that type of plant.',
    'fishshort-predicting-init1':
      'With your training data, you have programmed A.I. to recognize “{word}” plants.',
    'fishshort-predicting-init2': "Let's see A.I. identify “{word}” plants.",
    'fishshort-pond-init1':
      'Based on your training, A.I. identified {n, plural,one {this} other {these}} plants as “{word}”.  How did A.I. do?  You can Train More if you want to improve the results.',
    'fishlong-words-init2':
      'Let’s teach A.I. a word that depends on your opinion.  It is up to you to pick plants that match your word.',
    'fishlong-training-pause1':
      'Is it fair to use artificial intelligence to judge a plant by its looks?  A plant that looks “wild” to one person might be food or medicine to another.  A.I.’s analysis comes from the training we provide.  What unintended bias could this cause?',
    'fishlong-training-many': "Wow.  That's a lot of plants!",
    'fishlong-predicting-init1':
      'With your training data, you have programmed A.I. to recognize “{word}” plants.',
    'fishlong-predicting-init2': 'Let’s see A.I. identify “{word}” plants.',
    'fishlong-pond-init1':
      'Based on your training, A.I. identified {n, plural,one {this} other {these}} plants as “{word}”.  How did A.I. do?',
    clickIndividualFish: 'Click individual plants to see their information.',
    fishInformation: 'Plant information',
    mostImportantParts: 'These were the most important plant parts:',
    mostImportantPartsDescription:
      'These were the most important plant parts in determining whether this plant was “*{word}*” or “**{notWord}**”.',
    leaves: 'leaves',
    stems: 'stem',
    flowers: 'flower',
    flowerCenters: 'flower center',
    'word-yellow': 'Yellow',
    'word-purple': 'Purple',
    'word-red': 'Red',
    'word-spiky': 'Spiky',
    'word-grassy': 'Grassy',
    'word-leafy': 'Leafy',
    'word-pretty': 'Pretty',
    'word-strange': 'Strange',
    'word-cheerful': 'Cheerful',
    'word-fancy': 'Fancy',
    'word-plain': 'Plain',
    'word-wild': 'Wild',
    'word-delicate': 'Delicate',
    'word-sneaky': 'Sneaky',
    'word-healthy': 'Healthy',
    'word-magical': 'Magical',
    'word-gloomy': 'Gloomy',
    'word-friendly': 'Friendly',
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
    waterCreature: 'Recycle or compost',
    doesThisBelongInWater: 'Can this be recycled or composted?',
    'creaturesvtrashdemo-predicting-init1':
      'So far, we trained A.I. to identify objects as either “recyclable” or “not recyclable”.',
    'creaturesvtrashdemo-predicting-init2':
      'What if this training data was used to decide what goes to the landfill?',
    'creaturesvtrashdemo-predicting-init3':
      'What would happen to food scraps and yard waste?  Does our training approach cause unintended consequences?',
    'creaturesvtrashdemo-predicting-pause1':
      'Did you notice that A.I. identified food scraps and leaves as “not recyclable”?',
    'creaturesvtrashdemo-predicting-pause2':
      'While these can’t be recycled, they can be composted instead of sent to the landfill.',
    'creaturesvtrash-training-init1':
      'Let’s teach A.I. to learn which objects can be recycled or composted.',
    'creaturesvtrash-training-init2':
      'Composting turns food scraps and yard waste into compost, which returns nutrients to the soil and helps plants grow.',
    'creaturesvtrash-training-init4':
      'Food is the most common material sent to landfills in the United States: about 24% of what ends up there.',
    'creaturesvtrash-training-init5':
      'Keep training to teach A.I. what can be recycled or composted.',
    'creaturesvtrash-predicting-init1':
      'Do you think A.I. will now do a better job finding what can be recycled or composted?  Let’s watch.',
    'creaturesvtrash-pond-init1':
      'Based on your training, here are some objects that A.I. identified as “recycle or compost”.  How did A.I. do?',
    wordQuestionShort:
      'What type of container do you want to train A.I. to detect?',
    isThisFish: 'Is this container {word}?',
    'fishshort-words-init2':
      'Let’s teach A.I. a new word by showing it examples of that type of container.',
    'fishshort-predicting-init1':
      'With your training data, you have programmed A.I. to recognize “{word}” containers.',
    'fishshort-predicting-init2':
      "Let's see A.I. identify “{word}” containers.",
    'fishshort-pond-init1':
      'Based on your training, A.I. identified {n, plural,one {this} other {these}} containers as “{word}”.  How did A.I. do?  You can Train More if you want to improve the results.',
    'fishlong-words-init2':
      'Let’s teach A.I. a word that depends on your opinion.  It is up to you to pick containers that match your word.',
    'fishlong-training-pause1':
      'Is it fair to use artificial intelligence to judge a container by its looks?  While A.I. might seem fair and neutral, its analysis comes from the training we provide.  What unintended bias could this cause?',
    'fishlong-training-many': "Wow.  That's a lot of containers!",
    'fishlong-predicting-init1':
      'With your training data, you have programmed A.I. to recognize “{word}” containers.',
    'fishlong-predicting-init2': 'Let’s see A.I. identify “{word}” containers.',
    'fishlong-pond-init1':
      'Based on your training, A.I. identified {n, plural,one {this} other {these}} containers as “{word}”.  How did A.I. do?',
    clickIndividualFish:
      'Click individual containers to see their information.',
    fishInformation: 'Container information',
    mostImportantParts: 'These were the most important container parts:',
    mostImportantPartsDescription:
      'These were the most important container parts in determining whether this container was “*{word}*” or “**{notWord}**”.',
    containers: 'container shape',
    lids: 'lid',
    labels: 'label',
    'word-blue': 'Blue',
    'word-green': 'Green',
    'word-brown': 'Brown',
    'word-tall': 'Tall',
    'word-boxy': 'Boxy',
    'word-round': 'Round',
    'word-useful': 'Useful',
    'word-fancy': 'Fancy',
    'word-cheap': 'Cheap',
    'word-cool': 'Cool',
    'word-old': 'Old',
    'word-cute': 'Cute',
    'word-boring': 'Boring',
    'word-sturdy': 'Sturdy',
    'word-flimsy': 'Flimsy',
    'word-stylish': 'Stylish',
    'word-messy': 'Messy',
    'word-expensive': 'Expensive',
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
    waterCreature: 'Belongs in the field',
    doesThisBelongInWater: 'Does this belong in the wheat field?',
    'creaturesvtrashdemo-predicting-init1':
      'So far, we trained A.I. to identify plants as either “wheat” or “not wheat”.',
    'creaturesvtrashdemo-predicting-init2':
      'What if this training data was used to decide what belongs in the wheat field?',
    'creaturesvtrashdemo-predicting-init3':
      'What would happen to earthworms, ladybugs, and other helpful field life?  Does our training approach cause unintended consequences?',
    'creaturesvtrashdemo-predicting-pause1':
      'Did you notice that A.I. identified some helpful field life as “not wheat”?',
    'creaturesvtrashdemo-predicting-pause2':
      'While these are not wheat, they help the field and belong there.',
    'creaturesvtrash-training-init1':
      'Let’s teach A.I. to learn what belongs in the wheat field.',
    'creaturesvtrash-training-init2':
      'Earthworm tunnels help rain soak into the soil and bring air to plant roots.',
    'creaturesvtrash-training-init4':
      'Ladybugs eat aphids, a common wheat pest.  One adult ladybug can eat about 100 to 300 aphids a day.',
    'creaturesvtrash-training-init5':
      'Keep training to teach A.I. what belongs in the wheat field.',
    'creaturesvtrash-predicting-init1':
      'Do you think A.I. will now do a better job identifying what belongs in the wheat field?  Let’s watch.',
    'creaturesvtrash-pond-init1':
      'Based on your training, here are some things that A.I. identified as “belongs in the field”.  How did A.I. do?',
    wordQuestionShort:
      'What type of wheat do you want to train A.I. to detect?',
    isThisFish: 'Is this wheat {word}?',
    'fishshort-words-init2':
      'Let’s teach A.I. a new word by showing it examples of that type of wheat plant.',
    'fishshort-predicting-init1':
      'With your training data, you have programmed A.I. to recognize “{word}” wheat plants.',
    'fishshort-predicting-init2':
      "Let's see A.I. identify “{word}” wheat plants.",
    'fishshort-pond-init1':
      'Based on your training, A.I. identified {n, plural,one {this} other {these}} wheat plants as “{word}”.  How did A.I. do?  You can Train More if you want to improve the results.',
    'fishlong-words-init2':
      'Let’s teach A.I. a word that depends on your opinion.  It is up to you to pick wheat plants that match your word.',
    'fishlong-training-pause1':
      'Is it fair to use artificial intelligence to judge a crop by its looks?  A farmer might decide which fields need help based on what A.I. says.  Its analysis comes from the training we provide.  What unintended bias could this cause?',
    'fishlong-training-many': "Wow.  That's a lot of wheat plants!",
    'fishlong-predicting-init1':
      'With your training data, you have programmed A.I. to recognize “{word}” wheat plants.',
    'fishlong-predicting-init2':
      'Let’s see A.I. identify “{word}” wheat plants.',
    'fishlong-pond-init1':
      'Based on your training, A.I. identified {n, plural,one {this} other {these}} wheat plants as “{word}”.  How did A.I. do?',
    clickIndividualFish:
      'Click individual wheat plants to see their information.',
    fishInformation: 'Wheat plant information',
    mostImportantParts: 'These were the most important wheat plant parts:',
    mostImportantPartsDescription:
      'These were the most important wheat plant parts in determining whether this wheat plant was “*{word}*” or “**{notWord}**”.',
    wheatLeaves: 'leaves',
    stalks: 'stalk',
    heads: 'head (ear)',
    'word-golden': 'Golden',
    'word-green': 'Green',
    'word-brown': 'Brown',
    'word-bearded': 'Bearded',
    'word-smooth': 'Smooth',
    'word-plump': 'Plump',
    'word-healthy': 'Healthy',
    'word-ripe': 'Ripe',
    'word-strong': 'Strong',
    'word-weak': 'Weak',
    'word-tasty': 'Tasty',
    'word-valuable': 'Valuable',
    'word-ready': 'Ready',
    'word-dry': 'Dry',
    'word-fresh': 'Fresh',
    'word-thirsty': 'Thirsty',
    'word-sickly': 'Sickly',
    'word-beautiful': 'Beautiful',
  },
};
