import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useI18n } from '../../i18n';

gsap.registerPlugin(ScrollTrigger);

interface FinalCTAProps {
  onOpenReportDemo: () => void;
}

export function FinalCTA({ onOpenReportDemo }: FinalCTAProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const { dict } = useI18n();

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current || !cardRef.current) return;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 95%',
          end: 'top 65%',
          scrub: 0.45,
        },
      });
      tl.fromTo(
        cardRef.current,
        { scale: 0.9, clipPath: 'inset(8% 6% 8% 6% round 32px)', y: 28 },
        { scale: 1, clipPath: 'inset(0% 0% 0% 0% round 24px)', y: 0, ease: 'none' },
      );
      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      ref={sectionRef}
      className="border-t border-[var(--line)] bg-[var(--paper)] px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div
        ref={cardRef}
        className="mx-auto max-w-[960px] rounded-3xl border border-[var(--line)] bg-[var(--white)] px-6 py-12 text-center shadow-[0_18px_48px_rgba(41,54,51,0.05)] will-change-transform sm:px-12 sm:py-16"
      >
        <p className="text-xs font-semibold tracking-[0.14em] text-[var(--teal-dark)]">
          {dict.landing.finalEyebrow}
        </p>

        <h2 className="font-display mx-auto mt-3 max-w-2xl text-[clamp(2rem,4vw,3.3rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[var(--ink)] [text-wrap:balance]">
          {dict.landing.finalHeadlineMain}{' '}
          <span className="text-[var(--muted)]">
            {dict.landing.finalHeadlineMuted}
          </span>
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-[var(--ink2)]">
          {dict.landing.finalSubheadline}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={onOpenReportDemo}
            className="btn-press group inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--ink)] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(17,19,21,0.14)] hover:bg-[#23272B]"
          >
            <span>{dict.landing.finalCtaReport}</span>
            <ArrowRight className="h-4 w-4 text-[var(--mint)] transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>

          <a
            href="#discover"
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById('discover')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="btn-press inline-flex min-h-[48px] items-center rounded-xl border border-[var(--line)] bg-[var(--bg)] px-6 text-sm font-semibold text-[var(--ink)] hover:border-[var(--ink)]/30 hover:bg-white"
          >
            {dict.landing.finalCtaExplore}
          </a>
        </div>
      </div>
    </section>
  );
}
