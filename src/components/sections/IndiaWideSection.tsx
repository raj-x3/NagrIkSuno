import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Languages } from 'lucide-react';
import { useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useI18n } from '../../i18n';
import { ASSETS } from '../../lib/assets';

gsap.registerPlugin(ScrollTrigger);

type LangKey = 'english' | 'hindi' | 'hinglish';
const LANG_KEYS: LangKey[] = ['english', 'hindi', 'hinglish'];

export function IndiaWideSection() {
  const [selectedLang, setSelectedLang] = useState<LangKey>('hinglish');
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();
  const { dict } = useI18n();
  const iw = dict.sections.indiaWide;

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 88%',
          end: 'top 22%',
          scrub: 0.55,
        },
      });

      tl.fromTo(
        '.india-photo-frame',
        { clipPath: 'inset(10% 8% 10% 8% round 24px)', scale: 0.94 },
        { clipPath: 'inset(0% 0% 0% 0% round 20px)', scale: 1, stagger: 0.08, ease: 'none' },
        0,
      );

      tl.fromTo(
        '.india-photo-img',
        { scale: 1.22 },
        { scale: 1, stagger: 0.08, ease: 'none' },
        0,
      );

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        gsap.fromTo(
          '.india-card-rural',
          { y: 26 },
          {
            y: -22,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
            },
          },
        );
      });

      return () => {
        mm.revert();
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      id="for-everyone"
      ref={sectionRef}
      className="scroll-mt-24 border-t border-[var(--line)] bg-[var(--white)] px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[var(--teal-dark)]">
              {iw.eyebrow}
            </p>
            <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[var(--ink)] [text-wrap:balance]">
              {iw.headingMain}{' '}
              <span className="text-[var(--muted)]">{iw.headingMuted}</span>
            </h2>
          </div>

          {/* Language Preview Switcher */}
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-1.5">
            <div className="flex items-center gap-1" role="tablist" aria-label={iw.tablistAria}>
              {LANG_KEYS.map((key) => {
                const active = selectedLang === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedLang(key)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[var(--white)] text-[var(--ink)] shadow-2xs'
                        : 'text-[var(--ink2)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {iw.langLabels[key]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Language Demonstration Banner */}
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[var(--mint)] bg-[var(--mint-soft)]/50 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--white)] text-[var(--teal-dark)]">
              <Languages className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-medium text-[var(--ink)]">
                &ldquo;{iw.examples[selectedLang].quote}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[var(--ink2)]">
                {iw.examples[selectedLang].note} · {iw.launchNoteSuffix}
              </p>
            </div>
          </div>
        </div>

        {/* Urban vs Rural Neighbourhood Comparison */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Urban Card */}
          <article className="flex flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--bg)]">
            <div className="india-photo-frame aspect-[4/3] w-full overflow-hidden bg-[var(--paper)] will-change-transform">
              <img
                src={ASSETS.urbanIndia}
                alt={iw.urban.alt}
                referrerPolicy="no-referrer"
                className="india-photo-img h-full w-full object-cover will-change-transform"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[var(--teal-dark)]">
                  {iw.urban.eyebrow}
                </p>
                <h3 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[var(--ink)]">
                  {iw.urban.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink2)]">
                  {iw.urban.body}
                </p>
              </div>
              <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--line)] pt-4 text-xs font-medium text-[var(--ink)] sm:text-[13px]">
                {iw.urban.bullets.map((b) => (
                  <li key={b}>· {b}</li>
                ))}
              </ul>
            </div>
          </article>

          {/* Rural Card */}
          <article className="india-card-rural flex flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--bg)] will-change-transform">
            <div className="india-photo-frame aspect-[4/3] w-full overflow-hidden bg-[var(--paper)] will-change-transform">
              <img
                src={ASSETS.ruralIndia}
                alt={iw.rural.alt}
                referrerPolicy="no-referrer"
                className="india-photo-img h-full w-full object-cover will-change-transform"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[var(--teal-dark)]">
                  {iw.rural.eyebrow}
                </p>
                <h3 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[var(--ink)]">
                  {iw.rural.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink2)]">
                  {iw.rural.body}
                </p>
              </div>
              <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--line)] pt-4 text-xs font-medium text-[var(--ink)] sm:text-[13px]">
                {iw.rural.bullets.map((b) => (
                  <li key={b}>· {b}</li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
