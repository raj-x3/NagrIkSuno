import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getLanguageConfig, type EnabledLanguageCode } from '../../shared/languages';
import {
  getSpeechRecognitionAdapter,
  getTextToSpeechAdapter,
  type SpeechErrorKind,
} from '../lib/speechAdapters';

export type { SpeechErrorKind };

const BAR_COUNT = 12;
const ZERO_BARS = Array.from({ length: BAR_COUNT }, () => 0.14);

export function useSpeechAssistant(
  speechInputLanguage: EnabledLanguageCode,
  assistantLanguage: EnabledLanguageCode = speechInputLanguage,
) {
  const sttAdapter = useMemo(
    () => getSpeechRecognitionAdapter(speechInputLanguage),
    [speechInputLanguage],
  );
  const ttsAdapter = useMemo(
    () => getTextToSpeechAdapter(assistantLanguage),
    [assistantLanguage],
  );
  const sttLocale = getLanguageConfig(speechInputLanguage).bcp47;
  const ttsLocale = getLanguageConfig(assistantLanguage).bcp47;

  const [supported, setSupported] = useState<boolean>(() =>
    sttAdapter.isAvailable(sttLocale),
  );
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [audioLevels, setAudioLevels] = useState<number[]>(ZERO_BARS);
  const [errorKind, setErrorKind] = useState<SpeechErrorKind>(null);
  const [ttsUnavailable, setTtsUnavailable] = useState(false);

  const finalCallbackRef = useRef<((text: string) => void) | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);

  const stopAudioMonitor = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setAudioLevels(ZERO_BARS);
  }, []);

  const startAudioMonitor = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);

      const bins = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(bins);
        const next: number[] = [];
        for (let i = 0; i < BAR_COUNT; i++) {
          const val = bins[i + 1] ?? 0;
          next.push(Math.max(0.14, Math.min(1, val / 190)));
        }
        setAudioLevels(next);
        rafRef.current = window.requestAnimationFrame(tick);
      };
      rafRef.current = window.requestAnimationFrame(tick);
    } catch {
      // If getUserMedia is unavailable or blocked, keep SpeechRecognition active without failing
    }
  }, []);

  useEffect(() => {
    setSupported(sttAdapter.isAvailable(sttLocale));
  }, [sttAdapter, sttLocale]);

  const stopListening = useCallback(() => {
    sttAdapter.stop();
    stopAudioMonitor();
    setListening(false);
  }, [sttAdapter, stopAudioMonitor]);

  const stopSpeaking = useCallback(() => {
    ttsAdapter.cancel();
    setSpeaking(false);
  }, [ttsAdapter]);

  const startListening = useCallback(
    (onFinalTranscript: (text: string) => void) => {
      stopSpeaking();
      setErrorKind(null);
      setInterimTranscript('');
      finalCallbackRef.current = onFinalTranscript;

      sttAdapter.start(sttLocale, {
        onInterim: setInterimTranscript,
        onFinal: (text) => {
          stopAudioMonitor();
          finalCallbackRef.current?.(text);
        },
        onListeningChange: (next) => {
          setListening(next);
          if (!next) {
            stopAudioMonitor();
          }
        },
        onError: (kind) => {
          stopAudioMonitor();
          setErrorKind(kind);
        },
      });

      void startAudioMonitor();
    },
    [
      startAudioMonitor,
      stopAudioMonitor,
      stopSpeaking,
      sttAdapter,
      sttLocale,
    ],
  );

  const speakText = useCallback(
    (text: string) => {
      setTtsUnavailable(false);
      ttsAdapter.speak(text, ttsLocale, {
        onStart: () => setSpeaking(true),
        onEnd: () => setSpeaking(false),
        onUnavailable: () => {
          setSpeaking(false);
          setTtsUnavailable(true);
        },
      });
    },
    [ttsAdapter, ttsLocale],
  );

  useEffect(() => {
    setTtsUnavailable(false);
  }, [ttsLocale]);

  useEffect(() => {
    return () => {
      sttAdapter.abort();
      ttsAdapter.cancel();
      stopAudioMonitor();
    };
  }, [stopAudioMonitor, sttAdapter, ttsAdapter]);

  return {
    supported,
    listening,
    speaking,
    interimTranscript,
    audioLevels,
    errorKind,
    ttsUnavailable,
    clearError: () => setErrorKind(null),
    startListening,
    stopListening,
    speakText,
    stopSpeaking,
  };
}
