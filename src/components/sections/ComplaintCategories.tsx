import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { CIVIC_CATEGORIES, CivicCategory } from '../../lib/assets';

gsap.registerPlugin(ScrollTrigger);

interface ComplaintCategoriesProps {
  onSelectCategoryDemo: (category: CivicCategory) => void;
}

function CategoryIllustration({ id }: { id: string }) {
  switch (id) {
    case 'roads':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12" aria-hidden="true">
          <rect width="64" height="64" rx="16" fill="#E5F2ED" />
          <path d="M14 48L24 16H40L50 48H14Z" fill="#DCEFF1" stroke="#293633" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 20V26M32 32V38" stroke="#4B8F7E" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="32" cy="42" rx="7" ry="3.5" fill="#F3D7CA" stroke="#293633" strokeWidth="1.8" />
        </svg>
      );
    case 'garbage':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12" aria-hidden="true">
          <rect width="64" height="64" rx="16" fill="#F3D7CA" fillOpacity="0.55" />
          <rect x="21" y="24" width="22" height="24" rx="3" fill="#FFFFFF" stroke="#293633" strokeWidth="2" />
          <path d="M18 24H46M26 24V20H38V24" stroke="#293633" strokeWidth="2" strokeLinecap="round" />
          <path d="M28 31V41M36 31V41" stroke="#4B8F7E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12" aria-hidden="true">
          <rect width="64" height="64" rx="16" fill="#DCEFF1" />
          <path
            d="M32 16C32 16 21 29 21 36.5C21 42.575 25.925 47.5 32 47.5C38.075 47.5 43 42.575 43 36.5C43 29 32 16 32 16Z"
            fill="#FFFFFF"
            stroke="#293633"
            strokeWidth="2"
          />
          <path d="M27.5 37.5C27.5 40 29.5 42 32 42" stroke="#75B9A8" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'drainage':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12" aria-hidden="true">
          <rect width="64" height="64" rx="16" fill="#E5F2ED" />
          <circle cx="32" cy="32" r="14" fill="#FFFFFF" stroke="#293633" strokeWidth="2" />
          <path d="M23 28H41M23 36H41M28 23V41M36 23V41" stroke="#75B9A8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'streetlights':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12" aria-hidden="true">
          <rect width="64" height="64" rx="16" fill="#F3D7CA" fillOpacity="0.5" />
          <path d="M24 48V20C24 17.79 25.79 16 28 16H38" stroke="#293633" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40" cy="21" r="4.5" fill="#FFFFFF" stroke="#4B8F7E" strokeWidth="2" />
          <path d="M40 29V33M34 27L31 30M46 27L49 30" stroke="#75B9A8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12" aria-hidden="true">
          <rect width="64" height="64" rx="16" fill="#DCEFF1" />
          <path d="M16 28L32 17L48 28H16Z" fill="#FFFFFF" stroke="#293633" strokeWidth="2" strokeLinejoin="round" />
          <path d="M22 28V45M32 28V45M42 28V45M17 45H47" stroke="#293633" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}

export function ComplaintCategories({ onSelectCategoryDemo }: ComplaintCategoriesProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;

      // 1. Continuous scroll-scrubbed Tidewell fan-in & zoom-out (never gets stuck at opacity 0)
      const fanTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 92%',
          end: 'top 52%',
          scrub: 0.45,
        },
      });

      fanTl.fromTo(
        '.category-card',
        {
          y: 40,
          scale: 0.9,
          rotate: (i: number) => (i % 2 === 0 ? -3.5 : 3.5),
          opacity: 0.75,
        },
        {
          y: 0,
          scale: 1,
          rotate: 0,
          opacity: 1,
          stagger: 0.04,
          ease: 'none',
        },
        0,
      );

      // 2. Continuous middle column scroll-parallax drift on desktop
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        gsap.fromTo(
          '.category-col-mid',
          { y: 28 },
          {
            y: -28,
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
        fanTl.scrollTrigger?.kill();
        fanTl.kill();
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      id="what-you-can-report"
      ref={sectionRef}
      className="scroll-mt-24 border-t border-[var(--line)] bg-[var(--bg)] px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[var(--teal-dark)]">
              WHAT YOU CAN REPORT
            </p>
            <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[var(--ink)] [text-wrap:balance]">
              Everyday neighbourhood issues, clearly structured.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--ink2)] sm:text-[15px]">
            Select any category to test how NagrikSuno turns a short spoken sentence
            into an organised complaint summary.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CIVIC_CATEGORIES.map((category, idx) => {
            const isMiddleCol = idx % 3 === 1;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategoryDemo(category)}
                className={`category-card btn-press group flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--white)] p-6 text-left will-change-transform transition-all duration-300 hover:-translate-y-1.5 hover:border-[var(--teal)] hover:shadow-[0_18px_40px_rgba(41,54,51,0.08)] ${
                  isMiddleCol ? 'category-col-mid' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
                      <CategoryIllustration id={category.id} />
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--ink2)] transition-all duration-200 group-hover:rotate-12 group-hover:border-[var(--teal)] group-hover:bg-[var(--mint-soft)] group-hover:text-[var(--ink)]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>

                  <h3 className="font-display mt-5 text-xl font-semibold tracking-tight text-[var(--ink)]">
                    {category.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink2)]">
                    {category.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-[var(--line)] pt-3.5 text-xs font-medium text-[var(--teal-dark)]">
                  Preview voice report
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
