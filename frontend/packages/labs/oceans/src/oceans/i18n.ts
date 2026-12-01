import MessageFormat from 'messageformat';

import draftEsES from '../../i18n/locales/drafts/es-ES.json';
import draftEsMX from '../../i18n/locales/drafts/es-MX.json';
import draftHiIN from '../../i18n/locales/drafts/hi-IN.json';
import draftMrIN from '../../i18n/locales/drafts/mr-IN.json';
import draftTrTR from '../../i18n/locales/drafts/tr-TR.json';
import esES from '../../i18n/locales/es-ES.json';
import esMX from '../../i18n/locales/es-MX.json';
import hiIN from '../../i18n/locales/hi-IN.json';
import mrIN from '../../i18n/locales/mr-IN.json';
import trTR from '../../i18n/locales/tr-TR.json';
import data from '../../i18n/oceans.json';

type CompiledMessages = Record<
  string,
  (options?: Record<string, unknown>) => string
>;

/**
 * Languages built into the lab, so they work offline. Each one is Code.org's
 * human translation of the original Fish lab (`i18n/locales/<locale>.json`,
 * see scripts/importFishTranslations.mjs) plus drafts of the messages this lab
 * added (`i18n/locales/drafts/`), which still need review by a native speaker.
 */
export const BUNDLED_LOCALES = {
  'es-ES': {...draftEsES, ...esES},
  'es-MX': {...draftEsMX, ...esMX},
  'hi-IN': {...draftHiIN, ...hiIN},
  'mr-IN': {...draftMrIN, ...mrIN},
  'tr-TR': {...draftTrTR, ...trTR},
} as const satisfies Record<string, Record<string, string>>;

export type BundledLocale = keyof typeof BUNDLED_LOCALES;

/**
 * Picks the built-in language for a BCP-47 tag, or null to use English.
 *
 * Spanish from Spain, and Spanish with no region, use es-ES. Any other
 * Spanish region, including es-419 (Latin America), uses es-MX, which is how
 * Code.org serves Latin American Spanish.
 */
export const resolveBundledLocale = (
  tag: string | undefined,
): BundledLocale | null => {
  if (!tag) return null;
  const [language, ...rest] = tag.replace(/_/g, '-').toLowerCase().split('-');
  const region = rest.find(part => /^([a-z]{2}|\d{3})$/.test(part));
  switch (language) {
    case 'es':
      return !region || region === 'es' ? 'es-ES' : 'es-MX';
    case 'hi':
      return 'hi-IN';
    case 'mr':
      return 'mr-IN';
    case 'tr':
      return 'tr-TR';
    default:
      return null;
  }
};

let english: CompiledMessages | undefined;
const compiledLocales = new Map<BundledLocale, CompiledMessages>();

const compileEnglish = (): CompiledMessages =>
  (english ??= new MessageFormat('en').compile(
    data,
  ) as unknown as CompiledMessages);

const compileLocale = (bundled: BundledLocale): CompiledMessages => {
  let compiled = compiledLocales.get(bundled);
  if (!compiled) {
    // Each language's own plural rules (Hindi treats 0 like 1, for example).
    compiled = new MessageFormat(bundled.split('-')[0]).compile(
      BUNDLED_LOCALES[bundled],
    ) as unknown as CompiledMessages;
    compiledLocales.set(bundled, compiled);
  }
  return compiled;
};

let messages: CompiledMessages | undefined;
let locale = 'en';
let translatedKeys = new Set<string>();

/**
 * Initialises the i18n runtime for a language.
 *
 * Must be called before `t`. Subsequent calls reset the message registry.
 * Messages come from, in order of preference: `i18n` from the host, the
 * built-in translation for `language`, then English.
 *
 * @param i18n - Optional compiled message overrides keyed by message id.
 * @param language - BCP-47 tag of the student's language.
 */
const initI18n = (i18n: CompiledMessages = {}, language = 'en'): void => {
  const bundled = resolveBundledLocale(language);
  const translated = bundled ? compileLocale(bundled) : {};
  // The language the text is shown in: with no translation for `language`,
  // that is English, so screen readers and narration use English too.
  locale = bundled ?? (Object.keys(i18n).length > 0 ? language : 'en');
  translatedKeys = new Set([...Object.keys(translated), ...Object.keys(i18n)]);
  messages = {...compileEnglish(), ...translated, ...i18n};
};

/**
 * Looks up a localised string by key.
 *
 * @param key - Message id as defined in `i18n/oceans.json`.
 * @param options - Interpolation variables for the message.
 * @returns The formatted localised string.
 * @throws If `initI18n` has not been called yet.
 */
const t = (key: string, options?: Record<string, unknown>): string => {
  if (!messages) {
    throw new Error('I18n must be initialized before calling t');
  }
  return messages[key](options);
};

export default {
  initI18n,
  getLocale: () => locale,
  getMessageLocale: (key: string) => (translatedKeys.has(key) ? locale : 'en'),
  t,
};
