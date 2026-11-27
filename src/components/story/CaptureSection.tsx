import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Camera, Check, RotateCcw } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ASSETS } from '../../lib/assets';

gsap.registerPlugin(ScrollTrigger);

export function CaptureSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const phoneStageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const photoInnerRef = useRef<HTMLImageElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const shutterBtnRef = useRef<HTMLButtonElement | null>(null);
  const copyColRef = useRef<HTMLDivElement | null>(null);
  const readyCardRef = useRef<HTMLDivElement | null>(null);
  const [capturedCount, setCapturedCount] = useState(1);
  const reducedMotion = useReducedMotion();

  const triggerShutter = useCallback(() => {
    setCapturedCount((c) => c + 1);
    if (reducedMotion) return;

    if (shutterBtnRef.current) {
      gsap.fromTo(
        shutterBtnRef.current,
        { scale: 1 },
        { scale: 0.82, duration: 0.11, yoyo: true, repeat: 1, ease: 'power2.out' },
      );
    }

    if (flashRef.current) {
      gsap.fromTo(
        flashRef.current,
        { opacity: 0 },
        { opacity: 0.7, duration: 0.1, yoyo: true, repeat: 1, ease: 'power1.out' },
      );
    }

    if (frameRef.current) {
      gsap.fromTo(
        frameRef.current,
        { scale: 1.03 },
        { scale: 1, duration: 0.42, ease: 'power3.out' },
      );
    }
  }, [reducedMotion]);

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;

      const mm = gsap.matchMedia();

      // Desktop pinned 2-phase camera focus & interior lens zoom (stays cleanly within column bounds)
      mm.add('(min-width: 900px) and (min-height: 560px)', () => {
        const entryTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 88%',
            end: 'top 10%',
            scrub: 0.5,
          },
        });

        if (phoneStageRef.current) {
          entryTl.fromTo(
            phoneStageRef.current,
            { scale: 0.94, y: 28, opacity: 0.35 },
            { scale: 1, y: 0, opacity: 1, ease: 'none' },
            0,
          );
        }
        if (copyColRef.current) {
          entryTl.fromTo(
            copyColRef.current,
            { y: 32, opacity: 0.25, filter: 'blur(4px)' },
            { y: 0, opacity: 1, filter: 'blur(0px)', ease: 'none' },
            0,
          );
        }

        const pinTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.55,
          },
        });

        // Phase A (0 -> 0.55): Focus brackets snap inward, phone yaws softly, Evidence Ready locks in
        pinTl.fromTo(
          '.capture-bracket',
          { scale: 1.24, opacity: 0.72 },
          { scale: 1, opacity: 1, ease: 'none', duration: 0.48 },
          0,
        );

        if (frameRef.current) {
          pinTl.fromTo(
            frameRef.current,
            { rotateY: -4, rotateX: 2, scale: 0.98 },
            { rotateY: 4, rotateX: -1, scale: 1.02, ease: 'none', duration: 0.55 },
            0,
          );
        }

        if (readyCardRef.current) {
          pinTl.fromTo(
            readyCardRef.current,
            { y: 14, scale: 0.94, opacity: 0.85 },
            { y: 0, scale: 1, opacity: 1, ease: 'none', duration: 0.35 },
            0.12,
          );
        }

        // Phase B (0.6 -> 1.0): Zoom inside the clipped camera lens without expanding frame over text
        if (frameRef.current) {
          pinTl.to(
            frameRef.current,
            {
              scale: 1.04,
              rotateY: 0,
              rotateX: 0,
              ease: 'power1.inOut',
              duration: 0.4,
            },
            0.6,
          );
        }
        if (photoInnerRef.current) {
          pinTl.to(
            photoInnerRef.current,
            { scale: 1.24, ease: 'power1.inOut', duration: 0.4 },
            0.6,
          );
        }

        // Shutter flash pulse around mid-scroll
        const flashSt = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top -15%',
          onEnter: () => {
            if (flashRef.current) {
              gsap.fromTo(
                flashRef.current,
                { opacity: 0 },
                { opacity: 0.6, duration: 0.1, yoyo: true, repeat: 1, ease: 'power1.out' },
              );
            }
          },
        });

        return () => {
          flashSt.kill();
          entryTl.scrollTrigger?.kill();
          entryTl.kill();
          pinTl.scrollTrigger?.kill();
          pinTl.kill();
        };
      });

      // Mobile & short zoomed viewports
      mm.add('(max-width: 899px), (max-height: 559px)', () => {
        const mobTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            end: 'bottom 25%',
            scrub: 0.55,
          },
        });

        if (frameRef.current) {
          mobTl.fromTo(
            frameRef.current,
            { scale: 0.92, clipPath: 'inset(6% 6% 6% 6% round 28px)' },
            { scale: 1, clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', duration: 0.6 },
            0,
          );
        }
        mobTl.fromTo(
          '.capture-bracket',
          { scale: 1.28, opacity: 0.4 },
          { scale: 1, opacity: 1, ease: 'none', duration: 0.7 },
          0,
        );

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
      id="capture"
      ref={sectionRef}
      className="scroll-mt-24 border-t border-[var(--line)] bg-[var(--bg)] lg:min-h-[175vh]"
      aria-label="Section 03: Capture the evidence"
    >
      <div className="mx-auto flex max-w-[1240px] flex-col justify-center overflow-x-clip px-5 py-16 sm:px-8 lg:sticky lg:top-0 lg:min-h-[100svh] lg:px-12 lg:py-22">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Simulated Smartphone Viewfinder */}
          <div
            ref={phoneStageRef}
            style={{ perspective: 960 }}
            className="order-2 will-change-transform lg:order-1 lg:col-span-7"
          >
            <div className="relative mx-auto max-w-[540px]">
              <div
                ref={frameRef}
                style={{ transformOrigin: '50% 48%' }}
                className="relative overflow-hidden rounded-[28px] border border-[#DCE4E0] bg-white p-2.5 shadow-[0_24px_60px_rgba(17,19,21,0.09)] will-change-transform sm:rounded-[32px] sm:p-3"
              >
                <div className="mb-2 flex items-center justify-between px-3">
                  <span className="font-mono-tabular text-[10.5px] font-medium text-[var(--ink2)]">
                    SIMULATED VIEWFINDER
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-[var(--teal-dark)]">
                    <Camera className="h-3 w-3" />
                    Evidence frame #{capturedCount}
                  </span>
                </div>

                {/* Camera Viewport */}
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-[var(--paper)]">
                  <img
                    ref={photoInnerRef}
                    src={ASSETS.potholeCloseup}
                    alt="Street pothole framed inside NagrikSuno simulated viewfinder"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover will-change-transform"
                  />

                  {/* Soft White Shutter Flash Overlay */}
                  <div
                    ref={flashRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-white opacity-0"
                  />

                  {/* Converging Focus Brackets */}
                  <div
                    aria-hidden="true"
                    className="capture-bracket pointer-events-none absolute inset-8 will-change-transform sm:inset-12"
                  >
                    <span className="absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-white/95" />
                    <span className="absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-white/95" />
                    <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-white/95" />
                    <span className="absolute right-0 bottom-0 h-5 w-5 border-r-2 border-b-2 border-white/95" />
                    <div className="absolute top-1/2 left-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/75" />
                  </div>

                  {/* Bottom Viewfinder Bar with Interactive Shutter Button */}
                  <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between rounded-2xl border border-white/60 bg-white/90 px-3.5 py-2 backdrop-blur-md">
                    <div className="min-w-0">
                      <span className="block text-[10px] font-semibold tracking-wider text-[var(--teal-dark)]">
                        AUTO-FOCUS LOCKED
                      </span>
                      <span className="block truncate text-xs font-semibold text-[var(--ink)]">
                        Sector 14 · Road surface
                      </span>
                    </div>

                    <button
                      ref={shutterBtnRef}
                      type="button"
                      onClick={triggerShutter}
                      aria-label="Replay photo capture"
                      className="btn-press flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--ink)] bg-white p-0.5 shadow-sm hover:bg-[var(--paper)]"
                    >
                      <span className="h-full w-full rounded-full bg-[var(--ink)] transition-transform" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Attached Evidence Ready Card */}
              <div
                ref={readyCardRef}
                className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 shadow-[0_12px_30px_rgba(17,19,21,0.06)] will-change-transform sm:absolute sm:right-3 sm:-bottom-4 sm:mt-0 sm:w-[260px]"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={ASSETS.potholeCloseup}
                    alt="Captured pothole thumbnail"
                    referrerPolicy="no-referrer"
                    className="h-11 w-14 shrink-0 rounded-xl object-cover"
                  />
                  <div>
                    <span className="flex items-center gap-1 text-xs font-semibold text-[var(--ink)]">
                      <Check className="h-3.5 w-3.5 text-[var(--teal-dark)]" />
                      Evidence ready
                    </span>
                    <span className="block text-[11px] text-[var(--ink2)]">
                      Attached to draft #{capturedCount}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Narrative & Interactive Replay */}
          <div ref={copyColRef} className="order-1 will-change-transform lg:order-2 lg:col-span-5">
            <span className="font-mono-tabular text-xs font-semibold tracking-wider text-[var(--teal-dark)]">
              03 · CAPTURE THE EVIDENCE
            </span>

            <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.15rem)] leading-[1.06] font-semibold tracking-[-0.032em] text-[var(--ink)] [text-wrap:balance]">
              Show us{' '}
              <span className="text-[var(--muted)]">what you&apos;re seeing.</span>
            </h2>

            <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink2)] sm:text-base">
              Snap a quick photo right from the lane. NagrikSuno keeps the image
              attached as visual context so you don&apos;t have to explain every
              crack or measurement by hand.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={triggerShutter}
                className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--ink)] px-5 text-sm font-semibold text-white shadow-sm hover:bg-[#23272B]"
              >
                <RotateCcw className="h-4 w-4 text-[var(--mint)]" />
                <span>Replay capture</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('voice')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
                className="btn-press inline-flex min-h-[44px] items-center rounded-xl border border-[var(--line)] bg-white px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--ink)]/30"
              >
                Next: Describe by voice
              </button>
            </div>

            <p className="mt-4 text-[11.5px] text-[var(--muted)]">
              Simulated camera preview for demonstration — no real camera
              permission is requested on this page.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
