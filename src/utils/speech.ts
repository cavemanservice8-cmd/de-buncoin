const DOG_WIN_PHRASE = 'Zie haben greus gewonnen!';

let cachedVoices: SpeechSynthesisVoice[] = [];
let initialized = false;

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

export function preloadSpeechVoices(): void {
  if (initialized || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  initialized = true;
  refreshVoices();
  window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
}

function pickPreferredVoice(): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (voices.length === 0) return null;

  const exactGerman = voices.find((v) => v.lang.toLowerCase() === 'de-de');
  if (exactGerman) return exactGerman;

  const anyGerman = voices.find((v) => v.lang.toLowerCase().startsWith('de'));
  if (anyGerman) return anyGerman;

  const exactDutch = voices.find((v) => v.lang.toLowerCase() === 'nl-nl');
  if (exactDutch) return exactDutch;

  const anyDutch = voices.find((v) => v.lang.toLowerCase().startsWith('nl'));
  if (anyDutch) return anyDutch;

  return null;
}

export function cancelDogSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech errors
  }
}

/**
 * Speaks "Zie haben greus gewonnen!" using the Web Speech API when unmuted,
 * preferring a German (de-DE) or Dutch (nl-NL) voice with pitch 0.85 and rate 0.95.
 * Always invokes `onDone` reliably via speech events or a safety fallback timer.
 */
export function speakDogWinPhrase(
  muted: boolean,
  onDone: () => void,
  volume = 0.8,
): () => void {
  let finished = false;
  let fallbackTimer: number | null = null;
  const clampedVol = Math.max(0, Math.min(1, volume));

  const finish = () => {
    if (finished) return;
    finished = true;
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    onDone();
  };

  if (muted || clampedVol <= 0 || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    // Still show the joyful bouncing dog animation briefly even when muted
    fallbackTimer = window.setTimeout(finish, 2600);
    return () => {
      finished = true;
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
    };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(DOG_WIN_PHRASE);
    const voice = pickPreferredVoice();

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'de-DE';
    }

    utterance.pitch = 0.85;
    utterance.rate = 0.95;
    utterance.volume = clampedVol;

    utterance.onend = () => {
      // Brief pause after the last syllable so the bounce finishes naturally
      window.setTimeout(finish, 180);
    };
    utterance.onerror = () => {
      finish();
    };

    // Safety fallback in case a browser never fires onend
    fallbackTimer = window.setTimeout(finish, 4500);
    window.speechSynthesis.speak(utterance);
  } catch {
    fallbackTimer = window.setTimeout(finish, 2600);
  }

  return () => {
    finished = true;
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    cancelDogSpeech();
  };
}
