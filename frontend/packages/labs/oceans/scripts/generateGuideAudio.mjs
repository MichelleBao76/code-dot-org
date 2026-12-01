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
 * The lab's built-in languages (es-ES, es-MX, hi-IN, mr-IN, tr-TR) read their
 * text from i18n/locales and have a default voice, so this is enough:
 *   yarn generate:guide-audio --lang hi-IN
 *   yarn generate:guide-audio --lang all      (English and all five)
 *
 * Any other language needs its strings and a voice:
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
/** Azure neural voices for the lab's languages (female, like Jenny). */
export const DEFAULT_VOICES = {
  en: 'en-US-JennyNeural',
  'es-ES': 'es-ES-ElviraNeural',
  'es-MX': 'es-MX-DaliaNeural',
  'hi-IN': 'hi-IN-SwaraNeural',
  'mr-IN': 'mr-IN-AarohiNeural',
  'tr-TR': 'tr-TR-EmelNeural',
};
const BUILT_IN_LOCALES = ['es-ES', 'es-MX', 'hi-IN', 'mr-IN', 'tr-TR'];
/** Azure's free tier allows few requests a minute, so pace them. */
const DELAY_MS = 3200;
const MAX_RETRIES = 4;

const readLabFile = file => readFileSync(path.join(LAB_ROOT, file), 'utf8');
const readLabJson = file => JSON.parse(readLabFile(file));

/**
 * The text the lab shows in `lang`, the same way src/oceans/i18n.ts builds it:
 * English, then drafts, then Code.org's official translations on top.
 */
export function labStrings(lang) {
  const english = readLabJson('i18n/oceans.json');
  const locale = BUILT_IN_LOCALES.find(
    candidate => candidate.toLowerCase() === lang.toLowerCase(),
  );
  if (!locale) {
    return english;
  }
  return {
    ...english,
    ...readLabJson(`i18n/locales/drafts/${locale}.json`),
    ...readLabJson(`i18n/locales/${locale}.json`),
  };
}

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
export function listClips(strings, keys, words, lang = 'en') {
  // Each language's own plural rules, as in the lab (see i18n.ts).
  const messages = new MessageFormat(lang.split('-')[0].toLowerCase()).compile(
    strings,
  );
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
  const languages =
    options.lang === 'all' ? ['en', ...BUILT_IN_LOCALES] : [options.lang];
  if (languages.length > 1 && (options.voice || options.strings)) {
    throw new Error('--voice and --strings work with one --lang at a time.');
  }
  for (const lang of languages) {
    await generateLanguage(lang, options);
  }
}

async function generateLanguage(lang, options) {
  const strings = options.strings
    ? JSON.parse(readFileSync(options.strings, 'utf8'))
    : labStrings(lang);
  const keys = guideMessageKeys(
    ['guidesHoc', 'guidesK5'].map(file =>
      readLabFile(`src/oceans/models/${file}.ts`),
    ),
    strings,
  );
  const words = wordChoices(
    readLabFile('src/oceans/components/scenes/words/index.tsx'),
  );
  const clips = listClips(strings, keys, words, lang);
  const characters = clips.reduce((sum, clip) => sum + clip.text.length, 0);
  console.log(`${lang}: ${clips.length} clips, ${characters} characters`);

  if (options['dry-run']) {
    clips.forEach(clip => console.log(`${clip.name}.mp3: ${clip.text}`));
    return;
  }

  const voice =
    options.voice ??
    Object.entries(DEFAULT_VOICES).find(
      ([candidate]) => candidate.toLowerCase() === lang.toLowerCase(),
    )?.[1];
  const {AZURE_SPEECH_KEY: key, AZURE_SPEECH_REGION: region} = process.env;
  if (!voice) {
    throw new Error(`Choose a voice for "${lang}" with --voice.`);
  }
  if (!key || !region) {
    throw new Error('Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION first.');
  }
  const outputDir = path.join(
    LAB_ROOT,
    'src/assets/guide-audio',
    lang.toLowerCase(),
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
