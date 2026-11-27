import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Pencil, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ASSETS, ComplaintFormState } from '../../lib/assets';

gsap.registerPlugin(ScrollTrigger);

interface ReviewSectionProps {
  complaint: ComplaintFormState;
  confirmed: boolean;
  onUpdateComplaint: (next: ComplaintFormState) => void;
  onConfirmComplaint: () => void;
}

export function ReviewSection({
  complaint,
  confirmed,
  onUpdateComplaint,
  onConfirmComplaint,
}: ReviewSectionProps) {
  const [editing, setEditing] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current || !cardRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 86%',
          end: 'top 24%',
          scrub: 0.55,
        },
      });

      tl.fromTo(
        cardRef.current,
        {
          scale: 0.9,
          y: 36,
          clipPath: 'inset(7% 5% 7% 5% round 32px)',
        },
        {
          scale: 1,
          y: 0,
          clipPath: 'inset(0% 0% 0% 0% round 24px)',
          ease: 'none',
        },
        0,
      );

      tl.fromTo(
        '.review-field-box',
        { y: 18, scale: 0.95, opacity: 0.35 },
        { y: 0, scale: 1, opacity: 1, stagger: 0.06, ease: 'none' },
        0.1,
      );

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  const handleConfirm = () => {
    setEditing(false);
    onConfirmComplaint();
    document.getElementById('saved')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="review"
      ref={sectionRef}
      className="scroll-mt-24 border-t border-[var(--line)] bg-[var(--white)] px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
      aria-label="Section 06: Review before saving"
    >
      <div className="mx-auto max-w-[1040px]">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono-tabular text-xs font-semibold tracking-wider text-[var(--teal-dark)]">
            06 · REVIEW BEFORE SAVING
          </span>
          <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.15rem)] leading-[1.06] font-semibold tracking-[-0.032em] text-[var(--ink)] [text-wrap:balance]">
            Every detail.{' '}
            <span className="text-[var(--muted)]">Checked by you.</span>
          </h2>
          <p className="mt-3.5 text-[15px] leading-relaxed text-[var(--ink2)] sm:text-base">
            Nothing is recorded without your approval. Read back the structured
            complaint, edit any word directly, and confirm when you&apos;re ready.
          </p>
        </div>

        {/* Review Document Card with Scrubbed Unfold */}
        <div
          ref={cardRef}
          className="mt-10 rounded-3xl border border-[var(--line)] bg-[var(--bg)] p-5 shadow-[0_22px_58px_rgba(17,19,21,0.06)] will-change-transform sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
            <div>
              <span className="block text-[11px] font-semibold tracking-wider text-[var(--teal-dark)]">
                CITIZEN REVIEW DOCUMENT
              </span>
              <h3 className="font-display mt-0.5 text-lg font-semibold text-[var(--ink)] sm:text-xl">
                {complaint.title}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              {confirmed && (
                <span className="rounded-md bg-[var(--mint-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--teal-dark)]">
                  Confirmed
                </span>
              )}
              <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                className="btn-press inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]/30"
              >
                {editing ? (
                  <>
                    <X className="h-3.5 w-3.5" />
                    <span>Done editing</span>
                  </>
                ) : (
                  <>
                    <Pencil className="h-3.5 w-3.5 text-[var(--teal-dark)]" />
                    <span>Edit information</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {!editing ? (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-8">
                <div className="review-field-box rounded-2xl border border-[var(--line)] bg-white p-3.5">
                  <span className="block text-[10.5px] font-semibold tracking-wider text-[var(--muted)]">
                    CATEGORY
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-[var(--ink)]">
                    {complaint.category}
                  </span>
                </div>

                <div className="review-field-box rounded-2xl border border-[var(--line)] bg-white p-3.5">
                  <span className="block text-[10.5px] font-semibold tracking-wider text-[var(--muted)]">
                    DURATION
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-[var(--ink)]">
                    {complaint.duration}
                  </span>
                </div>

                <div className="review-field-box rounded-2xl border border-[var(--line)] bg-white p-3.5">
                  <span className="block text-[10.5px] font-semibold tracking-wider text-[var(--muted)]">
                    LOCATION
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-[var(--ink)]">
                    {complaint.location}
                  </span>
                </div>

                <div className="review-field-box rounded-2xl border border-[var(--line)] bg-white p-3.5">
                  <span className="block text-[10.5px] font-semibold tracking-wider text-[var(--muted)]">
                    NEAREST LANDMARK
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-[var(--ink)]">
                    {complaint.landmark}
                  </span>
                </div>

                <div className="review-field-box rounded-2xl border border-[var(--line)] bg-white p-3.5 sm:col-span-2">
                  <span className="block text-[10.5px] font-semibold tracking-wider text-[var(--muted)]">
                    DESCRIPTION
                  </span>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--ink)]">
                    {complaint.description}
                  </p>
                </div>

                <div className="review-field-box rounded-2xl border border-[var(--line)] bg-white p-3.5 sm:col-span-2">
                  <span className="block text-[10.5px] font-semibold tracking-wider text-[var(--muted)]">
                    SUGGESTED AUTHORITY
                  </span>
                  <span className="mt-1 block text-sm font-medium text-[var(--ink)]">
                    {complaint.authority}
                  </span>
                </div>
              </div>

              {/* Evidence Photo Panel */}
              <div className="review-field-box flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-white p-3.5 md:col-span-4">
                <div>
                  <span className="block text-[10.5px] font-semibold tracking-wider text-[var(--muted)]">
                    ATTACHED EVIDENCE
                  </span>
                  <div className="mt-2.5 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--paper)]">
                    <img
                      src={ASSETS.potholeCloseup}
                      alt="Attached street pothole evidence"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                </div>
                <p className="mt-3 text-xs font-medium text-[var(--ink2)]">
                  {complaint.evidenceLabel}
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-[11px] font-semibold text-[var(--ink2)]">
                  Complaint title
                </span>
                <input
                  type="text"
                  value={complaint.title}
                  onChange={(e) =>
                    onUpdateComplaint({ ...complaint, title: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold text-[var(--ink2)]">
                  Category
                </span>
                <input
                  type="text"
                  value={complaint.category}
                  onChange={(e) =>
                    onUpdateComplaint({ ...complaint, category: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold text-[var(--ink2)]">
                  Duration
                </span>
                <input
                  type="text"
                  value={complaint.duration}
                  onChange={(e) =>
                    onUpdateComplaint({ ...complaint, duration: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold text-[var(--ink2)]">
                  Location
                </span>
                <input
                  type="text"
                  value={complaint.location}
                  onChange={(e) =>
                    onUpdateComplaint({ ...complaint, location: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold text-[var(--ink2)]">
                  Nearest landmark
                </span>
                <input
                  type="text"
                  value={complaint.landmark}
                  onChange={(e) =>
                    onUpdateComplaint({ ...complaint, landmark: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-[11px] font-semibold text-[var(--ink2)]">
                  Description
                </span>
                <textarea
                  rows={2}
                  value={complaint.description}
                  onChange={(e) =>
                    onUpdateComplaint({ ...complaint, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                />
              </label>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-5">
            <p className="text-xs text-[var(--ink2)]">
              Changes made here reflect immediately in your saved record below.
            </p>

            <button
              type="button"
              onClick={handleConfirm}
              className="btn-press inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--ink)] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[#23272B]"
            >
              <Check className="h-4 w-4 text-[var(--mint)]" />
              <span>Confirm details</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
