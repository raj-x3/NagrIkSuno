import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AlertCircle, Clock, MapPin, Wrench } from 'lucide-react';
import { useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ASSETS } from '../../lib/assets';

gsap.registerPlugin(ScrollTrigger);

const CALLOUTS = [
  {
    icon: Wrench,
    label: 'Road damage',
    detail: 'Broken asphalt surface',
    posClass: 'top-[10%] left-[4%] sm:left-[6%]',
    fromX: -36,
    fromY: -22,
  },
  {
    icon: MapPin,
    label: 'Location',
    detail: 'Sector 14 residential lane',
    posClass: 'top-[12%] right-[4%] sm:right-[6%]',
    fromX: 36,
    fromY: -22,
  },
  {
    icon: Clock,
    label: 'Duration',
    detail: 'Unattended for 5 days',
    posClass: 'bottom-[12%] left-[4%] sm:left-[7%]',
    fromX: -36,
    fromY: 22,
  },
  {
    icon: AlertCircle,
    label: 'Possible safety concern',
    detail: 'Hazard near school route',
    posClass: 'bottom-[10%] right-[4%] sm:right-[7%]',
    fromX: 36,
    fromY: 22,
  },
];

export function DiscoverSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const copyColRef = useRef<HTMLDivElement | null>(null);
  const portalRef = useRef<HTMLDivElement | null>(null);
  const photoRef = useRef<HTMLImageElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const apertureVeilRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;

      const mm = gsap.matchMedia();

      // Desktop pinned 2-stage choreography:
      // 1) Entry clip-path portal expansion + copy reveal
      // 2) Scrubbed pothole zoom + floating callout lock
      mm.add('(min-width: 900px) and (min-height: 560px)', () => {
        const entryTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 88%',
            end: 'top 10%',
            scrub: 0.5,
          },
        });

        if (copyColRef.current) {
          entryTl.fromTo(
            copyColRef.current,
            { y: 36, opacity: 0.25, filter: 'blur(4px)' },
            { y: 0, opacity: 1, filter: 'blur(0px)', ease: 'none' },
            0,
          );
        }

        if (portalRef.current) {
          entryTl.fromTo(
            portalRef.current,
            {
              clipPath: 'inset(12% 14% 12% 14% round 34px)',
              scale: 0.88,
            },
            {
              clipPath: 'inset(0% 0% 0% 0% round 24px)',
              scale: 1,
              ease: 'none',
            },
            0,
          );
        }

        // Main pinned scrub through the runway
        const pinTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.55,
          },
        });

        // Stage A (0 -> 0.55): Lock focus on pothole, callouts glide into place
        if (photoRef.current) {
          pinTl.fromTo(
            photoRef.current,
            { scale: 1.0 },
            { scale: 1.24, ease: 'none', duration: 0.55 },
            0,
          );
        }

        if (ringRef.current) {
          pinTl.fromTo(
            ringRef.current,
            { scale: 1.4, opacity: 0.45, rotate: -14 },
            { scale: 1.0, opacity: 1, rotate: 0, ease: 'none', duration: 0.55 },
            0,
          );
        }

        const calloutEls = gsap.utils.toArray<HTMLElement>('.discover-callout');
        calloutEls.forEach((el, idx) => {
          const cfg = CALLOUTS[idx];
          pinTl.fromTo(
            el,
            { x: cfg.fromX * 0.65, y: cfg.fromY * 0.65, scale: 0.9, opacity: 0.88 },
            {
              x: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              ease: 'none',
              duration: 0.35,
            },
            0.04 + idx * 0.04,
          );
        });

        // Stage B (0.58 -> 1.0): Deepen pothole focus without washing out the image
        if (photoRef.current) {
          pinTl.to(
            photoRef.current,
            { scale: 1.38, ease: 'power1.inOut', duration: 0.42 },
            0.58,
          );
        }
        if (ringRef.current) {
          pinTl.to(
            ringRef.current,
            { scale: 0.86, opacity: 0.9, ease: 'power1.inOut', duration: 0.42 },
            0.58,
          );
        }

        return () => {
          entryTl.scrollTrigger?.kill();
          entryTl.kill();
          pinTl.scrollTrigger?.kill();
          pinTl.kill();
        };
      });

      // Mobile & Zoomed compact viewports: clean scroll-scrubbed clip-path + photo zoom without tall pin
      mm.add('(max-width: 899px), (max-height: 559px)', () => {
        const mobTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            end: 'bottom 20%',
            scrub: 0.55,
          },
        });

        if (portalRef.current) {
          mobTl.fromTo(
            portalRef.current,
            { clipPath: 'inset(8% 8% 8% 8% round 28px)', scale: 0.92 },
            { clipPath: 'inset(0% 0% 0% 0% round 20px)', scale: 1, ease: 'none', duration: 0.45 },
            0,
          );
        }
        if (photoRef.current) {
          mobTl.fromTo(
            photoRef.current,
            { scale: 1.0 },
            { scale: 1.24, ease: 'none', duration: 1 },
            0,
          );
        }

        return () => {
          mobTl.scrollTrigger?.kill();
          mobTl.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      id="discover"
      ref={sectionRef}
      className="scroll-mt-24 border-t border-[var(--line)] bg-[var(--white)] lg:min-h-[190vh]"
      aria-label="Section 02: Notice the problem"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col justify-center overflow-x-clip px-5 py-16 sm:px-8 lg:sticky lg:top-0 lg:min-h-[100svh] lg:px-12 lg:py-22">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Narrative */}
          <div ref={copyColRef} className="will-change-transform lg:col-span-5">
            <span className="font-mono-tabular text-xs font-semibold tracking-wider text-[var(--teal-dark)]">
              02 · NOTICE THE PROBLEM
            </span>

            <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.15rem)] leading-[1.06] font-semibold tracking-[-0.032em] text-[var(--ink)] [text-wrap:balance]">
              Some problems become part of everyday life.{' '}
              <span className="text-[var(--muted)]">They shouldn&apos;t.</span>
            </h2>

            <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink2)] sm:text-base">
              A damaged road. A leaking pipe. Garbage left unattended. Reporting
              these problems shouldn&apos;t be difficult.
            </p>

            {/* Quick Callout Summary */}
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              {CALLOUTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
                      <Icon className="h-3.5 w-3.5 text-[var(--teal-dark)]" />
                      <span>{item.label}</span>
                    </div>
                    <p className="mt-1 text-[11.5px] text-[var(--ink2)]">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Center Clip-Path Portal + Scrubbed Lens Zoom + Floating Annotations */}
          <div className="lg:col-span-7">
            <div
              ref={portalRef}
              className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--paper)] shadow-[0_20px_54px_rgba(17,19,21,0.08)] will-change-transform"
            >
              <img
                ref={photoRef}
                src={ASSETS.potholeCloseup}
                alt="Close-up of the cracked asphalt pothole in Sector 14"
                referrerPolicy="no-referrer"
                style={{ transformOrigin: '52% 54%' }}
                className="h-full w-full object-cover will-change-transform"
              />

              {/* Concentric Target Lens Ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div
                  ref={ringRef}
                  className="flex h-28 w-28 items-center justify-center rounded-full border border-white/85 bg-white/10 shadow-sm will-change-transform sm:h-36 sm:w-36"
                >
                  <div className="h-12 w-12 rounded-full border border-dashed border-white/90" />
                </div>
              </div>

              {/* Subtle Focus Gradient Vignette (no photo washout) */}
              <div
                ref={apertureVeilRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent"
              />

              {/* Floating Annotation Callouts on >=sm */}
              {CALLOUTS.map((c) => {
                const Icon = c.icon;
                return (
                  <div
                    key={c.label}
                    className={`discover-callout pointer-events-none absolute hidden items-center gap-2 rounded-xl border border-white/85 bg-white/94 px-3 py-2 shadow-[0_8px_24px_rgba(17,19,21,0.12)] backdrop-blur-md will-change-transform sm:flex ${c.posClass}`}
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--mint-soft)] text-[var(--teal-dark)]">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <span className="block text-[11px] font-semibold text-[var(--ink)]">
                        {c.label}
                      </span>
                      <span className="block text-[10px] text-[var(--ink2)]">
                        {c.detail}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
