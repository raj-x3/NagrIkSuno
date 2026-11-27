import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp, Check, Sparkles } from 'lucide-react';
import { useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ASSETS, ComplaintFormState } from '../../lib/assets';

gsap.registerPlugin(ScrollTrigger);

interface SavedSectionProps {
  complaint: ComplaintFormState;
  confirmed: boolean;
  onOpenReportDemo: () => void;
}

export function SavedSection({
  complaint,
  confirmed,
  onOpenReportDemo,
}: SavedSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const receiptRef = useRef<HTMLDivElement | null>(null);
  const photoRef = useRef<HTMLImageElement | null>(null);
  const sealRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 88%',
          end: 'top 24%',
          scrub: 0.55,
        },
      });

      if (receiptRef.current) {
        tl.fromTo(
          receiptRef.current,
          { scale: 0.88, y: 36, clipPath: 'inset(8% 8% 8% 8% round 32px)' },
          { scale: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 24px)', ease: 'none' },
          0,
        );
      }

      if (photoRef.current) {
        tl.fromTo(
          photoRef.current,
          { scale: 1.2 },
          { scale: 1, ease: 'none' },
          0,
        );
      }

      if (sealRef.current) {
        tl.fromTo(
          sealRef.current,
          { scale: 0.72, rotate: -14 },
          { scale: 1, rotate: 0, ease: 'none' },
          0.15,
        );
      }

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      id="saved"
      ref={sectionRef}
      className="scroll-mt-24 border-t border-[var(--line)] bg-[var(--paper)] px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
      aria-label="Section 07: Your complaint is saved"
    >
      <div className="mx-auto max-w-[780px] text-center">
        <span className="font-mono-tabular text-xs font-semibold tracking-wider text-[var(--teal-dark)]">
          07 · SAVED RECORD
        </span>

        <h2 className="font-display mt-3 text-[clamp(2rem,3.8vw,3.3rem)] leading-[1.06] font-semibold tracking-[-0.032em] text-[var(--ink)] [text-wrap:balance]">
          Your voice{' '}
          <span className="text-[var(--muted)]">has been recorded.</span>
        </h2>

        <p className="mx-auto mt-3.5 max-w-lg text-[15px] leading-relaxed text-[var(--ink2)] sm:text-base">
          Your report is organised and kept in your NagrikSuno complaint history
          with photo evidence and clear neighbourhood context.
        </p>

        {/* Compact Saved-Report Receipt Card */}
        <div
          ref={receiptRef}
          className="mt-9 rounded-3xl border border-[var(--line)] bg-white p-6 text-left shadow-[0_24px_60px_rgba(17,19,21,0.07)] will-change-transform sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
            <div className="flex items-center gap-3.5">
              <div
                ref={sealRef}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--mint-soft)] text-[var(--teal-dark)] ring-4 ring-[var(--mint)]/35 will-change-transform"
              >
                <Check className="h-6 w-6" strokeWidth={2.5} />
              </div>
              <div>
                <span className="block text-xs font-semibold text-[var(--teal-dark)]">
                  {confirmed ? 'Confirmed by citizen · Saved' : 'Saved'}
                </span>
                <span className="font-display block text-lg font-semibold text-[var(--ink)]">
                  {complaint.category}
                </span>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="block text-[10.5px] font-semibold tracking-wider text-[var(--muted)]">
                PROTOTYPE REFERENCE
              </span>
              <span className="font-mono-tabular mt-0.5 inline-block rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold text-[var(--ink)]">
                NS-DEMO-0142
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[var(--line)] sm:w-44">
              <img
                ref={photoRef}
                src={ASSETS.potholeCloseup}
                alt="Saved complaint street evidence"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover will-change-transform"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-sm font-semibold text-[var(--ink)]">
                {complaint.title}
              </p>
              <p className="text-xs leading-relaxed text-[var(--ink2)]">
                {complaint.description}
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-1 pt-1 text-xs text-[var(--ink2)]">
                <span>
                  <strong className="font-semibold text-[var(--ink)]">Location:</strong>{' '}
                  {complaint.location}
                </span>
                <span>
                  <strong className="font-semibold text-[var(--ink)]">Landmark:</strong>{' '}
                  {complaint.landmark}
                </span>
                <span>
                  <strong className="font-semibold text-[var(--ink)]">Duration:</strong>{' '}
                  {complaint.duration}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-5 border-t border-[var(--line)] pt-4 text-[11.5px] leading-relaxed text-[var(--muted)]">
            Illustrative NagrikSuno prototype receipt (NS-DEMO-0142) for user
            tracking — not an official government registration number.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenReportDemo}
            className="btn-press inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--ink)] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[#23272B]"
          >
            <Sparkles className="h-4 w-4 text-[var(--mint)]" />
            <span>Try interactive demo</span>
          </button>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="btn-press inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[var(--line)] bg-white px-5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--ink)]/30"
          >
            <ArrowUp className="h-4 w-4 text-[var(--teal-dark)]" />
            <span>Back to NagrikSuno</span>
          </button>
        </div>
      </div>
    </section>
  );
}
