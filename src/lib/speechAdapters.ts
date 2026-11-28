import { getLanguageConfig, type LanguageCode } from '../../shared/languages';

export type SpeechErrorKind =
  | 'not-allowed'
  | 'service-not-allowed'
  | 'no-speech'
  | 'network'
  | 'audio-capture'
  | 'aborted'
  | 'unsupported'
  | 'unknown'
  | null;

export interface SpeechRecognitionCallbacks {
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onListeningChange: (listening: boolean) => void;
  onError: (kind: SpeechErrorKind) => void;
}

export interface SpeechRecognitionAdapter {
  readonly id: string;
  isAvailable(bcp47: string): boolean;
  start(bcp47: string, callbacks: SpeechRecognitionCallbacks): void;
  stop(): void;
  abort(): void;
}

export interface TextToSpeechCallbacks {
  onStart: () => void;
  onEnd: () => void;
  onUnavailable?: () => void;
}

export interface TextToSpeechAdapter {
  readonly id: string;
  isAvailable(bcp47: string): boolean;
  hasVoiceForLocale(bcp47: string): boolean;
  speak(text: string, bcp47: string, callbacks: TextToSpeechCallbacks): void;
  cancel(): void;
}

interface BrowserSpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface BrowserSpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((ev: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((ev: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getBrowserRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export class BrowserSpeechRecognitionAdapter implements SpeechRecognitionAdapter {
  readonly id = 'browser-speech-recognition';
  private instance: BrowserSpeechRecognition | null = null;
  private isSessionActive = false;

  isAvailable(_bcp47: string): boolean {
    return Boolean(getBrowserRecognitionCtor());
  }

  start(bcp47: string, callbacks: SpeechRecognitionCallbacks): void {
    const Ctor = getBrowserRecognitionCtor();
    if (!Ctor) {
      callbacks.onError('unsupported');
      return;
    }

    // Prevent overlapping recognition sessions
    if (this.isSessionActive && this.instance) {
      this.abort();
    }

    const recognition = new Ctor();
    recognition.lang = bcp47;
    recognition.continuous = false;
    recognition.interimResults = true;

    let committedFinal = '';
    let lastInterim = '';
    let hadError = false;

    recognition.onresult = (event) => {
      let interim = '';
      let finalChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript || '';
        if (result.isFinal) {
          finalChunk += text;
        } else {
          interim += text;
        }
      }
      const trimmedInterim = interim.trim();
      if (trimmedInterim) {
        lastInterim = trimmedInterim;
      }
      callbacks.onInterim(trimmedInterim);
      if (finalChunk.trim()) {
        committedFinal = `${committedFinal} ${finalChunk}`.trim();
      }
    };

    recognition.onerror = (event) => {
      hadError = true;
      const err = event.error;
      if (err === 'not-allowed') {
        callbacks.onError('not-allowed');
      } else if (err === 'service-not-allowed') {
        callbacks.onError('service-not-allowed');
      } else if (err === 'no-speech') {
        callbacks.onError('no-speech');
      } else if (err === 'network') {
        callbacks.onError('network');
      } else if (err === 'audio-capture') {
        callbacks.onError('audio-capture');
      } else if (err === 'aborted') {
        callbacks.onError('aborted');
      } else {
        callbacks.onError('unknown');
      }
      this.isSessionActive = false;
      callbacks.onListeningChange(false);
      callbacks.onInterim('');
    };

    recognition.onend = () => {
      this.isSessionActive = false;
      this.instance = null;
      callbacks.onListeningChange(false);
      callbacks.onInterim('');
      const finalText = committedFinal || (!hadError ? lastInterim : '');
      if (finalText) {
        callbacks.onFinal(finalText);
      }
    };

    this.instance = recognition;
    try {
      this.isSessionActive = true;
      recognition.start();
      callbacks.onListeningChange(true);
    } catch {
      this.isSessionActive = false;
      this.instance = null;
      callbacks.onListeningChange(false);
      callbacks.onError('unknown');
    }
  }

  stop(): void {
    try {
      this.instance?.stop();
    } catch {
      // ignore if already stopped
    }
  }

  abort(): void {
    try {
      this.instance?.abort();
    } catch {
      // ignore
    }
    this.isSessionActive = false;
    this.instance = null;
  }
}

export class BrowserTextToSpeechAdapter implements TextToSpeechAdapter {
  readonly id = 'browser-speech-synthesis';

  isAvailable(_bcp47: string): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  hasVoiceForLocale(bcp47: string): boolean {
    if (!this.isAvailable(bcp47)) return false;
    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) return false;
    const prefix = bcp47.split('-')[0].toLowerCase();
    return voices.some(
      (v) =>
        v.lang.toLowerCase() === bcp47.toLowerCase() ||
        v.lang.toLowerCase().startsWith(prefix),
    );
  }

  speak(text: string, bcp47: string, callbacks: TextToSpeechCallbacks): void {
    if (!this.isAvailable(bcp47) || !text.trim()) {
      callbacks.onUnavailable?.();
      return;
    }
    window.speechSynthesis.cancel();
    const voices = window.speechSynthesis.getVoices();
    const baseLang = bcp47.split('-')[0].toLowerCase();
    const preferred =
      voices.find((v) => v.lang.toLowerCase() === bcp47.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(baseLang));

    if (voices.length > 0 && !preferred) {
      callbacks.onUnavailable?.();
      callbacks.onEnd();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    if (preferred) {
      utterance.voice = preferred;
      utterance.lang = preferred.lang;
    } else {
      utterance.lang = bcp47;
    }

    utterance.rate = 0.98;
    utterance.onstart = callbacks.onStart;
    utterance.onend = callbacks.onEnd;
    utterance.onerror = callbacks.onEnd;

    window.speechSynthesis.speak(utterance);
  }

  cancel(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

/**
 * Placeholder adapter for future server-side Cloud STT/TTS providers
 * (e.g., Google Cloud Speech-to-Text / Text-to-Speech via /api/voice/*).
 */
export class CloudSpeechStubAdapter
  implements SpeechRecognitionAdapter, TextToSpeechAdapter
{
  readonly id = 'cloud-speech-pending';

  isAvailable(_bcp47: string): boolean {
    return false;
  }

  hasVoiceForLocale(_bcp47: string): boolean {
    return false;
  }

  start(_bcp47: string, callbacks: SpeechRecognitionCallbacks): void {
    callbacks.onError('unsupported');
  }

  stop(): void {}
  abort(): void {}

  speak(_text: string, _bcp47: string, callbacks: TextToSpeechCallbacks): void {
    callbacks.onEnd();
  }

  cancel(): void {}
}

const browserStt = new BrowserSpeechRecognitionAdapter();
const browserTts = new BrowserTextToSpeechAdapter();
const cloudStub = new CloudSpeechStubAdapter();

export function getSpeechRecognitionAdapter(
  code: LanguageCode,
): SpeechRecognitionAdapter {
  const cfg = getLanguageConfig(code);
  if (!cfg.enabled || cfg.speechProvider === 'cloud') {
    return cloudStub;
  }
  return browserStt;
}

export function getTextToSpeechAdapter(code: LanguageCode): TextToSpeechAdapter {
  const cfg = getLanguageConfig(code);
  if (!cfg.enabled || cfg.speechProvider === 'cloud') {
    return cloudStub;
  }
  return browserTts;
}

export function probeSpeechCapabilities(code: LanguageCode) {
  const cfg = getLanguageConfig(code);
  const stt = getSpeechRecognitionAdapter(code);
  const tts = getTextToSpeechAdapter(code);
  return {
    code: cfg.code,
    bcp47: cfg.bcp47,
    enabled: cfg.enabled,
    sttAvailable: cfg.enabled && stt.isAvailable(cfg.bcp47),
    ttsAvailable: cfg.enabled && tts.isAvailable(cfg.bcp47),
    ttsVoicePresent: cfg.enabled && tts.hasVoiceForLocale(cfg.bcp47),
  };
}
