import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, CheckCircle2, FileText } from 'lucide-react';
import { useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import {
  ASSETS,
  ComplaintFormState,
  MULTILINGUAL_CONVERSATIONS,
  VoiceLang,
} from '../../lib/assets';

gsap.registerPlugin(ScrollTrigger);

interface OrganiseSectionProps {
  complaint: ComplaintFormState;
  voiceLang: VoiceLang;
}

const WHEEL_CARDS = [
  { img: ASSETS.potholeCloseup, pos: '50% 50%', label: 'Road damage' },
  { img: ASSETS.heroStreet, pos: '50% 72%', label: 'Sector 14' },
  { img: ASSETS.urbanIndia, pos: '30% 50%', label: 'Drainage' },
  { img: ASSETS.ruralIndia, pos: '60% 55%', label: 'Water supply' },
  { img: ASSETS.potholeCloseup, pos: '35% 40%', label: 'School zone' },
  { img: ASSETS.urbanIndia, pos: '75% 40%', label: 'Streetlight' },
  { img: ASSETS.ruralIndia, pos: '35% 50%', label: 'Sanitation' },
  { img: ASSETS.heroStreet, pos: '35% 60%', label: 'Park corner' },
];

export function OrganiseSection({ complaint, voiceLang }: OrganiseSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const splitStageRef = useRef<HTMLDivElement | null>(null);
  const wheelCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reducedMotion = useReducedMotion();
  const [revealedStep, setRevealedStep] = useState(7);

  const turns = MULTILINGUAL_CONVERSATIONS[voiceLang].turns;

  const fields = [
    { key: 'category', label: 'Complaint category', value: complaint.category },
    { key: 'location', label: 'Location', value: complaint.location },
    { key: 'duration', label: 'Duration', value: complaint.duration },
    { key: 'landmark', label: 'Nearest landmark', value: complaint.landmark },
    { key: 'description', label: 'Description', value: complaint.description },
    { key: 'authority', label: 'Suggested authority', value: complaint.authority },
  ];

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;

      const mm = gsap.matchMedia();

      // Entry zoom-out reveal
      const entryTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 88%',
          end: 'top 15%',
          scrub: 0.55,
        },
      });
      if (splitStageRef.current) {
        entryTl.fromTo(
          splitStageRef.current,
          { scale: 0.91, clipPath: 'inset(7% 6% 7% 6% round 30px)' },
          { scale: 1, clipPath: 'inset(0% 0% 0% 0% round 24px)', ease: 'none' },
          0,
        );
      }

      // Desktop pinned runway: Pile -> Rotating Arc Wheel + 7-Field Sequencer
      mm.add('(min-width: 900px) and (min-height: 560px)', () => {
        setRevealedStep(2);

        const updateWheel = (p: number) => {
          const cards = wheelCardRefs.current;
          const stageW = splitStageRef.current?.clientWidth || window.innerWidth;
          const cw = Math.min(96, Math.max(72, stageW * 0.08));
          const R = Math.max(360, stageW * 0.44);
          const stepRad = 2 * Math.asin(Math.min(0.95, (1.14 * cw) / (2 * R)));
          const stepDeg = (stepRad * 180) / Math.PI;

          // p: 0..0.22 = stacked pile, 0.22..0.46 = fan into arc, 0.46..0.92 = arc turns right-to-left
          const arcMix = Math.min(1, Math.max(0, (p - 0.16) / 0.26));
          const easeArc = 1 - Math.pow(1 - arcMix, 3);
          const wheelTurn = Math.min(1, Math.max(0, (p - 0.42) / 0.52));
          const rotOffset = -2.2 * wheelTurn;

          cards.forEach((el, i) => {
            if (!el) return;
            const pileX = ((i % 3) - 1) * (cw * 0.08);
            const pileY = (((i * 5) % 4) - 1.5) * 3;
            const pileRot = (i % 2 === 0 ? 1 : -1) * (2.5 + i * 0.9);

            const slot = ((i + rotOffset + 8) % 8) - 3.5;
            const angleDeg = slot * stepDeg;
            const angleRad = (angleDeg * Math.PI) / 180;
            const arcX = R * Math.sin(angleRad);
            const arcY = R * (1 - Math.cos(angleRad)) * 0.52;

            const x = pileX + (arcX - pileX) * easeArc;
            const y = pileY + (arcY - pileY) * easeArc;
            const rot = pileRot + (angleDeg - pileRot) * easeArc;
            const op = Math.abs(angleDeg) < 48 ? 1 : Math.max(0, 1 - (Math.abs(angleDeg) - 48) / 10);

            el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
            el.style.opacity = String(op.toFixed(2));
          });
        };

        updateWheel(0);

        const st = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.45,
          invalidateOnRefresh: true,
          onRefresh: (self) => updateWheel(self.progress),
          onUpdate: (self) => {
            const p = self.progress;
            const count = Math.min(7, Math.max(2, 2 + Math.floor((p / 0.72) * 5.99)));
            setRevealedStep(count);
            updateWheel(p);
          },
        });

        return () => st.kill();
      });

      mm.add('(max-width: 899px), (max-height: 559px)', () => {
        setRevealedStep(7);
      });

      return () => {
        mm.revert();
        entryTl.scrollTrigger?.kill();
        entryTl.kill();
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      id="organise"
      ref={sectionRef}
      className="scroll-mt-24 border-t border-[var(--line)] bg-[var(--paper)] lg:min-h-[200vh]"
      aria-label="Section 05: We organise the details"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col justify-center overflow-x-clip px-5 py-14 sm:px-8 lg:sticky lg:top-0 lg:min-h-[100svh] lg:px-12 lg:pt-[76px] lg:pb-3">
        <div className="flex flex-col justify-between gap-2 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[var(--teal-dark)]">
              05 · WE ORGANISE THE DETAILS
            </span>
            <h2 className="font-display mt-1 text-[clamp(1.6rem,2.8vw,2.35rem)] leading-[1.06] font-semibold tracking-[-0.032em] text-[var(--ink)] [text-wrap:balance]">
              Your words become{' '}
              <span className="text-[var(--muted)]">a clear complaint.</span>
            </h2>
          </div>

          <p className="max-w-sm text-xs leading-relaxed text-[var(--ink2)]">
            Key phrases from natural speech map automatically into structured
            civic fields alongside your street photo.
          </p>
        </div>

        {/* Split Screen: Transcript on Left -> Connector -> Structured Fields on Right */}
        <div
          ref={splitStageRef}
          className="mt-3 grid grid-cols-1 items-stretch gap-3 will-change-transform lg:grid-cols-12 lg:gap-4"
        >
          {/* Left: Voice Transcript with Highlighted Phrases */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-white p-3.5 shadow-[0_14px_36px_rgba(17,19,21,0.05)] sm:p-4 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-2">
                <span className="text-xs font-semibold text-[var(--ink)]">
                  Spoken transcript ({MULTILINGUAL_CONVERSATIONS[voiceLang].label})
                </span>
                <span className="font-mono-tabular text-[11px] font-medium text-[var(--teal-dark)]">
                  {revealedStep}/7 fields mapped
                </span>
              </div>

              <div className="mt-2.5 space-y-2">
                {turns
                  .filter((t) => t.speaker === 'citizen')
                  .map((turn, idx) => (
                    <div
                      key={turn.id}
                      className="rounded-xl border border-[var(--mint)] bg-[var(--mint-soft)]/55 p-2.5"
                    >
                      <span className="block text-[9.5px] font-semibold tracking-wider text-[var(--teal-dark)]">
                        CITIZEN STATEMENT {idx + 1}
                      </span>
                      <p className="mt-0.5 text-xs leading-snug font-medium text-[var(--ink)]">
                        &ldquo;{turn.text}&rdquo;
                      </p>
                      {turn.highlightToken && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {turn.highlightToken.split(' · ').map((tok) => (
                            <span
                              key={tok}
                              className="rounded-md border border-[var(--mint)] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[var(--teal-dark)]"
                            >
                              {tok}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>

            {/* Attached Photo Evidence Card */}
            <div
              className={`mt-2.5 flex items-center gap-3 rounded-xl border p-2 transition-all duration-300 ${
                revealedStep >= 6
                  ? 'border-[var(--teal)] bg-[var(--bg)] opacity-100'
                  : 'border-[var(--line)] bg-[var(--bg)] opacity-60'
              }`}
            >
              <img
                src={ASSETS.potholeCloseup}
                alt="Captured street pothole attached as complaint evidence"
                referrerPolicy="no-referrer"
                className="h-10 w-12 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0">
                <span className="block text-xs font-semibold text-[var(--ink)]">
                  {complaint.evidenceLabel}
                </span>
                <span className="block text-[10.5px] text-[var(--ink2)]">
                  Synced into complaint evidence slot
                </span>
              </div>
            </div>
          </div>

          {/* Center Connector Bridge (Desktop) */}
          <div
            aria-hidden="true"
            className="hidden flex-col items-center justify-center lg:col-span-1 lg:flex"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--mint)] bg-white text-[var(--teal-dark)] shadow-xs">
              <ArrowRight className="h-4 w-4" />
            </div>
            <div className="mt-2 h-16 w-px bg-gradient-to-b from-[var(--teal)] to-transparent" />
          </div>

          {/* Right: Structured Complaint Fields Populating Sequentially */}
          <div className="rounded-2xl border border-[var(--line)] bg-white p-3.5 shadow-[0_14px_36px_rgba(17,19,21,0.05)] sm:p-4 lg:col-span-6">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-2">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[var(--teal-dark)]" />
                <span className="text-xs font-semibold text-[var(--ink)]">
                  Structured complaint record
                </span>
              </div>
              <span className="rounded-md bg-[var(--paper)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink2)]">
                Auto-organised
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {fields.map((field, i) => {
                const active = i + 1 <= revealedStep;
                const isWide = field.key === 'description' || field.key === 'authority';
                return (
                  <div
                    key={field.key}
                    className={`rounded-xl border p-2 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                      isWide ? 'sm:col-span-2' : ''
                    } ${
                      active
                        ? 'translate-y-0 border-[var(--line)] bg-[var(--bg)] opacity-100'
                        : 'translate-y-2 border-dashed border-[var(--line)] bg-[var(--bg)]/50 opacity-35'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9.5px] font-semibold tracking-wider text-[var(--muted)]">
                        {field.label.toUpperCase()}
                      </span>
                      {active && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--teal-dark)]" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-snug font-semibold text-[var(--ink)]">
                      {field.value}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tidewell-Inspired Pile -> Rotating Arc Wheel Strip (Desktop >=900px) */}
        <div
          aria-hidden="true"
          className="relative mt-2.5 hidden h-[106px] w-full items-start justify-center overflow-hidden pt-1 lg:flex"
        >
          {WHEEL_CARDS.map((card, i) => (
            <div
              key={card.label}
              ref={(el) => {
                wheelCardRefs.current[i] = el;
              }}
              style={{ zIndex: 10 + i }}
              className="absolute top-0 left-1/2 -ml-[48px] w-[96px] overflow-hidden rounded-xl border border-white bg-white p-1 shadow-[0_10px_24px_rgba(17,19,21,0.1)] will-change-transform"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[var(--paper)]">
                <img
                  src={card.img}
                  alt=""
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: card.pos }}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="block truncate px-1 pt-1 text-center text-[9.5px] font-semibold text-[var(--ink)]">
                {card.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
