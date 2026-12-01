import {cleanup, render} from '@testing-library/react';
import MessageFormat from 'messageformat';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import SceneDescription from '@/oceans/components/common/SceneDescription';
import {AppMode, Modes} from '@/oceans/constants';
import I18n, {
  BUNDLED_LOCALES,
  type BundledLocale,
  resolveBundledLocale,
} from '@/oceans/i18n';
import {offlineNoticeLines} from '@/oceans/offlineActivities';
import {getState, resetState, setState} from '@/oceans/state';

import english from '../../../i18n/oceans.json';

const officialFiles = import.meta.glob<Record<string, string>>(
  '../../../i18n/locales/*.json',
  {eager: true, import: 'default'},
);
const draftFiles = import.meta.glob<Record<string, string>>(
  '../../../i18n/locales/drafts/*.json',
  {eager: true, import: 'default'},
);
const fileFor = (
  files: Record<string, Record<string, string>>,
  locale: string,
) =>
  Object.entries(files).find(([path]) => path.endsWith(`/${locale}.json`))![1];

const LOCALES = Object.keys(BUNDLED_LOCALES) as BundledLocale[];
const englishMessages = english as Record<string, string>;

/** Top-level argument names, e.g. {word} or {count, plural, ...}. */
const argumentNames = (message: string): string[] => {
  const names = new Set<string>();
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
  return [...names].sort();
};

afterEach(cleanup);
beforeEach(() => resetState());

describe('choosing a built-in language', () => {
  it.each([
    ['es-ES', 'es-ES'],
    ['es', 'es-ES'],
    ['es_ES', 'es-ES'],
    ['es-MX', 'es-MX'],
    ['es-419', 'es-MX'],
    ['es-AR', 'es-MX'],
    ['es-US', 'es-MX'],
    ['hi', 'hi-IN'],
    ['hi-IN', 'hi-IN'],
    ['mr-IN', 'mr-IN'],
    ['tr', 'tr-TR'],
    ['TR-tr', 'tr-TR'],
  ])('%s uses %s', (tag, locale) => {
    expect(resolveBundledLocale(tag)).toBe(locale);
  });

  it.each(['en', 'en-US', 'fr-FR', '', undefined])('%s uses English', tag => {
    expect(resolveBundledLocale(tag)).toBeNull();
  });
});

describe.each(LOCALES)('%s', locale => {
  const messages = BUNDLED_LOCALES[locale] as Record<string, string>;

  it('translates every message in the lab', () => {
    expect(
      Object.keys(englishMessages).filter(key => !messages[key]?.trim()),
    ).toEqual([]);
  });

  it('has no messages the lab does not use', () => {
    expect(
      Object.keys(messages).filter(key => !(key in englishMessages)),
    ).toEqual([]);
  });

  it('keeps every placeholder from the English message', () => {
    const mismatched = Object.keys(englishMessages).filter(
      key =>
        argumentNames(messages[key]).join() !==
        argumentNames(englishMessages[key]).join(),
    );
    expect(mismatched).toEqual([]);
  });

  it('formats every message with sample values', () => {
    const compiled = new MessageFormat(locale.split('-')[0]).compile(
      messages,
    ) as unknown as Record<string, (o: Record<string, unknown>) => string>;
    for (const key of Object.keys(messages)) {
      const values = Object.fromEntries(
        argumentNames(messages[key]).map(name => [name, 2]),
      );
      const text = compiled[key](values);
      expect(text, key).not.toMatch(/undefined|\{|\}/);
    }
  });

  it('keeps drafts separate from the official translations', () => {
    const official = fileFor(officialFiles, locale);
    const drafts = fileFor(draftFiles, locale);
    expect(Object.keys(drafts).filter(key => key in official)).toEqual([]);
  });
});

describe('showing the lab in a language', () => {
  it('uses the built-in translation and marks its language', () => {
    I18n.initI18n({}, 'es-419');
    expect(I18n.getLocale()).toBe('es-MX');
    expect(I18n.t('continue')).toBe('Continuar');
    expect(I18n.t('a11yFeedbackStrong')).toContain('Entrenar Más');
    expect(I18n.getMessageLocale('continue')).toBe('es-MX');
  });

  it('uses each language’s own plural rules', () => {
    I18n.initI18n({}, 'hi-IN');
    expect(I18n.t('a11yTeeth', {count: 0})).toBe('कोई दाँत नहीं दिखता');
    expect(I18n.t('a11yTeeth', {count: 3})).toBe('3 दाँत दिखते हैं');
    I18n.initI18n({}, 'mr-IN');
    expect(I18n.t('a11yTrainingCount', {count: 1})).toContain('1 उदाहरणाला');
  });

  it('falls back to English for other languages', () => {
    I18n.initI18n({}, 'fr-FR');
    expect(I18n.t('continue')).toBe('Continue');
    expect(I18n.getMessageLocale('continue')).toBe('en');
  });

  it('lets the host replace any message', () => {
    I18n.initI18n({continue: () => 'Seguir'}, 'es-ES');
    expect(I18n.t('continue')).toBe('Seguir');
    expect(I18n.t('trainMore')).toBe('Entrenar Más');
  });

  it('reads results and feedback to screen readers in Turkish', () => {
    I18n.initI18n({}, 'tr-TR');
    setState({
      currentMode: Modes.Pond,
      appMode: AppMode.FishVTrash,
      fishData: Array.from({length: 10}, () => ({}) as never),
      totalCorrectPredictions: 10,
    });
    const {getByRole} = render(<SceneDescription state={getState()} />);
    expect(getByRole('heading').textContent).toBe('Sonuçları inceleyin');
    expect(getByRole('heading').getAttribute('lang')).toBe('tr-TR');
    expect(getByRole('status').textContent).toBe(
      'A.I. 10 nesneden 10 tanesini doğru sınıflandırdı. A.I. iyi eğitilmiş. ' +
        'Devam edebilir ya da daha da iyi olması için Daha Fazla Eğitin ' +
        'düğmesini seçebilirsiniz.',
    );
  });

  it('lists what works offline in Marathi with Marathi list words', () => {
    I18n.initI18n({}, 'mr-IN');
    const [, available] = offlineNoticeLines({
      appMode: AppMode.FishVTrash,
      offlineActivities: [],
    });
    expect(available.text).toContain('A.I. ला शिकवणे');
    expect(available.text).toContain('आणि');
  });
});
