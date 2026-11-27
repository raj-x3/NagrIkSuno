import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Languages } from 'lucide-react';
import { useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ASSETS } from '../../lib/assets';

gsap.registerPlugin(ScrollTrigger);

const LANGUAGE_EXAMPLES = {
  english: {
    label: 'English',
    quote:
      'There is a large pothole outside my building in Sector 14 near the community park.',
    note: 'Clean English voice capture',
  },
  hindi: {
    label: 'Hindi',
    quote:
      'सेक्टर 14 में कम्युनिटी पार्क के पास सड़क पर एक बड़ा गड्ढा है, पाँच दिनों से ठीक नहीं हुआ।',
    note: 'Devanagari & spoken Hindi support',
  },
  hinglish: {
    label: 'Hinglish',
    quote:
      'Sector 14 mein community park ke paas road par bada pothole hai, paanch din se aisa hi hai.',
    note: 'Mixed everyday conversational speech',
  },
} as const;

type LangKey = keyof typeof LANGUAGE_EXAMPLES;

export function IndiaWideSection() {
  const [selectedLang, setSelectedLang] = useState<LangKey>('hinglish');
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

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
              MADE FOR ALL OF INDIA
            </p>
            <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[var(--ink)] [text-wrap:balance]">
              Wherever you live,{' '}
              <span className="text-[var(--muted)]">your voice matters.</span>
            </h2>
          </div>

          {/* Language Preview Switcher */}
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-1.5">
            <div className="flex items-center gap-1" role="tablist" aria-label="Language preview">
              {(Object.keys(LANGUAGE_EXAMPLES) as LangKey[]).map((key) => {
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
                    {LANGUAGE_EXAMPLES[key].label}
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
                &ldquo;{LANGUAGE_EXAMPLES[selectedLang].quote}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[var(--ink2)]">
                {LANGUAGE_EXAMPLES[selectedLang].note} · Launching with Hindi,
                English, and Hinglish, with regional-language expansion planned
                next.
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
                alt="Indian urban residential neighbourhood with apartment balconies, paved road, streetlight, and waste bin"
                referrerPolicy="no-referrer"
                className="india-photo-img h-full w-full object-cover will-change-transform"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[var(--teal-dark)]">
                  METROPOLITAN &amp; URBAN COLONIES
                </p>
                <h3 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[var(--ink)]">
                  Urban neighbourhoods
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink2)]">
                  Built for dense residential sectors, housing colonies, and busy
                  commuter lanes where municipal issues often fall between wards.
                </p>
              </div>
              <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--line)] pt-4 text-xs font-medium text-[var(--ink)] sm:text-[13px]">
                <li>· Damaged roads &amp; potholes</li>
                <li>· Overflowing garbage bins</li>
                <li>· Blocked storm drainage</li>
                <li>· Non-working streetlights</li>
              </ul>
            </div>
          </article>

          {/* Rural Card */}
          <article className="india-card-rural flex flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--bg)] will-change-transform">
            <div className="india-photo-frame aspect-[4/3] w-full overflow-hidden bg-[var(--paper)] will-change-transform">
              <img
                src={ASSETS.ruralIndia}
                alt="Indian rural village lane with homes, community water handpump, school building, and trees"
                referrerPolicy="no-referrer"
                className="india-photo-img h-full w-full object-cover will-change-transform"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[var(--teal-dark)]">
                  SMALL TOWNS &amp; GRAM PANCHAYATS
                </p>
                <h3 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[var(--ink)]">
                  Rural &amp; semi-urban communities
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink2)]">
                  Designed for voice-first clarity so citizens do not need English
                  typing skills or complex portal navigation to record local issues.
                </p>
              </div>
              <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--line)] pt-4 text-xs font-medium text-[var(--ink)] sm:text-[13px]">
                <li>· Village-road damage</li>
                <li>· Drinking-water shortages</li>
                <li>· Sanitation &amp; handpumps</li>
                <li>· Local public facilities</li>
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
