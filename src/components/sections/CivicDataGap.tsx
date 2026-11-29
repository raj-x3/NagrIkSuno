import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Info, RotateCcw } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useI18n } from '../../i18n';
import { CIVIC_GAP_METRICS } from '../../lib/assets';

gsap.registerPlugin(ScrollTrigger);

function formatMetricValue(
  val: number,
  metric: { target: number; decimals: number; prefix?: string; suffix: string },
): string {
  const prefix = metric.prefix ?? '';
  if (metric.decimals > 0) {
    return `${prefix}${val.toFixed(metric.decimals)}${metric.suffix}`;
  }
  const rounded = Math.round(val);
  const formatted = metric.target >= 1000 ? rounded.toLocaleString('en-IN') : String(rounded);
  return `${prefix}${formatted}${metric.suffix}`;
}

export function CivicDataGap() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const numberRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reducedMotion = useReducedMotion();
  const [hasAnimated, setHasAnimated] = useState(false);
  const { dict } = useI18n();
  const cg = dict.sections.civicGap;
  const localizedMetrics = CIVIC_GAP_METRICS.map((m, i) => ({
    ...m,
    ...cg.metrics[i],
  }));

  const runCounterAnimation = useCallback(() => {
    if (reducedMotion) return;

    localizedMetrics.forEach((metric, idx) => {
      const el = numberRefs.current[idx];
      const card = cardRefs.current[idx];
      if (!el) return;

      const state = { val: 0, phase: 0 };

      // Fast-accelerating / velocity-ticking counter that races upward then decelerates onto real value
      gsap.fromTo(
        state,
        { val: 0, phase: 0 },
        {
          val: metric.target,
          phase: 1,
          duration: 1.55 + idx * 0.14,
          delay: idx * 0.08,
          ease: 'power4.out',
          onUpdate: () => {
            if (!el) return;
            // During the rapid climb (phase < 0.72), inject high-speed digit jitter so numbers visibly spin faster
            if (state.phase < 0.72) {
              const jitterScale = (1 - state.phase / 0.72) * metric.target * 0.22;
              const rapidStep = Math.sin(state.phase * 75 + idx * 3) * jitterScale;
              const displayVal = Math.max(0, Math.min(metric.target * 1.15, state.val + rapidStep));
              el.textContent = formatMetricValue(displayVal, metric);
            } else {
              el.textContent = formatMetricValue(state.val, metric);
            }
          },
          onComplete: () => {
            if (el) {
              el.textContent = formatMetricValue(metric.target, metric);
            }
            if (card) {
              gsap.fromTo(
                card,
                { borderColor: 'rgba(117, 185, 168, 0.95)', scale: 1.012 },
                {
                  borderColor: 'var(--line)',
                  scale: 1,
                  duration: 0.45,
                  ease: 'power2.out',
                },
              );
            }
          },
        },
      );
    });

    gsap.fromTo(
      '.civic-metric-card',
      { y: 18, scale: 0.96 },
      {
        y: 0,
        scale: 1,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
      },
    );

    setHasAnimated(true);
  }, [reducedMotion, localizedMetrics]);

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;

      const depthTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 90%',
          end: 'top 25%',
          scrub: 0.55,
        },
      });
      depthTl.fromTo(
        '.civic-metric-card',
        { y: 36, scale: 0.92 },
        { y: 0, scale: 1, stagger: 0.06, ease: 'none' },
        0,
      );

      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          runCounterAnimation();
        },
      });

      return () => {
        depthTl.scrollTrigger?.kill();
        depthTl.kill();
        st.kill();
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion, runCounterAnimation] },
  );

  return (
    <section
      ref={sectionRef}
      aria-label={cg.aria}
      className="border-t border-[var(--line)] bg-[var(--paper)] px-5 py-20 sm:px-8 lg:px-12 lg:py-26"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[var(--teal-dark)]">
              {cg.eyebrow}
            </p>
            <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[var(--ink)] [text-wrap:balance]">
              {cg.heading}
            </h2>
            <p className="mt-3.5 text-base leading-relaxed text-[var(--ink2)]">
              {cg.subheading}
            </p>
          </div>

          {!reducedMotion && hasAnimated && (
            <button
              type="button"
              onClick={runCounterAnimation}
              className="btn-press inline-flex min-h-[40px] w-fit shrink-0 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--white)] px-4 text-xs font-semibold text-[var(--ink)] hover:border-[var(--teal)] hover:bg-[var(--mint-soft)]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[var(--teal-dark)]" />
              <span>{cg.replayCounter}</span>
            </button>
          )}
        </div>

        {/* 4 Multi-Metric Fast-Counting Cards */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {localizedMetrics.map((metric, idx) => (
            <div
              key={metric.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className="civic-metric-card flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--white)] p-6 shadow-[0_8px_28px_rgba(41,54,51,0.04)] transition-colors"
            >
              <div>
                <span
                  ref={(el) => {
                    numberRefs.current[idx] = el;
                  }}
                  className="font-display tabular-nums block text-[clamp(2.25rem,3.4vw,3rem)] leading-none font-semibold tracking-[-0.03em] text-[var(--ink)]"
                >
                  {formatMetricValue(metric.target, metric)}
                </span>

                <h3 className="mt-3 text-[15px] font-semibold leading-snug text-[var(--ink)]">
                  {metric.label}
                </h3>

                <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--ink2)]">
                  {metric.detail}
                </p>
              </div>

              <p className="mt-4 border-t border-[var(--line)] pt-3 text-[11px] font-medium text-[var(--teal-dark)]">
                {metric.sourceTag}
              </p>
            </div>
          ))}
        </div>

        {/* Source & Methodology Disclaimer */}
        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-[var(--line)] bg-[var(--white)]/80 px-4 py-3 text-xs leading-relaxed text-[var(--ink2)]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--teal-dark)]" />
          <p>
            <strong className="font-semibold text-[var(--ink)]">
              Data context &amp; methodology:
            </strong>{' '}
            Platform figures reflect public benchmarks from MoHUA Swachhata-Urban
            2.0 (~2.55 Cr logged complaints, ~94% resolution) and DARPG CPGRAMS
            disposal timelines (~15 days centrally), alongside governance research
            by Janaagraha (ASICS) and Praja Foundation on fragmented municipal
            escalations (30–48+ days). Because unfiled issues never enter portals,
            the ~68% unreported figure is an illustrative civic-friction estimate.
          </p>
        </div>
      </div>
    </section>
  );
}
