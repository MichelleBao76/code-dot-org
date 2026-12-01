import {readFileSync} from 'node:fs';
import path from 'node:path';
import {describe, expect, it, vi} from 'vitest';

import {
  DEFAULT_VOICES,
  buildSsml,
  guideMessageKeys,
  labStrings,
  listClips,
  synthesize,
  wordChoices,
} from '../../../scripts/generateGuideAudio.mjs';
import I18n from '../../../src/oceans/i18n';
import guidesHoc from '../../../src/oceans/models/guidesHoc';
import guidesK5 from '../../../src/oceans/models/guidesK5';
import {clipNameFor} from '../../../src/utils/guideAudio';

const read = file =>
  readFileSync(path.resolve(__dirname, '../../..', file), 'utf8');
const strings = JSON.parse(read('i18n/oceans.json'));
const keys = guideMessageKeys(
  [
    read('src/oceans/models/guidesHoc.ts'),
    read('src/oceans/models/guidesK5.ts'),
  ],
  strings,
);
const words = wordChoices(read('src/oceans/components/scenes/words/index.tsx'));
const clips = listClips(strings, keys, words);

describe('guide audio clip list', () => {
  it('has every message and word', () => {
    expect(words.short).toHaveLength(6);
    expect(words.long).toHaveLength(15);
    expect(keys).toHaveLength(53);
    expect(clips).toHaveLength(110);
    expect(new Set(clips.map(clip => clip.name)).size).toBe(110);
  });

  it.each([
    ['HoC', guidesHoc],
    ['K5', guidesK5],
  ])('matches the exact text of every %s guide', (_, guides) => {
    I18n.initI18n();
    const byName = new Map(clips.map(clip => [clip.name, clip.text]));
    for (const guide of guides) {
      const isLong = guide.id.startsWith('fishlong');
      const word = isLong ? 'spooky' : 'blue';
      const state = {word: I18n.t(word), fishData: new Array(100)};
      const name = clipNameFor(guide.id);
      const clipText = byName.get(name) ?? byName.get(`${name}.${word}`);
      expect(clipText, guide.id).toBe(guide.textFn(state));
    }
  });
});

describe.each(['es-ES', 'es-MX', 'hi-IN', 'mr-IN', 'tr-TR'])(
  '%s narration',
  lang => {
    const localStrings = labStrings(lang);
    const localKeys = guideMessageKeys(
      [
        read('src/oceans/models/guidesHoc.ts'),
        read('src/oceans/models/guidesK5.ts'),
      ],
      localStrings,
    );
    const localClips = listClips(localStrings, localKeys, words, lang);

    it('has a clip for every message and word, with a default voice', () => {
      expect(localKeys).toEqual(keys);
      expect(localClips.map(clip => clip.name)).toEqual(
        clips.map(clip => clip.name),
      );
      expect(DEFAULT_VOICES[lang]).toMatch(new RegExp(`^${lang}-\\w+Neural$`));
    });

    it.each([
      ['HoC', guidesHoc],
      ['K5', guidesK5],
    ])('says exactly the text of every %s guide on screen', (_, guides) => {
      I18n.initI18n({}, lang);
      const byName = new Map(localClips.map(clip => [clip.name, clip.text]));
      for (const guide of guides) {
        const isLong = guide.id.startsWith('fishlong');
        const word = isLong ? 'spooky' : 'blue';
        const state = {word: I18n.t(word), fishData: new Array(100)};
        const name = clipNameFor(guide.id);
        const clipText = byName.get(name) ?? byName.get(`${name}.${word}`);
        expect(clipText, guide.id).toBe(guide.textFn(state));
        expect(clipText, guide.id).not.toBe(
          clips.find(clip => clip.name === name)?.text,
        );
      }
    });
  },
);

it('reads any other language as English', () => {
  expect(labStrings('fr')).toEqual(strings);
});

describe('buildSsml', () => {
  it('escapes text and sets the language from the voice', () => {
    const ssml = buildSsml('Fish & <chips>', 'en-US-JennyNeural');
    expect(ssml).toContain('xml:lang="en-US"');
    expect(ssml).toContain('name="en-US-JennyNeural"');
    expect(ssml).toContain('Fish &amp; &lt;chips&gt;');
  });
});

describe('synthesize', () => {
  const options = {
    voice: 'en-US-JennyNeural',
    key: 'test-key',
    region: 'westus',
  };
  const ok = () => new Response(new Uint8Array([1, 2, 3]));

  it('asks Azure for an MP3 and returns the audio', async () => {
    const fetchFn = vi.fn(async () => ok());

    const audio = await synthesize('Hello', {...options, fetchFn});

    const [url, request] = fetchFn.mock.calls[0];
    expect(url).toBe(
      'https://westus.tts.speech.microsoft.com/cognitiveservices/v1',
    );
    expect(request.headers['X-Microsoft-OutputFormat']).toContain('mp3');
    expect(request.headers['Ocp-Apim-Subscription-Key']).toBe('test-key');
    expect([...audio]).toEqual([1, 2, 3]);
  });

  it('waits and retries when Azure says to slow down', async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(
        new Response('', {status: 429, headers: {'retry-after': '7'}}),
      )
      .mockResolvedValueOnce(ok());
    const sleep = vi.fn(async () => {});

    await synthesize('Hello', {...options, fetchFn, sleep});

    expect(sleep).toHaveBeenCalledWith(7000);
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it('stops with a useful error that never includes the key', async () => {
    const fetchFn = vi.fn(async () => new Response('Bad voice', {status: 400}));

    const error = await synthesize('Hello', {...options, fetchFn}).catch(
      e => e,
    );

    expect(error.message).toContain('400');
    expect(error.message).toContain('Bad voice');
    expect(error.message).not.toContain('test-key');
  });
});
