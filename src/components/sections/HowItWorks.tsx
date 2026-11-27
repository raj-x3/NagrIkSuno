import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, FileText, MapPin, Mic, ScanLine } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ASSETS, HOW_IT_WORKS_STAGES } from '../../lib/assets';

gsap.registerPlugin(ScrollTrigger);

function StageExplainerGraphic({ activeIndex }: { activeIndex: number }) {
  return (
    <div className="relative flex h-[360px] w-full flex-col justify-between overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--bg)] p-5 shadow-[0_18px_44px_rgba(41,54,51,0.06)] sm:h-[420px] sm:p-7">
      {/* Stage Top Status Strip */}
      <div className="relative z-10 flex items-center justify-between border-b border-[var(--line)] pb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono-tabular flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--mint-soft)] text-xs font-semibold text-[var(--teal-dark)]">
            0{activeIndex + 1}
          </span>
          <span className="text-xs font-semibold text-[var(--ink)] sm:text-sm">
            {HOW_IT_WORKS_STAGES[activeIndex].title}
          </span>
        </div>
        <span className="text-[11px] font-medium text-[var(--muted)]">
          Stage {activeIndex + 1} of 5
        </span>
      </div>

      {/* Central Descending / Morphing Motion-Graphic Canvas */}
      <div className="relative my-3 flex flex-1 items-center justify-center overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--white)] p-4">
        {/* Stage 0: Street + Acoustic Voice Waves */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center p-5 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            activeIndex === 0
              ? 'translate-y-0 scale-100 opacity-100'
              : activeIndex > 0
                ? '-translate-y-8 scale-95 opacity-0 pointer-events-none'
                : 'translate-y-8 scale-95 opacity-0 pointer-events-none'
          }`}
        >
          <div className="relative flex items-center justify-center">
            <span className="absolute h-28 w-28 rounded-full border border-[var(--mint)] opacity-60 animate-ping" style={{ animationDuration: '2.6s' }} />
            <span className="absolute h-22 w-22 rounded-full bg-[var(--mint-soft)]" />
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[var(--teal)] text-[#172824] shadow-sm">
              <Mic className="h-6 w-6" />
            </span>
          </div>

          <div className="mt-6 w-full max-w-sm rounded-2xl border border-[var(--mint)] bg-[var(--mint-soft)]/55 px-4 py-3 text-center">
            <p className="text-xs font-semibold text-[var(--teal-dark)]">
              Citizen speaking naturally
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--ink)]">
              &ldquo;Sector 14 mein park ke paas bada gaddha hai, paanch din se.&rdquo;
            </p>
          </div>
        </div>

        {/* Stage 1: Camera Frame Descends & Extracts Structure */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center gap-4 p-5 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            activeIndex === 1
              ? 'translate-y-0 scale-100 opacity-100'
              : activeIndex > 1
                ? '-translate-y-8 scale-95 opacity-0 pointer-events-none'
                : 'translate-y-8 scale-95 opacity-0 pointer-events-none'
          }`}
        >
          <div className="relative w-full max-w-[270px] overflow-hidden rounded-2xl border-2 border-[var(--teal)] bg-[var(--paper)] p-1.5 shadow-md">
            <img
              src={ASSETS.potholeCloseup}
              alt="Camera locking focus on pothole"
              referrerPolicy="no-referrer"
              className="aspect-[16/10] w-full rounded-xl object-cover"
            />
            <div className="pointer-events-none absolute inset-3 flex items-center justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/90 bg-white/15 backdrop-blur-[1px]">
                <ScanLine className="h-5 w-5 text-white" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-xl border border-[var(--mint)] bg-[var(--mint-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)]">
              Category: Road damage / Pothole
            </span>
            <span className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--ink2)]">
              Duration: 5 days
            </span>
          </div>
        </div>

        {/* Stage 2: Map Pin Drops & Clarifies Landmark */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center gap-4 p-5 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            activeIndex === 2
              ? 'translate-y-0 scale-100 opacity-100'
              : activeIndex > 2
                ? '-translate-y-8 scale-95 opacity-0 pointer-events-none'
                : 'translate-y-8 scale-95 opacity-0 pointer-events-none'
          }`}
        >
          <div className="relative flex h-32 w-full max-w-sm items-center justify-center overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--paper)]">
            {/* Stylized Neighbourhood Street Grid */}
            <svg viewBox="0 0 320 120" fill="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <path d="M0 60H320M160 0V120M75 0L110 120M235 0L215 120" stroke="#DCE7E2" strokeWidth="6" />
              <rect x="28" y="18" width="40" height="26" rx="6" fill="#E5F2ED" />
              <rect x="242" y="72" width="52" height="28" rx="6" fill="#DCEFF1" />
            </svg>
            <div className="relative z-10 flex flex-col items-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--teal)] text-[#172824] shadow-md">
                <MapPin className="h-5 w-5" />
              </span>
              <span className="mt-1.5 rounded-lg border border-[var(--line)] bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink)] shadow-2xs">
                Sector 14 · Community school
              </span>
            </div>
          </div>

          <div className="w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-2.5 text-center text-xs text-[var(--ink2)]">
            One follow-up question confirms the nearest landmark automatically.
          </div>
        </div>

        {/* Stage 3: Everything Assembles Into Structured Report */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center p-5 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            activeIndex === 3
              ? 'translate-y-0 scale-100 opacity-100'
              : activeIndex > 3
                ? '-translate-y-8 scale-95 opacity-0 pointer-events-none'
                : 'translate-y-8 scale-95 opacity-0 pointer-events-none'
          }`}
        >
          <div className="w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-2.5">
              <span className="flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
                <FileText className="h-4 w-4 text-[var(--teal-dark)]" />
                Draft Complaint Ready
              </span>
              <span className="text-[11px] font-medium text-[var(--teal-dark)]">
                Editable
              </span>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <img
                src={ASSETS.potholeCloseup}
                alt="Attached evidence preview"
                referrerPolicy="no-referrer"
                className="h-12 w-16 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1 text-left">
                <p className="truncate text-xs font-semibold text-[var(--ink)]">
                  Road damage / Pothole
                </p>
                <p className="truncate text-[11px] text-[var(--ink2)]">
                  Sector 14 · Near Community school
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-end gap-2">
              <span className="rounded-full border border-[var(--line)] bg-white px-3 py-1 text-[11px] font-medium text-[var(--ink2)]">
                Edit details
              </span>
              <span className="rounded-lg bg-[var(--ink)] px-3.5 py-1 text-[11px] font-semibold text-white">
                Confirm
              </span>
            </div>
          </div>
        </div>

        {/* Stage 4: Saved Summary & Checkmark Seal */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center p-5 text-center transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            activeIndex === 4
              ? 'translate-y-0 scale-100 opacity-100'
              : 'translate-y-8 scale-95 opacity-0 pointer-events-none'
          }`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--mint-soft)] text-[var(--teal-dark)] ring-4 ring-[var(--mint)]/35">
            <Check className="h-7 w-7" strokeWidth={2.5} />
          </div>
          <p className="font-display mt-3.5 text-lg font-semibold text-[var(--ink)]">
            Saved to your NagrikSuno history
          </p>
          <span className="font-mono-tabular mt-2 rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-1 text-xs font-semibold text-[var(--ink)]">
            NS-DEMO-0142
          </span>
          <p className="mt-2 max-w-xs text-[11px] text-[var(--muted)]">
            Illustrative demo reference — ready for citizen tracking.
          </p>
        </div>
      </div>

      {/* Stage Footer Caption */}
      <div className="relative z-10 flex items-center justify-between text-xs text-[var(--ink2)]">
        <span>{HOW_IT_WORKS_STAGES[activeIndex].description}</span>
      </div>
    </div>
  );
}

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const jumpToStage = useCallback(
    (idx: number) => {
      setActiveIndex(idx);
      if (reducedMotion || window.innerWidth < 768) return;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const top = window.scrollY + rect.top;
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const targetP = idx / Math.max(1, HOW_IT_WORKS_STAGES.length - 1);
      window.scrollTo({
        top: top + scrollable * targetP,
        behavior: 'smooth',
      });
    },
    [reducedMotion],
  );

  useGSAP(
    () => {
      if (reducedMotion) return;
      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        const el = sectionRef.current;
        if (!el) return;

        const st = ScrollTrigger.create({
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (self) => {
            const idx = Math.min(
              HOW_IT_WORKS_STAGES.length - 1,
              Math.max(0, Math.round(self.progress * (HOW_IT_WORKS_STAGES.length - 1))),
            );
            setActiveIndex(idx);
          },
        });

        return () => st.kill();
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="scroll-mt-24 px-5 pt-24 pb-16 sm:px-8 md:h-[290vh] md:py-0 lg:px-12"
    >
      <div className="mx-auto max-w-[1240px] md:sticky md:top-0 md:flex md:min-h-[100svh] md:flex-col md:justify-start md:pt-24 md:pb-8 lg:justify-center">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-[var(--teal-dark)]">
            HOW NAGRIKSUNO WORKS
          </p>
          <h2 className="font-display mt-2.5 text-[clamp(1.85rem,3.4vw,2.9rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[var(--ink)] [text-wrap:balance]">
            From everyday problems to organised complaints.
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink2)] sm:text-base">
            Scroll through the five stages—or select any step—to watch a raw
            street observation transform into an organised report.
          </p>
        </div>

        {/* Two-Zone Motion-Graphic Layout: Curved/Cascading Card Stack + Evolving Visual Stage */}
        <div className="mt-7 grid grid-cols-1 items-center gap-6 md:grid-cols-12 lg:gap-10">
          {/* Left: Interactive Cascading Card Deck */}
          <div className="flex flex-col gap-2.5 md:col-span-5">
            {HOW_IT_WORKS_STAGES.map((stage, idx) => {
              const isActive = idx === activeIndex;
              const offset = idx - activeIndex;
              const desktopShift = Math.min(18, Math.abs(offset) * 7);

              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => jumpToStage(idx)}
                  style={{
                    transform: `translateX(${isActive ? 10 : desktopShift}px) scale(${isActive ? 1.02 : 0.985})`,
                  }}
                  className={`btn-press flex w-full items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-left transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    isActive
                      ? 'border-[var(--teal)] bg-[var(--mint-soft)]/70 shadow-[0_10px_28px_rgba(117,185,168,0.16)]'
                      : 'border-[var(--line)] bg-[var(--bg)] opacity-80 hover:border-[var(--mint)] hover:opacity-100'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`font-mono-tabular text-xs font-semibold ${
                          isActive ? 'text-[var(--teal-dark)]' : 'text-[var(--muted)]'
                        }`}
                      >
                        {stage.step}
                      </span>
                      <span className="font-display text-base font-semibold tracking-tight text-[var(--ink)] sm:text-lg">
                        {stage.title}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[var(--ink2)]">
                      {stage.sample}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 shrink-0 rounded-full transition-colors ${
                      isActive ? 'bg-[var(--teal-dark)]' : 'bg-[var(--line)]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Morphing Motion-Graphic Explainer Canvas */}
          <div className="md:col-span-7">
            <StageExplainerGraphic activeIndex={activeIndex} />
          </div>
        </div>
      </div>
    </section>
  );
}
