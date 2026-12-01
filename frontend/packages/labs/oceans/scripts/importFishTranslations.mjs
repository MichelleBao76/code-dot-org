#!/usr/bin/env node
/**
 * Copies Code.org's human translations of the original Fish lab into this lab.
 *
 * Usage:
 *   yarn import:translations --source <folder with en_us.json, es_es.json, ...>
 *
 * The files live in apps/i18n/fish/ in the code-dot-org repository. They are
 * stored with Git LFS, so fetch them first, for example:
 *   git lfs pull --include="apps/i18n/fish/*.json"
 *
 * A translation is used only when its English source still says the same as
 * this lab's English (or the difference is listed in REWORDED below), so a
 * stale translation never replaces a changed message. Strings this lab added
 * are not in those files; their reviewed drafts live in i18n/locales/drafts/.
 */
import MessageFormat from 'messageformat';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const labRoot = path.resolve(here, '..');

/** Lab locale → Fish translation file. */
export const LOCALES = {
  'es-ES': 'es_es',
  // es_la.json is empty upstream; Code.org serves Latin America from es_mx.
  'es-MX': 'es_mx',
  'hi-IN': 'hi_in',
  'mr-IN': 'mr_in',
  'tr-TR': 'tr_tr',
};

/**
 * Messages this lab reworded without changing what they ask the student to
 * do ("click" for "select", for example), so the Fish translation still fits.
 */
const REWORDED = new Set([
  'fishvtrash-training-init1',
  'fishvtrash-training-pause2',
  'fishvtrash-pond-recall',
  'fishshort-words-training-pause1',
  'fishshort-pond-init2',
  'training-generic-please-continue',
]);

/** Known mistakes in the upstream files: [locale, key, from, to]. */
const FIXES = [
  ['mr-IN', 'fishlong-predicting-init2', '{Word}', '{word}'],
  ['mr-IN', 'fishshort-predicting-init2', '{Word}', '{word}'],
];

const argument = name => {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
};

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));

/** Top-level argument names a message uses, e.g. {word} or {n, plural, ...}. */
export const argumentNames = message => {
  const names = new Set();
  let depth = 0;
  for (let i = 0; i < message.length; i++) {
    if (message[i] === '{') {
      if (depth % 2 === 0) {
        const match = /^\{\s*(\w+)/.exec(message.slice(i));
        if (match) names.add(match[1]);
      }
      depth++;
    } else if (message[i] === '}') {
      depth--;
    }
  }
  return names;
};

const sameNames = (a, b) => a.size === b.size && [...a].every(n => b.has(n));

function main() {
  const source = argument('--source');
  if (!source) {
    console.error('Usage: importFishTranslations.mjs --source <folder>');
    process.exit(1);
  }
  const english = readJson(path.join(labRoot, 'i18n/oceans.json'));
  const fishEnglish = readJson(path.join(source, 'en_us.json'));

  for (const [locale, file] of Object.entries(LOCALES)) {
    const raw = fs.readFileSync(path.join(source, `${file}.json`), 'utf8');
    if (raw.startsWith('version https://git-lfs')) {
      throw new Error(`${file}.json is a Git LFS pointer; fetch it first.`);
    }
    const fish = JSON.parse(raw);
    const language = locale.split('-')[0];
    const mf = new MessageFormat(language);
    const out = {};
    const skipped = [];
    for (const key of Object.keys(english)) {
      let text = fish[key];
      if (typeof text !== 'string' || text.trim() === '') continue;
      if (fishEnglish[key] !== english[key] && !REWORDED.has(key)) {
        skipped.push(`${key} (English changed)`);
        continue;
      }
      for (const [fixLocale, fixKey, from, to] of FIXES) {
        if (fixLocale === locale && fixKey === key)
          text = text.replace(from, to);
      }
      text = text.trim();
      if (!sameNames(argumentNames(text), argumentNames(english[key]))) {
        skipped.push(`${key} (placeholders differ)`);
        continue;
      }
      try {
        mf.compile(text);
      } catch (error) {
        skipped.push(`${key} (${error.message})`);
        continue;
      }
      out[key] = text;
    }
    const target = path.join(labRoot, `i18n/locales/${locale}.json`);
    fs.writeFileSync(target, JSON.stringify(out, null, 2) + '\n');
    console.log(`${locale}: ${Object.keys(out).length} messages`);
    for (const line of skipped) console.log(`  skipped ${line}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
