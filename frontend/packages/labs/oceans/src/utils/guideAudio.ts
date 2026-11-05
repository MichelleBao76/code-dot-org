/**
 * Prerecorded guide narration, with progress reporting so the text on screen
 * can follow the voice.  Unlike Web Speech, an audio file exposes currentTime
 * and duration.
 *
 * Clips live at src/assets/guide-audio/<language>/<guide id>.<mp3|m4a>, and a
 * guide with no clip simply uses Web Speech.  A message containing the word
 * the student picked has one clip per word: <guide id>.<word key>.<mp3|m4a>.
 * scripts/generateGuideAudio.mjs generates all of these.
 */
export type ClipLoader = () => Promise<string>;

// Loaded on demand: library builds inline `?url` assets as data URIs, so
// importing eagerly would put every clip of every language in the main bundle.
const clipLoaders = import.meta.glob<string>(
  '../assets/guide-audio/*/*.{mp3,m4a}',
  {query: '?url', import: 'default'},
);

/** How long a clip may take to load and start before the guide moves on. */
const START_TIMEOUT_MS = 4000;

/** The clip name for a guide.  Several guides can share one message. */
export const clipNameFor = (guideId: string): string =>
  guideId.replace(/^.*-(training-generic-please-continue)-count-\d+$/, '$1');

/**
 * The clip for a guide in `lang`, trying "es-mx" and then "es".
 *
 * @param wordKey - The word the student picked, for messages that include it.
 */
export function findGuideClip(
  guideId: string,
  lang: string,
  wordKey?: string | null,
): ClipLoader | undefined {
  const fullLang = lang.toLowerCase().replace('_', '-');
  const name = clipNameFor(guideId);
  const names = wordKey ? [`${name}.${wordKey}`, name] : [name];
  for (const candidate of [fullLang, fullLang.split('-')[0]]) {
    for (const clipName of names) {
      for (const extension of ['mp3', 'm4a']) {
        const loader =
          clipLoaders[
            `../assets/guide-audio/${candidate}/${clipName}.${extension}`
          ];
        if (loader) {
          return loader;
        }
      }
    }
  }
  return undefined;
}

export interface SyncedAudioCallbacks {
  /** Called on each animation frame with playback progress from 0 to 1. */
  onProgress: (fraction: number) => void;
  onEnd: () => void;
  /** Called if the clip can't load, is blocked, or never starts. */
  onFail: () => void;
}

export interface SyncedAudio {
  /** Stops playback.  No callback fires after this returns. */
  stop: () => void;
}

/** Loads and plays a clip, reporting progress until it ends or is stopped. */
export function playSynced(
  loadClip: ClipLoader,
  {onProgress, onEnd, onFail}: SyncedAudioCallbacks,
): SyncedAudio {
  let audio: HTMLAudioElement | null = null;
  let finished = false;
  let frame = 0;

  const release = () => {
    finished = true;
    cancelAnimationFrame(frame);
    clearTimeout(startTimer);
  };
  const fail = () => {
    if (!finished) {
      release();
      audio?.pause();
      onFail();
    }
  };
  const tick = () => {
    if (finished || !audio) {
      return;
    }
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      onProgress(Math.min(audio.currentTime / audio.duration, 1));
    }
    frame = requestAnimationFrame(tick);
  };
  const startTimer = setTimeout(fail, START_TIMEOUT_MS);

  loadClip().then(url => {
    if (finished) {
      return;
    }
    audio = new Audio(url);
    audio.addEventListener('playing', () => clearTimeout(startTimer));
    audio.addEventListener('error', fail);
    audio.addEventListener('ended', () => {
      if (!finished) {
        release();
        onProgress(1);
        onEnd();
      }
    });
    audio.play()?.catch(fail);
    frame = requestAnimationFrame(tick);
  }, fail);

  return {
    // Mark finished before pausing: pausing fires one last time update, which
    // would otherwise pull text that was just shown in full back to partial.
    stop: () => {
      if (!finished) {
        release();
        audio?.pause();
      }
    },
  };
}
