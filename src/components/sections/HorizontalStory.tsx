import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FileText, MapPin, Mic } from 'lucide-react';
import { useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ASSETS } from '../../lib/assets';

gsap.registerPlugin(ScrollTrigger);

export function HorizontalStory() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion) return;
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const getScrollDist = () => Math.max(0, track.scrollWidth - window.innerWidth * 0.85);

      const tween = gsap.to(track, {
        x: () => -getScrollDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(1200, getScrollDist() * 1.15)}`,
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
        },
      });

      // Pop-in accents as they travel horizontally
      gsap.fromTo(
        '.horiz-pop-card',
        { scale: 0.86, opacity: 0, rotate: -6 },
        {
          scale: 1,
          opacity: 1,
          rotate: 0,
          duration: 0.6,
          stagger: 0.14,
          ease: 'back.out(1.4)',
          scrollTrigger: {
            trigger: section,
            start: 'top 60%',
            once: true,
          },
        },
      );

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  if (reducedMotion) {
    return (
      <section
        className="border-t border-[var(--line)] bg-[var(--paper)] px-5 py-20 sm:px-8 lg:px-12"
        aria-label="National reach statement"
      >
        <div className="mx-auto max-w-[1200px]">
          <h2 className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-[var(--ink)]">
            Every street. Every village. Every voice deserves to be heard.
          </h2>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="relative flex h-[92svh] items-center overflow-hidden border-t border-[var(--line)] bg-[var(--paper)]"
      aria-label="Horizontal storytelling statement"
    >
      <div
        ref={trackRef}
        className="flex items-center gap-8 px-[8vw] whitespace-nowrap will-change-transform sm:gap-12"
      >
        {/* Part 1 */}
        <span className="font-display text-[clamp(2.4rem,6.5vw,5.4rem)] font-semibold tracking-[-0.035em] text-[var(--ink)]">
          Every street.
        </span>

        {/* Microphone Illustration Token */}
        <div className="horiz-pop-card inline-flex shrink-0 items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--white)] px-5 py-3.5 shadow-[0_10px_28px_rgba(41,54,51,0.06)]">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--mint-soft)] text-[var(--teal-dark)]">
            <Mic className="h-5 w-5" />
          </span>
          <div className="text-left whitespace-normal">
            <span className="block text-xs font-semibold text-[var(--ink)]">
              Natural speech
            </span>
            <span className="block text-[11px] text-[var(--muted)]">
              No form jargon
            </span>
          </div>
        </div>

        {/* Part 2 */}
        <span className="font-display text-[clamp(2.4rem,6.5vw,5.4rem)] font-semibold tracking-[-0.035em] text-[var(--ink2)]">
          Every village.
        </span>

        {/* Location Pin + Captured Photo Mini-Card */}
        <div className="horiz-pop-card inline-flex shrink-0 items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--white)] p-2.5 pr-4 shadow-[0_10px_28px_rgba(41,54,51,0.06)]">
          <img
            src={ASSETS.potholeCloseup}
            alt="Captured road issue"
            referrerPolicy="no-referrer"
            className="h-14 w-18 rounded-xl object-cover"
          />
          <div className="text-left">
            <span className="flex items-center gap-1 text-xs font-semibold text-[var(--ink)]">
              <MapPin className="h-3.5 w-3.5 text-[var(--teal-dark)]" />
              Sector 14
            </span>
            <span className="block text-[11px] text-[var(--muted)]">
              Photo evidence
            </span>
          </div>
        </div>

        {/* Part 3 */}
        <span className="font-display text-[clamp(2.4rem,6.5vw,5.4rem)] font-semibold tracking-[-0.035em] text-[var(--ink)]">
          Every voice deserves to be heard.
        </span>

        {/* Complaint Document Token */}
        <div className="horiz-pop-card mr-[12vw] inline-flex shrink-0 items-center gap-3 rounded-2xl border border-[var(--mint)] bg-[var(--mint-soft)] px-5 py-3.5 shadow-[0_10px_28px_rgba(41,54,51,0.06)]">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--white)] text-[var(--teal-dark)]">
            <FileText className="h-5 w-5" />
          </span>
          <div className="text-left">
            <span className="block text-xs font-semibold text-[var(--ink)]">
              Organised report
            </span>
            <span className="font-mono-tabular block text-[11px] text-[var(--ink2)]">
              NS-DEMO-0142
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
