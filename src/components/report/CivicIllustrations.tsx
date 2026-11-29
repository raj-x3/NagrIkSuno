import { Check } from 'lucide-react';

/**
 * Real-photo civic visual compositions for /report (replacing cartoonish SVGs).
 */

export function CivicConfirmationIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[360px] overflow-hidden rounded-2xl border border-[var(--border)] bg-white p-2.5 shadow-[0_12px_36px_rgba(16,43,73,0.08)]">
      <div className="relative overflow-hidden rounded-xl">
        <img
          src="/assets/civic-confirm-real.jpg"
          alt=""
          aria-hidden="true"
          className="aspect-[4/3] w-full object-cover select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102B49]/25 via-transparent to-transparent"
        />
        <span
          aria-hidden="true"
          className="absolute right-3 bottom-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-[0_6px_18px_rgba(20,125,155,0.4)] ring-4 ring-white/85"
        >
          <Check className="h-5 w-5 stroke-[2.8]" />
        </span>
      </div>
    </div>
  );
}

export function SuccessLandscapeIllustration() {
  return (
    <div className="relative h-full w-full overflow-hidden select-none" aria-hidden="true">
      <img
        src="/assets/civic-confirm-real.jpg"
        alt=""
        className="h-full w-full object-cover object-[50%_58%] opacity-35 blur-[1px]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F4F8FD] via-[#F4F8FD]/70 to-[#F4F8FD]/25" />
    </div>
  );
}
