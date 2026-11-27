import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef } from 'react';

interface HeroVoiceMorphProps {
  reducedMotion: boolean;
}

const HERO_WORDS: Array<{ text: string; muted?: boolean }> = [
  { text: 'See' },
  { text: 'a' },
  { text: 'problem?' },
  { text: 'Make' },
  { text: 'your' },
  { text: 'voice', muted: true },
  { text: 'count.', muted: true },
];

const PIXEL_GRIDS: string[][] = [
  [
    '...kkk...',
    '..ktttk..',
    '..ktwtk..',
    '..ktttk..',
    '.k.kkk.k.',
    '.k..k..k.',
    '..kkkkk..',
    '....k....',
    '..kkkkk..',
  ],
  [
    '....k....',
    '..k.m.k..',
    '..k.m.k..',
    'k.t.m.t.k',
    'k.t.m.t.k',
    'k.t.m.t.k',
    '..k.m.k..',
    '..k.m.k..',
    '....k....',
  ],
  [
    '..kkkkk..',
    '.ktttttk.',
    '.kt.w.tk.',
    'ktt...ttk',
    'kttpppttk',
    'kttpppttk',
    '.kt.w.tk.',
    '.ktttttk.',
    '..kkkkk..',
  ],
  [
    '...kkk...',
    '.kktttkk.',
    'ktttttttk',
    'kt.kkk.tk',
    'ktkwwwktk',
    'kt.kkk.tk',
    'ktttttttk',
    '.kkkkkkk.',
    '.........',
  ],
  [
    '....k....',
    '...ktk...',
    '..ktttk..',
    '.ktwtttk.',
    '.ktwtttk.',
    'ktttttttk',
    '.ktttttk.',
    '..kkkkk..',
    '.........',
  ],
  [
    '..kkkkk..',
    '.kpppppk.',
    '..kpwpk..',
    '...kkk...',
    '....k....',
    '....k....',
    '....k....',
    '....k....',
    '..kkkkk..',
  ],
  [
    '..kkkkk..',
    '.ktttttk.',
    'kttwwwttk',
    'kttwmwttk',
    'ktttttttk',
    '.ktttttk.',
    '..ktttk..',
    '...ktk...',
    '....k....',
  ],
];

const PIXEL_COLORS: Record<string, string> = {
  k: '#111315',
  t: '#75B9A8',
  m: '#3B7E6D',
  p: '#DDAD95',
  w: '#FFFFFF',
};

function PixelCivicIcon({ grid }: { grid: string[] }) {
  return (
    <svg
      viewBox="0 0 9 9"
      shapeRendering="crispEdges"
      className="h-5 w-5 sm:h-6 sm:w-6"
      aria-hidden="true"
    >
      {grid.map((row, y) =>
        row.split('').map((ch, x) => {
          if (ch === '.') return null;
          return (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="1.03"
              height="1.03"
              fill={PIXEL_COLORS[ch] ?? '#111315'}
            />
          );
        }),
      )}
    </svg>
  );
}

export function HeroVoiceMorph({ reducedMotion }: HeroVoiceMorphProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const iconStripRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;

      const tl = gsap.timeline();

      tl.fromTo(
        '.morph-glyph',
        { scale: 0.6, y: 8, opacity: 0, rotate: -10 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          rotate: 0,
          duration: 0.24,
          stagger: 0.035,
          ease: 'back.out(1.5)',
        },
      );

      tl.to(
        '.morph-glyph',
        {
          scaleY: 0.2,
          scaleX: 1.2,
          rotate: -24,
          opacity: 0,
          duration: 0.2,
          stagger: 0.035,
          ease: 'power2.in',
        },
        0.32,
      );

      if (iconStripRef.current) {
        tl.to(
          iconStripRef.current,
          {
            height: 0,
            marginBottom: 0,
            opacity: 0,
            duration: 0.26,
            ease: 'power2.inOut',
          },
          0.56,
        );
      }

      tl.fromTo(
        '.hero-morph-word',
        {
          clipPath: 'inset(0 100% 0 0)',
          y: 10,
          opacity: 0,
          filter: 'blur(2px)',
        },
        {
          clipPath: 'inset(0 0% 0 0)',
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.36,
          stagger: 0.045,
          ease: 'power3.out',
        },
        0.34,
      );
    },
    { scope: containerRef, dependencies: [reducedMotion] },
  );

  return (
    <div ref={containerRef} className="relative">
      {!reducedMotion && (
        <div
          ref={iconStripRef}
          aria-hidden="true"
          className="pointer-events-none mb-2.5 flex flex-wrap items-center gap-2 overflow-hidden sm:gap-2.5"
        >
          {PIXEL_GRIDS.map((grid, i) => (
            <span
              key={i}
              className="morph-glyph flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--line)] bg-white/95 shadow-xs sm:h-9 sm:w-9"
            >
              <PixelCivicIcon grid={grid} />
            </span>
          ))}
        </div>
      )}

      <h1
        aria-label="See a problem? Make your voice count."
        className="font-display text-[clamp(2.4rem,5.5vw,4.65rem)] leading-[1.02] font-semibold tracking-[-0.038em] [text-wrap:balance]"
      >
        {HERO_WORDS.map((word, idx) => (
          <span
            key={idx}
            className={`hero-morph-word mr-[0.22em] inline-block will-change-transform ${
              word.muted ? 'text-[#848C94]' : 'text-[var(--ink)]'
            }`}
          >
            {word.text}
          </span>
        ))}
      </h1>
    </div>
  );
}
