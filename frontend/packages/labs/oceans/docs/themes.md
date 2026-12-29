# Oceans themes

A theme swaps the Oceans art and wording for another subject while the game
and the A.I. stay the same. The selected theme ID is the key into three
dictionaries:

| Dictionary     | File                     | Holds                                  |
| -------------- | ------------------------ | -------------------------------------- |
| `THEMES`       | `src/themes/registry.ts` | Name, supported modes, colors, terms   |
| `THEME_IMAGES` | `src/themes/images.ts`   | Images that replace the fish and trash |
| `THEME_TEXT`   | `src/themes/text.ts`     | Questions, guide lines, and facts      |

The lab reads the ID from `initAll({themeId})` (the dev page sets it from the
theme picker or `?theme=`), looks it up, and falls back to Oceans for an
unknown ID or an unsupported mode. Anything a theme leaves out keeps the
Oceans version.

## Current themes

| ID          | Question              | "Yes" images              | "No" images                         |
| ----------- | --------------------- | ------------------------- | ----------------------------------- |
| `oceans`    | Is this a fish?       | Fish built from parts     | Trash                               |
| `weeds`     | Is this a weed?       | Dandelion, thistle, …     | Tomato, lettuce, carrot, …          |
| `recycling` | Can this be recycled? | Bottle, can, cardboard, … | Banana peel, battery, coffee cup, … |
| `wheat`     | Is this wheat?        | Wheat stalks and a sheaf  | Canary grass, wild oat, mustard, …  |

Weeds, Recycling and Wheat support every mode: Fish vs Trash (classify),
Creatures vs Trash, the Creatures demo, Fish Short and Fish Long.

In the Creatures modes, `belongsItems` replace the sea creatures: things
that are not "yes" items but still count as "yes" for the Creatures question.

| ID          | Creatures question                      | `belongsItems`                     |
| ----------- | --------------------------------------- | ---------------------------------- |
| `weeds`     | Should this be removed from the garden? | Aphid, slug, caterpillar           |
| `recycling` | Can this be recycled or composted?      | Banana peel, apple core, leaves, … |
| `wheat`     | Does this belong in the wheat field?    | Earthworm, ladybug, spider         |

The theme art is placeholder SVG. Replace a file with the same name to swap
in final art. Facts in `text.ts` list their sources at the top of the file;
review them before classroom use.

## Image roles

- `yesItems` — replace the fish the student labels "yes".
- `noItems` — replace the trash.
- `belongsItems` — replace sea creatures (Creatures vs Trash modes).
- `background` — the water on the predicting and results screens.
- `classroom` — the training room.
- `guide` — pictures beside guide facts, by role: `bottle`, `can`,
  `seahorse`, `turtle`.

Every image in `yesItems`, `noItems` and `belongsItems` needs alt text.
Images must be static imports; runtime file paths are not bundled by Vite.
PNG and JPG files go through Git LFS in this repo, so prefer SVG or WebP.

## Adding a theme

1. Add art under `src/assets/themes/<id>/`.
2. Add `THEME_IMAGES.<id>` with the images and their alt text.
3. Add `THEME_TEXT.<id>` with at least `fish`, `isThisAFish`, and the two
   facts (`fishvtrash-training-pause1`, `fishvtrash-training-pause3`).
4. Add `<id>` to the `ThemeId` type and an entry to `THEMES` with colors.
5. Run the unit tests. `validateTheme(theme)` reports malformed IDs,
   unsupported modes, invalid colors, low contrast, missing alt text, and
   unknown message keys.

## Fish Short and Fish Long: items built from parts

Fish Short and Fish Long teach A.I. a word from the parts of generated fish
(body, fins, colours) and then show which parts mattered most. A theme does
the same with its own parts, set in `src/themes/parts.ts` (`THEME_PARTS`,
keyed by theme ID):

| ID          | Parts                                     | Fish Short words                                     |
| ----------- | ----------------------------------------- | ---------------------------------------------------- |
| `weeds`     | Leaves, stem, flower, flower centre       | Yellow, purple, red / spiky, grassy, leafy           |
| `recycling` | Item (smooth or crumpled), stains, damage | Clean, stained, crumpled / smooth, torn, transparent |
| `wheat`     | Leaves, stalk, head                       | Golden, green, brown / fuzzy, droopy, straight       |

Each theme also has its own Fish Long words (e.g. Recycling: grimy, intact,
reusable). Recycling's words describe what is drawn: every item is an
everyday object, smooth or crumpled, that may be muddy (the newspaper may be grimy instead), and paper and plastic items may be torn. Its items keep their own colours, so it has no palette.

How parts work (`src/oceans/themeParts.ts`):

- Each part is a 300x200 SVG frame. Slots draw back to front.
- A slot can hang from an anchor an earlier part sets (e.g. the flower sits
  on the stem's `top`). `origin` is where the attach point is in the art.
- `tint: 'primary' | 'secondary'` multiplies the art by a palette colour, so
  draw tinted parts in white/grey with darker outlines. `'none'` keeps the
  art's colours.
- `knnData` holds the measured attributes A.I. learns from (e.g. stem
  height). They are normalized and given one-hot IDs like fish parts.
- `blend: 'clip'` draws a part only on earlier parts (a stain stays on its
  item); `blend: 'cut'` cuts its shape out (a torn-off piece).
- An anchor's optional third value turns the attached part (a wheat head
  follows a drooping stalk).
- `notWith` / `onlyWith` keep an option away from, or only with, options of
  earlier slots (no mud on the brown paper bag; grime only on the newspaper).
- `weight` makes an option come up more often; `src: ''` draws nothing
  (e.g. "no stain").
- `colors: {}` means no tinting; colour is then not something A.I. learns.
- `exclusions: ['short']` leaves an option or colour out of Fish Short so its
  six words stay clear.
- Part names (`partType`) and words (`word-…`) are the theme's own text keys;
  `validateTheme` checks the theme defines them.
