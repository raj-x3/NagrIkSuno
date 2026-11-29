import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  MapPin,
  Mic,
  Route,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useI18n } from '../../i18n';

gsap.registerPlugin(ScrollTrigger);

export interface ReportJourneyCard {
  id: string;
  img: string;
  objPos: string;
  tag: string;
  title: string;
  stepLabel: string;
  detail: string;
  status: string;
  category: string;
  location: string;
  submittedDate: string;
  voiceNote: string;
  targetSection: string;
}

interface EveryReportDeckSectionProps {
  cards: ReportJourneyCard[];
  onJumpToSection: (id: string) => void;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOutSine(t: number) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

/**
 * Maps linear scroll progress p in [0, 1] to continuous card index u in [0, 4],
 * with a gentle plateau around each integer step so each card settles cleanly
 * in the center of the fan before shifting.
 */
function progressToCardPosition(p: number, totalCards: number): number {
  const maxIdx = totalCards - 1;
  if (maxIdx <= 0) return 0;
  const scaled = clamp01(p) * maxIdx;
  const base = Math.floor(scaled);
  if (base >= maxIdx) return maxIdx;
  const local = scaled - base;
  const dwell = 0.1;
  const normalized = clamp01((local - dwell) / (1 - 2 * dwell));
  return base + easeInOutSine(normalized);
}

/**
 * Wraps (i - u) onto [-2.5, +2.5) for a continuous 5-slot horizontal fan:
 *  0   -> Center active card
 * ±1   -> Near-left / Near-right adjacent cards
 * ±2   -> Far-left / Far-right outer cards
 * ±2.5 -> Back seam behind the fan (seamless wrap with zero jump)
 */
function wrappedFanDelta(index: number, activePos: number, total: number): number {
  const raw = (((index - activePos) % total) + total) % total;
  return raw > total / 2 ? raw - total : raw;
}

export function EveryReportDeckSection({
  cards,
  onJumpToSection,
}: EveryReportDeckSectionProps) {
  const reducedMotion = useReducedMotion();
  const { dict } = useI18n();
  const d = dict.hero.deck;

  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const deckStageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressPctRef = useRef<HTMLSpanElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  const targetURef = useRef(0);
  const currentURef = useRef(0);
  const lastReportedIdxRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktopPinned, setIsDesktopPinned] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.innerWidth >= 900 && window.innerHeight >= 560
      : true,
  );

  useEffect(() => {
    const updateMode = () => {
      setIsDesktopPinned(
        window.innerWidth >= 900 && window.innerHeight >= 560 && !reducedMotion,
      );
    };
    updateMode();
    window.addEventListener('resize', updateMode);
    return () => window.removeEventListener('resize', updateMode);
  }, [reducedMotion]);

  // Apply 5-position horizontal 3D fan transforms for continuous position u in [0, 4]
  const applyFanTransforms = (u: number) => {
    const stage = deckStageRef.current;
    if (!stage) return;

    const stageW = stage.clientWidth || 660;
    const stageH = stage.clientHeight || 460;

    // Size the active center card relative to container width so all 5 fan slots fit without clipping
    const cardW = clamp(Math.min(stageW / 2.68, stageH * 0.72), 164, 288);
    const cardH = Math.round(cardW * 1.24);

    const nearOffset = cardW * 0.54;
    const farOffset = cardW * 0.94;

    cards.forEach((_, i) => {
      const el = cardRefs.current[i];
      if (!el) return;

      el.style.width = `${cardW}px`;
      el.style.height = `${cardH}px`;

      const d = wrappedFanDelta(i, u, cards.length);
      const absD = Math.abs(d);
      const sign = d === 0 ? 0 : d > 0 ? 1 : -1;

      let tx = 0;
      let ty = 0;
      let tz = 0;
      let scale = 1;
      let rotY = 0;
      let rotZ = 0;
      let opacity = 1;
      let zIndex = 50;

      if (absD <= 1) {
        // Center (0) <-> Near-Left / Near-Right (±1)
        const t = easeInOutSine(absD);
        tx = sign * nearOffset * t;
        ty = 4 * t;
        tz = -82 * t;
        scale = lerp(1, 0.85, t);
        rotY = -sign * 10 * t;
        rotZ = sign * 2.2 * t;
        opacity = lerp(1, 0.88, t);
        zIndex = Math.round(lerp(50, 30, t));
      } else if (absD <= 2) {
        // Near (±1) <-> Far-Left / Far-Right (±2)
        const t = easeInOutSine(absD - 1);
        tx = sign * lerp(nearOffset, farOffset, t);
        ty = lerp(4, 10, t);
        tz = lerp(-82, -165, t);
        scale = lerp(0.85, 0.72, t);
        rotY = -sign * lerp(10, 16, t);
        rotZ = sign * lerp(2.2, 3.8, t);
        opacity = lerp(0.88, 0.62, t);
        zIndex = Math.round(lerp(30, 15, t));
      } else {
        // Back seam wrap (±2 <-> ±2.5) passing behind the center card seamlessly
        const t = easeInOutSine((absD - 2) / 0.5);
        tx = sign * lerp(farOffset, 0, t);
        ty = lerp(10, 16, t);
        tz = lerp(-165, -245, t);
        scale = lerp(0.72, 0.6, t);
        rotY = -sign * lerp(16, 0, t);
        rotZ = sign * lerp(3.8, 0, t);
        opacity = lerp(0.62, 0.14, t);
        zIndex = Math.round(lerp(15, 2, t));
      }

      el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(zIndex);
    });

    const pct = clamp01(u / Math.max(1, cards.length - 1)) * 100;
    if (progressBarRef.current) {
      progressBarRef.current.style.width = `${pct.toFixed(2)}%`;
    }
    if (progressPctRef.current) {
      progressPctRef.current.textContent = `${Math.round(pct)}%`;
    }
    if (glowRef.current) {
      const shiftX = (u / Math.max(1, cards.length - 1) - 0.5) * 18;
      glowRef.current.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0)`;
    }
  };

  useGSAP(
    () => {
      if (!isDesktopPinned || !sectionRef.current) return;

      const section = sectionRef.current;
      currentURef.current = 0;
      targetURef.current = 0;
      applyFanTransforms(0);

      // 60fps ticker damping so wheel scrolling glides smoothly in both directions
      const tickFan = () => {
        const cur = currentURef.current;
        const tgt = targetURef.current;
        const diff = tgt - cur;

        if (Math.abs(diff) > 0.0004) {
          const next = Math.abs(diff) < 0.001 ? tgt : lerp(cur, tgt, 0.14);
          currentURef.current = next;
          applyFanTransforms(next);

          const nearest = clamp(Math.round(next), 0, cards.length - 1);
          if (nearest !== lastReportedIdxRef.current) {
            lastReportedIdxRef.current = nearest;
            setActiveIndex(nearest);
          }
        }
      };

      gsap.ticker.add(tickFan);

      const trigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          targetURef.current = progressToCardPosition(self.progress, cards.length);
        },
        onRefresh: (self) => {
          const u = progressToCardPosition(self.progress, cards.length);
          targetURef.current = u;
          currentURef.current = u;
          applyFanTransforms(u);
          const nearest = clamp(Math.round(u), 0, cards.length - 1);
          lastReportedIdxRef.current = nearest;
          setActiveIndex(nearest);
        },
      });

      let rafId = 0;
      const handleResize = () => {
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(() => {
          ScrollTrigger.refresh();
          applyFanTransforms(currentURef.current);
        });
      };

      const ro = new ResizeObserver(handleResize);
      if (deckStageRef.current) ro.observe(deckStageRef.current);
      if (stickyRef.current) ro.observe(stickyRef.current);
      window.addEventListener('resize', handleResize);

      return () => {
        gsap.ticker.remove(tickFan);
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', handleResize);
        ro.disconnect();
        trigger.kill();
      };
    },
    { scope: sectionRef, dependencies: [isDesktopPinned, cards.length] },
  );

  // Compact / Mobile / 200%-Zoom / Reduced-Motion transform sync
  useEffect(() => {
    if (isDesktopPinned) return;
    currentURef.current = activeIndex;
    targetURef.current = activeIndex;
    applyFanTransforms(activeIndex);
  }, [activeIndex, isDesktopPinned]);

  const scrollToCardIndex = (idx: number) => {
    const targetIdx = clamp(idx, 0, cards.length - 1);
    if (!isDesktopPinned || !sectionRef.current) {
      setActiveIndex(targetIdx);
      return;
    }
    const section = sectionRef.current;
    const totalScrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const targetProgress = targetIdx / Math.max(1, cards.length - 1);
    const targetTop = section.offsetTop + targetProgress * totalScrollable;
    window.scrollTo({
      top: targetTop,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const activeCard = cards[activeIndex] ?? cards[0];
  const formattedNumber = String(activeIndex + 1).padStart(2, '0');
  const totalFormatted = String(cards.length).padStart(2, '0');
  const staticPct = Math.round((activeIndex / Math.max(1, cards.length - 1)) * 100);

  return (
    <section
      id="every-report"
      ref={sectionRef}
      aria-label={d.sectionAria}
      className={`relative scroll-mt-16 border-t border-[var(--line)] bg-[var(--paper)] ${
        isDesktopPinned ? 'h-[440vh]' : 'py-14 sm:py-20'
      }`}
    >
      <div
        ref={stickyRef}
        className={
          isDesktopPinned
            ? 'sticky top-0 flex min-h-[100svh] w-full flex-col justify-center overflow-x-clip px-6 pt-[74px] pb-6 lg:px-10'
            : 'mx-auto w-full max-w-[1200px] px-5 sm:px-8'
        }
      >
        {/* Subtle ambient mint glow behind the fan */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 62% 54% at 32% 54%, rgba(191,231,217,0.34) 0%, rgba(220,239,241,0.18) 46%, rgba(242,248,246,0) 78%)',
          }}
        />

        <div className="relative z-10 mx-auto flex w-full max-w-[1300px] flex-col">
          {/* Section Header */}
          <div className="flex flex-wrap items-end justify-between gap-3 pb-4 lg:pb-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[var(--teal-dark)]">
                <Route className="h-3.5 w-3.5" />
                <span>{d.eyebrow}</span>
              </div>
              <h2 className="font-display mt-1 text-[clamp(1.65rem,3vw,2.75rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[var(--ink)]">
                {d.headingMain}{' '}
                <span className="text-[var(--muted)]">{d.headingMuted}</span>
              </h2>
            </div>

            {/* Journey Stepper Pill */}
            <div className="flex items-center gap-2.5 rounded-full border border-[var(--line)] bg-white/95 px-3.5 py-1.5 shadow-2xs">
              <span className="font-mono-tabular text-xs font-semibold text-[var(--ink)]">
                {formattedNumber}/{totalFormatted}
              </span>
              <div className="flex items-center gap-1.5" role="tablist" aria-label={d.reportStepsAria}>
                {cards.map((card, i) => {
                  const isCurrent = i === activeIndex;
                  const isPast = i < activeIndex;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`${d.jumpToReportPrefix} ${i + 1}: ${card.title}`}
                      onClick={() => scrollToCardIndex(i)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        isCurrent
                          ? 'w-6 bg-[var(--teal-dark)]'
                          : isPast
                            ? 'w-2.5 bg-[var(--teal)]'
                            : 'w-2 bg-[var(--line)] hover:bg-[var(--muted)]'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Two-Column Composition: Left 5-Position 3D Fan + Right Editorial Info Panel */}
          <div className="relative grid grid-cols-1 items-center gap-6 min-[900px]:grid-cols-12 min-[900px]:gap-6 lg:gap-10">
            {/* LEFT SIDE (~58% width on desktop): Horizontally Distributed 3D Fan Carousel */}
            <div className="relative min-[900px]:col-span-7">
              <div
                ref={deckStageRef}
                style={{
                  perspective: '1400px',
                  transformStyle: 'preserve-3d',
                }}
                className="relative mx-auto flex h-[clamp(300px,54vh,460px)] w-full items-center justify-center"
              >
                {/* Restrained background glow behind the central active card */}
                <div
                  ref={glowRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute h-[74%] w-[46%] rounded-full opacity-80 blur-3xl"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(117,185,168,0.34) 0%, rgba(191,231,217,0.2) 55%, rgba(242,248,246,0) 78%)',
                  }}
                />

                {cards.map((card, i) => {
                  const isActive = i === activeIndex;
                  return (
                    <button
                      key={card.id}
                      ref={(el) => {
                        cardRefs.current[i] = el;
                      }}
                      type="button"
                      onClick={() => scrollToCardIndex(i)}
                      aria-label={`${card.tag}: ${card.title}`}
                      aria-current={isActive ? 'step' : undefined}
                      style={{
                        transformStyle: 'preserve-3d',
                        backfaceVisibility: 'hidden',
                      }}
                      className={`group absolute flex flex-col overflow-hidden rounded-[24px] bg-white p-2 text-left transition-[box-shadow,border-color] duration-300 will-change-transform focus-visible:outline-2 focus-visible:outline-[var(--ink)] sm:p-2.5 ${
                        isActive
                          ? 'border-[1.5px] border-[var(--mint)] shadow-[0_32px_72px_rgba(17,19,21,0.18),0_10px_28px_rgba(59,126,109,0.14)] ring-1 ring-[var(--mint)]/70'
                          : 'border border-[var(--line)] shadow-[0_18px_40px_rgba(17,19,21,0.11)]'
                      }`}
                    >
                      {/* Card Image */}
                      <div className="relative flex-1 overflow-hidden rounded-[17px] bg-[var(--paper)]">
                        <img
                          src={card.img}
                          alt={`${card.tag}: ${card.title}`}
                          referrerPolicy="no-referrer"
                          style={{ objectPosition: card.objPos }}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />

                        {/* Top-left report index pill */}
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full border border-white/70 bg-white/95 px-2 py-0.5 shadow-xs backdrop-blur-xs">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isActive ? 'bg-[var(--teal-dark)]' : 'bg-[var(--muted)]'
                            }`}
                          />
                          <span className="font-mono-tabular text-[10px] font-semibold text-[var(--ink)]">
                            {String(i + 1).padStart(2, '0')} / {totalFormatted}
                          </span>
                        </div>

                        {/* Step label pill bottom-left */}
                        <div className="absolute bottom-2.5 left-2.5 rounded-lg bg-[var(--ink)]/84 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white backdrop-blur-xs">
                          {card.stepLabel}
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="px-1.5 pt-2.5 pb-0.5">
                        <span className="block truncate text-[10.5px] font-semibold tracking-wide text-[var(--teal-dark)]">
                          {card.tag}
                        </span>
                        <span className="font-display mt-0.5 block truncate text-[14px] font-semibold text-[var(--ink)] sm:text-[15.5px]">
                          {card.title}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Compact / Mobile Prev-Next Controls */}
              {!isDesktopPinned && (
                <div className="mt-4 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToCardIndex(activeIndex - 1)}
                    disabled={activeIndex === 0}
                    aria-label={d.previousAria}
                    className="btn-press inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-4 text-xs font-semibold text-[var(--ink)] shadow-2xs disabled:opacity-40"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{d.previous}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToCardIndex(activeIndex + 1)}
                    disabled={activeIndex === cards.length - 1}
                    aria-label={d.nextAria}
                    className="btn-press inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--ink)] px-4 text-xs font-semibold text-white shadow-2xs disabled:opacity-40"
                  >
                    <span>{d.next}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--mint)]" />
                  </button>
                </div>
              )}
            </div>

            {/* RIGHT SIDE (~42% width on desktop): Synchronized Editorial Information Panel */}
            <div className="relative min-[900px]:col-span-5">
              <div className="rounded-[24px] border border-[var(--line)] bg-white/96 p-5 shadow-[0_24px_56px_rgba(17,19,21,0.06)] backdrop-blur-sm sm:p-6">
                {/* Top Row: Report Number + Category + Status Indicator */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-tabular inline-flex items-center rounded-lg bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink)]">
                      {formattedNumber} / {totalFormatted}
                    </span>
                    <span className="text-[11px] font-semibold tracking-[0.1em] text-[var(--teal-dark)] uppercase">
                      {activeCard.category}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--mint)] bg-[var(--mint-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--teal-dark)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--teal-dark)]" />
                    {activeCard.status}
                  </span>
                </div>

                {/* Animated Content Body keyed on activeCard.id */}
                <div key={activeCard.id} className="mt-5 transition-opacity duration-300">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--teal)]" />
                    <span>{d.stagePrefix} {formattedNumber} · {activeCard.stepLabel}</span>
                  </span>

                  <h3 className="font-display mt-1.5 text-[clamp(1.4rem,2.2vw,1.95rem)] leading-[1.14] font-semibold tracking-[-0.025em] text-[var(--ink)]">
                    {activeCard.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink2)] sm:text-[15px]">
                    {activeCard.detail}
                  </p>

                  {/* Structured Metadata Grid */}
                  <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
                      <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">
                        <MapPin className="h-3 w-3 text-[var(--teal-dark)]" />
                        {d.locationLabel}
                      </span>
                      <span className="mt-1 block text-xs font-semibold text-[var(--ink)] sm:text-[13px]">
                        {activeCard.location}
                      </span>
                    </div>

                    <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
                      <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">
                        <Calendar className="h-3 w-3 text-[var(--teal-dark)]" />
                        {d.reportingDetailLabel}
                      </span>
                      <span className="mt-1 block text-xs font-semibold text-[var(--ink)] sm:text-[13px]">
                        {activeCard.submittedDate}
                      </span>
                    </div>
                  </div>

                  {/* Spoken / Citizen Note */}
                  <div className="mt-3 rounded-xl border border-[var(--mint)] bg-[var(--mint-soft)]/50 p-3.5">
                    <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.1em] text-[var(--teal-dark)] uppercase">
                      <Mic className="h-3 w-3" />
                      {d.citizenContextLabel}
                    </span>
                    <p className="mt-1 text-xs leading-relaxed font-medium text-[var(--ink)] sm:text-[13px]">
                      {activeCard.voiceNote}
                    </p>
                  </div>
                </div>

                {/* Progress Line & Journey Footer */}
                <div className="mt-6 border-t border-[var(--line)] pt-4">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[var(--ink2)]">
                    <span>{d.journeyProgressLabel}</span>
                    <span
                      ref={progressPctRef}
                      className="font-mono-tabular font-semibold text-[var(--teal-dark)]"
                    >
                      {staticPct}%
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--line)]">
                    <div
                      ref={progressBarRef}
                      style={{
                        width: `${staticPct}%`,
                      }}
                      className="h-full rounded-full bg-[var(--teal-dark)]"
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onJumpToSection(activeCard.targetSection)}
                      className="btn-press inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--teal-dark)] hover:text-[var(--ink)]"
                    >
                      <span>{d.inspectStepBtn}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                    {activeIndex === cards.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => onJumpToSection('discover')}
                        className="btn-press inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#23272B]"
                      >
                        <span>{d.continueStoryBtn}</span>
                        <ArrowDown className="h-3.5 w-3.5 text-[var(--mint)]" />
                      </button>
                    ) : (
                      <span className="text-[11px] text-[var(--muted)]">
                        {isDesktopPinned ? d.scrollHint : d.tapHint}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
