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

Weeds, Recycling and Wheat support Fish vs Trash (classify), Creatures vs
Trash and the Creatures demo. Fish Short and Fish Long stay Oceans-only:
their models use fish-part feature data, not whole images.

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
