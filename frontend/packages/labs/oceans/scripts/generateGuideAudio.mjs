#!/usr/bin/env node
/**
 * Generates the guide narration MP3s with Azure Speech, one file per message.
 * The lab plays them from src/assets/guide-audio/<language>/ with the text
 * following the audio (see src/utils/guideAudio.ts).
 *
 * Preview what would be made, with no account needed:
 *   yarn generate:guide-audio --lang en --dry-run
 *
 * Generate, with AZURE_SPEECH_KEY and AZURE_SPEECH_REGION set:
 *   yarn generate:guide-audio --lang en --voice en-US-JennyNeural
 *
 * Other languages take their strings from apps/i18n/fish:
 *   yarn generate:guide-audio --lang de --voice de-DE-KatjaNeural \
 *     --strings path/to/de_de.json
 *
 * Existing clips are skipped, so a run can be repeated or resumed.  Use --force
 * to remake them, for example after changing the text or the voice.
 */
import MessageFormat from 'messageformat';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';

const LAB_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const OUTPUT_FORMAT = 'audio-24khz-48kbitrate-mono-mp3';
const DEFAULT_VOICES = {en: 'en-US-JennyNeural'};
/** Azure's free tier allows few requests a minute, so pace them. */
const DELAY_MS = 3200;
const MAX_RETRIES = 4;

const readLabFile = file => readFileSync(path.join(LAB_ROOT, file), 'utf8');

/** The message keys used by the guides, read from the guide definitions. */
export function guideMessageKeys(guideSources, strings) {
  const keys = new Set();
  for (const source of guideSources) {
    for (const [, key] of source.matchAll(/I18n\.t\(\s*'([^']+)'/g)) {
      if (key in strings) {
        keys.add(key);
      }
    }
  }
  return [...keys].sort();
}

/** The word choices per app mode, read from the words scene. */
export function wordChoices(wordsSource) {
  const choices = {};
  for (const mode of ['short', 'long']) {
    const block = wordsSource.match(
      new RegExp(
        `\\b${mode}: \\{[\\s\\S]*?choices: \\[([\\s\\S]*?)\\n    \\],`,
      ),
    );
    if (!block) {
      throw new Error(`Could not find the ${mode} word list.`);
    }
    choices[mode] = [...block[1].matchAll(/'([a-z]+)'/g)].map(
      match => match[1],
    );
  }
  return choices;
}

/** Every clip for a language: fixed messages, then one per student word. */
export function listClips(strings, keys, words) {
  // The lab also uses English plural rules for every language (see i18n.ts).
  const messages = new MessageFormat('en').compile(strings);
  const clips = [];
  for (const key of keys) {
    if (!strings[key].includes('{')) {
      clips.push({name: key, text: messages[key]()});
      continue;
    }
    for (const wordKey of key.startsWith('fishshort')
      ? words.short
      : words.long) {
      // `n` is the size of the whole ocean, so it is never singular.
      const word = messages[wordKey]().toLowerCase();
      clips.push({
        name: `${key}.${wordKey}`,
        text: messages[key]({word, n: 100}),
      });
    }
  }
  return clips;
}

const escapeXml = text =>
  text.replace(
    /[&<>"']/g,
    char =>
      ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'})[
        char
      ],
  );

export function buildSsml(text, voice) {
  const lang = voice.split('-').slice(0, 2).join('-');
  return (
    `<speak version="1.0" xml:lang="${escapeXml(lang)}">` +
    `<voice name="${escapeXml(voice)}">${escapeXml(text)}</voice></speak>`
  );
}

/** Requests one clip, waiting and retrying if Azure says to slow down. */
export async function synthesize(
  text,
  {voice, key, region, fetchFn = fetch, sleep = wait},
) {
  const url = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;
  for (let attempt = 0; ; attempt++) {
    const response = await fetchFn(url, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': OUTPUT_FORMAT,
        'User-Agent': 'oceans-lab-guide-audio',
      },
      body: buildSsml(text, voice),
    });
    if (response.ok) {
      return Buffer.from(await response.arrayBuffer());
    }
    if (response.status === 429 && attempt < MAX_RETRIES) {
      const seconds = Number(response.headers.get('retry-after')) || 15;
      await sleep(seconds * 1000);
      continue;
    }
    throw new Error(
      `Azure returned ${response.status}: ${await response.text()}`,
    );
  }
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  const {values: options} = parseArgs({
    options: {
      lang: {type: 'string', default: 'en'},
      voice: {type: 'string'},
      strings: {type: 'string'},
      'dry-run': {type: 'boolean', default: false},
      force: {type: 'boolean', default: false},
    },
  });
  const strings = JSON.parse(
    options.strings
      ? readFileSync(options.strings, 'utf8')
      : readLabFile('i18n/oceans.json'),
  );
  const keys = guideMessageKeys(
    ['guidesHoc', 'guidesK5'].map(file =>
      readLabFile(`src/oceans/models/${file}.ts`),
    ),
    strings,
  );
  const words = wordChoices(
    readLabFile('src/oceans/components/scenes/words/index.tsx'),
  );
  const clips = listClips(strings, keys, words);
  const characters = clips.reduce((sum, clip) => sum + clip.text.length, 0);
  console.log(`${clips.length} clips, ${characters} characters`);

  if (options['dry-run']) {
    clips.forEach(clip => console.log(`${clip.name}.mp3: ${clip.text}`));
    return;
  }

  const voice = options.voice ?? DEFAULT_VOICES[options.lang];
  const {AZURE_SPEECH_KEY: key, AZURE_SPEECH_REGION: region} = process.env;
  if (!voice) {
    throw new Error(`Choose a voice for "${options.lang}" with --voice.`);
  }
  if (!key || !region) {
    throw new Error('Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION first.');
  }
  const outputDir = path.join(
    LAB_ROOT,
    'src/assets/guide-audio',
    options.lang.toLowerCase(),
  );
  mkdirSync(outputDir, {recursive: true});

  let made = 0;
  for (const [index, clip] of clips.entries()) {
    const file = path.join(outputDir, `${clip.name}.mp3`);
    if (existsSync(file) && !options.force) {
      continue;
    }
    if (made > 0) {
      await wait(DELAY_MS);
    }
    writeFileSync(file, await synthesize(clip.text, {voice, key, region}));
    made++;
    console.log(`[${index + 1}/${clips.length}] ${clip.name}.mp3`);
  }
  console.log(`Made ${made} clips in ${path.relative(LAB_ROOT, outputDir)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
