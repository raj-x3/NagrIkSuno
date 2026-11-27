import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppLanguage } from '../../shared/complaintSchema';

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

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export type SpeechErrorKind = 'permission' | 'no-speech' | 'generic' | null;

export function useSpeechAssistant(language: AppLanguage) {
  const [supported] = useState<boolean>(() => Boolean(getSpeechRecognitionCtor()));
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorKind, setErrorKind] = useState<SpeechErrorKind>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const finalCallbackRef = useRef<((text: string) => void) | null>(null);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore if already stopped
    }
    setListening(false);
  }, []);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  const startListening = useCallback(
    (onFinalTranscript: (text: string) => void) => {
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) return;

      stopSpeaking();
      setErrorKind(null);
      setInterimTranscript('');
      finalCallbackRef.current = onFinalTranscript;

      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }

      const recognition = new Ctor();
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = true;

      let committedFinal = '';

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
        setInterimTranscript(interim.trim());
        if (finalChunk.trim()) {
          committedFinal = `${committedFinal} ${finalChunk}`.trim();
        }
      };

      recognition.onerror = (event) => {
        if (
          event.error === 'not-allowed' ||
          event.error === 'service-not-allowed'
        ) {
          setErrorKind('permission');
        } else if (event.error === 'no-speech') {
          setErrorKind('no-speech');
        } else if (event.error !== 'aborted') {
          setErrorKind('generic');
        }
        setListening(false);
        setInterimTranscript('');
      };

      recognition.onend = () => {
        setListening(false);
        setInterimTranscript('');
        if (committedFinal && finalCallbackRef.current) {
          finalCallbackRef.current(committedFinal);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
        setListening(true);
      } catch {
        setListening(false);
        setErrorKind('generic');
      }
    },
    [language, stopSpeaking],
  );

  const speakText = useCallback(
    (text: string) => {
      if (
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        !text.trim()
      ) {
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const targetPrefix = language === 'hi' ? 'hi' : 'en-IN';
      const fallbackPrefix = language === 'hi' ? 'hi' : 'en';

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix.toLowerCase())) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(fallbackPrefix));

      if (preferred) {
        utterance.voice = preferred;
        utterance.lang = preferred.lang;
      } else {
        utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      }

      utterance.rate = 0.98;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [language],
  );

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    supported,
    listening,
    speaking,
    interimTranscript,
    errorKind,
    clearError: () => setErrorKind(null),
    startListening,
    stopListening,
    speakText,
    stopSpeaking,
  };
}
