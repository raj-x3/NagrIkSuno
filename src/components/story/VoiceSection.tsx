import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mic, RotateCcw, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { MULTILINGUAL_CONVERSATIONS, VoiceLang } from '../../lib/assets';

gsap.registerPlugin(ScrollTrigger);

interface VoiceSectionProps {
  voiceLang: VoiceLang;
  onChangeVoiceLang: (lang: VoiceLang) => void;
}

const WAVE_HEIGHTS = [16, 28, 42, 22, 48, 34, 52, 26, 44, 30, 38, 20, 46, 32, 24, 18];

export function VoiceSection({ voiceLang, onChangeVoiceLang }: VoiceSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const consoleRef = useRef<HTMLDivElement | null>(null);
  const copyColRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [visibleTurns, setVisibleTurns] = useState(4);
  const [voiceState, setVoiceState] = useState<'Listening' | 'Processing' | 'Speaking'>(
    'Listening',
  );
  const [replaySeed, setReplaySeed] = useState(0);

  const turns = MULTILINGUAL_CONVERSATIONS[voiceLang].turns;

  useEffect(() => {
    if (reducedMotion) {
      setVisibleTurns(turns.length);
      setVoiceState('Listening');
      return;
    }

    setVisibleTurns(1);
    setVoiceState('Speaking');

    const timers: number[] = [];
    timers.push(
      window.setTimeout(() => {
        setVisibleTurns(2);
        setVoiceState('Listening');
      }, 450),
    );
    timers.push(
      window.setTimeout(() => {
        setVisibleTurns(3);
        setVoiceState('Processing');
      }, 950),
    );
    timers.push(
      window.setTimeout(() => {
        setVisibleTurns(4);
        setVoiceState('Listening');
      }, 1450),
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [voiceLang, replaySeed, reducedMotion, turns.length]);

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;

      const waveBars = gsap.utils.toArray<HTMLElement>('.voice-wave-bar');
      const waveTweens = waveBars.map((bar, i) =>
        gsap.to(bar, {
          scaleY: 0.35 + ((i * 19) % 7) * 0.16,
          duration: 0.3 + (i % 4) * 0.08,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: i * 0.04,
        }),
      );

      const ringTween = gsap.to('.voice-mic-halo', {
        scale: 1.28,
        opacity: 0.16,
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // Scroll-scrubbed center clip-path zoom-out entry -> gentle exit zoom-in
      const entryTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 88%',
          end: 'top 15%',
          scrub: 0.55,
        },
      });

      if (consoleRef.current) {
        entryTl.fromTo(
          consoleRef.current,
          { clipPath: 'inset(8% 8% 8% 8% round 32px)', scale: 0.9 },
          { clipPath: 'inset(0% 0% 0% 0% round 24px)', scale: 1, ease: 'none' },
          0,
        );
      }
      if (copyColRef.current) {
        entryTl.fromTo(
          copyColRef.current,
          { y: 32, opacity: 0.3, filter: 'blur(4px)' },
          { y: 0, opacity: 1, filter: 'blur(0px)', ease: 'none' },
          0,
        );
      }

      const mm = gsap.matchMedia();
      mm.add('(min-width: 900px) and (min-height: 560px)', () => {
        const pinTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.55,
          },
        });

        // Subtle zoom-in focus as conversation completes and hands off to Organise
        if (consoleRef.current) {
          pinTl.to(
            consoleRef.current,
            { scale: 1.03, y: -10, ease: 'none' },
            0.55,
          );
        }

        return () => {
          pinTl.scrollTrigger?.kill();
          pinTl.kill();
        };
      });

      return () => {
        mm.revert();
        entryTl.scrollTrigger?.kill();
        entryTl.kill();
        waveTweens.forEach((t) => t.kill());
        ringTween.kill();
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      id="voice"
      ref={sectionRef}
      className="scroll-mt-24 border-t border-[var(--line)] bg-[var(--white)] lg:min-h-[160vh]"
      aria-label="Section 04: Describe the problem by voice"
    >
      <div className="mx-auto flex max-w-[1240px] flex-col justify-center overflow-x-clip px-5 py-16 sm:px-8 lg:sticky lg:top-0 lg:min-h-[100svh] lg:px-12 lg:py-22">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Editorial Copy + Language Controls */}
          <div ref={copyColRef} className="will-change-transform lg:col-span-5">
            <span className="font-mono-tabular text-xs font-semibold tracking-wider text-[var(--teal-dark)]">
              04 · TELL US WHAT HAPPENED
            </span>

            <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.15rem)] leading-[1.06] font-semibold tracking-[-0.032em] text-[var(--ink)] [text-wrap:balance]">
              No forms. No complicated steps.{' '}
              <span className="text-[var(--muted)]">Just tell us.</span>
            </h2>

            <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink2)] sm:text-base">
              Speak naturally in the language you use every day. NagrikSuno
              listens for what went wrong, asks one simple follow-up if a landmark
              is missing, and prepares the rest.
            </p>

            {/* Language Switcher */}
            <div className="mt-6">
              <span className="block text-[11px] font-semibold tracking-wider text-[var(--muted)]">
                CHOOSE PREVIEW LANGUAGE
              </span>
              <div
                role="tablist"
                aria-label="Conversation language"
                className="mt-2 inline-flex rounded-xl border border-[var(--line)] bg-[var(--paper)] p-1"
              >
                {(Object.keys(MULTILINGUAL_CONVERSATIONS) as VoiceLang[]).map((lang) => {
                  const active = voiceLang === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onChangeVoiceLang(lang)}
                      className={`btn-press rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[var(--ink)] text-white shadow-2xs'
                          : 'text-[var(--ink2)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {MULTILINGUAL_CONVERSATIONS[lang].label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setReplaySeed((s) => s + 1)}
                className="btn-press inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--line)] bg-white px-4 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]/30"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[var(--teal-dark)]" />
                <span>Replay conversation</span>
              </button>
            </div>
          </div>

          {/* Right: Sculpted Mic, Waveform & Sequential Voice Conversation */}
          <div className="lg:col-span-7">
            <div
              ref={consoleRef}
              className="rounded-3xl border border-[var(--line)] bg-[var(--bg)] p-5 shadow-[0_20px_54px_rgba(17,19,21,0.06)] will-change-transform sm:p-7"
            >
              {/* Top Voice Console Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
                <div className="flex items-center gap-4">
                  <div className="relative flex h-14 w-14 items-center justify-center">
                    <span
                      aria-hidden="true"
                      className="voice-mic-halo absolute inset-0 rounded-full bg-[var(--mint)] opacity-45"
                    />
                    <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[var(--ink)] text-white shadow-sm">
                      <Mic className="h-5 w-5 text-[var(--mint)]" />
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--ink)]">
                        NagrikSuno Voice Assistant
                      </span>
                      <span className="rounded-md bg-[var(--mint-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--teal-dark)]">
                        {voiceState}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--ink2)]">
                      Simulated multilingual voice preview · {MULTILINGUAL_CONVERSATIONS[voiceLang].label}
                    </p>
                  </div>
                </div>

                {/* Pastel Teal Waveform */}
                <div
                  aria-hidden="true"
                  className="flex h-11 items-center gap-1 rounded-xl border border-[var(--line)] bg-white px-3"
                >
                  {WAVE_HEIGHTS.map((h, i) => (
                    <span
                      key={i}
                      style={{ height: `${Math.round(h * 0.6)}px` }}
                      className="voice-wave-bar w-1 rounded-full bg-[var(--teal)] will-change-transform"
                    />
                  ))}
                </div>
              </div>

              {/* Sequential 4-Turn Conversation */}
              <div className="mt-5 space-y-3">
                {turns.map((turn, idx) => {
                  const isAssistant = turn.speaker === 'assistant';
                  const shown = idx < visibleTurns;
                  return (
                    <div
                      key={turn.id}
                      className={`flex flex-col transition-all duration-400 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                        isAssistant ? 'items-start' : 'items-end'
                      } ${
                        shown
                          ? 'translate-y-0 opacity-100'
                          : 'pointer-events-none translate-y-2 opacity-20'
                      }`}
                    >
                      <div
                        className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[82%] ${
                          isAssistant
                            ? 'border border-[var(--line)] bg-white text-[var(--ink)]'
                            : 'border border-[var(--mint)] bg-[var(--mint-soft)] text-[var(--ink)]'
                        }`}
                      >
                        <div className="mb-1 flex items-center gap-1.5 text-[10.5px] font-semibold tracking-wider text-[var(--teal-dark)]">
                          {isAssistant ? (
                            <>
                              <Volume2 className="h-3 w-3" />
                              <span>NAGRIKSUNO</span>
                            </>
                          ) : (
                            <span>CITIZEN</span>
                          )}
                        </div>
                        <p className="font-medium">{turn.text}</p>
                        {turn.highlightToken && (
                          <span className="mt-2 inline-block rounded-md bg-white/85 px-2 py-0.5 text-[11px] font-semibold text-[var(--teal-dark)]">
                            Detected: {turn.highlightToken}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
