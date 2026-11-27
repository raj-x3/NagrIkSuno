import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Shield } from 'lucide-react';
import { useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { TRUST_PRINCIPLES } from '../../lib/assets';

gsap.registerPlugin(ScrollTrigger);

export function TrustSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 92%',
          end: 'top 60%',
          scrub: 0.45,
        },
      });
      tl.fromTo(
        '.trust-card',
        { y: 28, scale: 0.92, opacity: 0.78 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          stagger: 0.04,
          ease: 'none',
        },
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
      id="about"
      ref={sectionRef}
      className="scroll-mt-24 border-t border-[var(--line)] bg-[var(--bg)] px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[var(--teal-dark)]">
            <Shield className="h-3.5 w-3.5" />
            <span>TRUST &amp; ACCESSIBILITY</span>
          </div>
          <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[var(--ink)] [text-wrap:balance]">
            Built for clarity, consent, and citizen control.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--ink2)]">
            A civic assistant should never guess silently or hide behind unclear
            automation. Every step in NagrikSuno is designed to stay transparent
            and reversible.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-8 border-t border-[var(--line)] pt-10 md:grid-cols-2 lg:grid-cols-3">
          {TRUST_PRINCIPLES.map((item, idx) => (
            <div
              key={item.title}
              className="trust-card flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--white)] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--mint)]"
            >
              <div>
                <span className="font-mono-tabular text-xs font-medium text-[var(--teal-dark)]">
                  0{idx + 1}
                </span>
                <h3 className="font-display mt-2 text-lg font-semibold tracking-tight text-[var(--ink)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink2)]">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
