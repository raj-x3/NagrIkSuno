import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Home,
  Info,
  List,
  Loader2,
  Plus,
  Send,
  Tag,
} from 'lucide-react';
import { useState } from 'react';
import type {
  ComplaintFields,
  SavedComplaintRecord,
} from '../../../shared/complaintSchema';
import { useI18n } from '../../i18n';
import {
  CivicConfirmationIllustration,
  SuccessLandscapeIllustration,
} from './CivicIllustrations';

interface SubmitComplaintStepProps {
  fields: ComplaintFields;
  photoPreviewUrl: string | null;
  isSaving: boolean;
  isUploadingPhoto: boolean;
  savedRecord: SavedComplaintRecord | null;
  onBackToEdit: () => void;
  onConfirmSubmit: () => void;
  onResetNewReport: () => void;
  onOpenMyReports: () => void;
  onNavigateHome: () => void;
}

export function SubmitComplaintStep({
  fields,
  photoPreviewUrl,
  isSaving,
  isUploadingPhoto,
  savedRecord,
  onBackToEdit,
  onConfirmSubmit,
  onResetNewReport,
  onOpenMyReports,
  onNavigateHome,
}: SubmitComplaintStepProps) {
  const { dict, formatDateTime } = useI18n();
  const copy = dict.reportModal;
  const pageCopy = dict.reportPage;
  const [copied, setCopied] = useState(false);

  const handleCopyRef = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  /* =========================================================================
     SCREEN 4 — SUCCESS RECEIPT
     ========================================================================= */
  if (savedRecord) {
    const formattedSavedTime = savedRecord.confirmed_at
      ? formatDateTime(savedRecord.confirmed_at)
      : formatDateTime(new Date());
    const categoryLabel =
      dict.categories[savedRecord.category || fields.category] ||
      savedRecord.category ||
      fields.category;

    return (
      <div className="relative flex min-h-[calc(100vh-60px)] flex-col justify-between overflow-hidden">
        <main className="relative z-10 mx-auto w-full max-w-[640px] px-4 pt-10 pb-8 text-center sm:px-6 sm:pt-14">
          {/* Celebratory Green Checkmark */}
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute -top-2 -left-3 h-2.5 w-1 rotate-[-32deg] rounded-full bg-[var(--success)]/50"
            />
            <span
              aria-hidden="true"
              className="absolute -top-2 -right-3 h-2.5 w-1 rotate-[32deg] rounded-full bg-[var(--primary)]/50"
            />
            <span
              aria-hidden="true"
              className="absolute top-6 -left-5 h-1 w-2.5 rounded-full bg-[var(--primary)]/40"
            />
            <span
              aria-hidden="true"
              className="absolute top-6 -right-5 h-1 w-2.5 rounded-full bg-[var(--success)]/40"
            />
            <div className="check-scale-in flex h-16 w-16 items-center justify-center rounded-full bg-[var(--success)] text-white shadow-[0_12px_28px_rgba(49,167,121,0.28)]">
              <Check className="h-8 w-8 stroke-[3]" />
            </div>
          </div>

          <h1 className="font-display mt-5 text-[26px] leading-[1.2] font-bold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[32px]">
            {pageCopy.successHeading}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
            {pageCopy.successSubheading}
          </p>

          {/* Reference Number Pill */}
          <div className="mx-auto mt-6 max-w-md rounded-2xl border border-[var(--success)]/30 bg-[var(--success-soft)] px-6 py-4 shadow-xs">
            <span className="block text-[11px] font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
              {copy.savedRefLabel}
            </span>
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-3">
              <span className="font-mono-tabular text-2xl font-bold tracking-wider text-[var(--text-primary)] sm:text-[28px]">
                {savedRecord.reference_code}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyRef(savedRecord.reference_code)}
                aria-label={pageCopy.copyReferenceAria}
                className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--success)]/30 bg-white px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--success)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--success)]" />
                    <span className="text-[var(--success)]">{pageCopy.copiedFeedback}</span>
                  </>
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                )}
              </button>
            </div>
          </div>

          {/* Submission Metadata Card */}
          <div className="mx-auto mt-4 grid max-w-lg grid-cols-1 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-white px-5 py-3.5 text-left shadow-xs sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="flex items-center gap-3 pb-2.5 sm:pr-4 sm:pb-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--pale-icon)] text-[var(--primary)]">
                <Calendar className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <span className="block text-[10.5px] font-medium text-[var(--text-muted)]">
                  {pageCopy.submittedOnLabel}
                </span>
                <span className="mt-0.5 block text-xs font-semibold text-[var(--text-primary)]">
                  {formattedSavedTime}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2.5 sm:pt-0 sm:pl-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--pale-icon)] text-[var(--primary)]">
                <Tag className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <span className="block text-[10.5px] font-medium text-[var(--text-muted)]">
                  {copy.fieldCategory}
                </span>
                <span className="mt-0.5 block text-xs font-semibold text-[var(--text-primary)]">
                  {categoryLabel}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-3.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
            {copy.officialDisclaimer}
          </p>

          {/* Two Main Action Buttons + Centered Home Link */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenMyReports}
              className="btn-press inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-white px-5 text-[13px] font-semibold text-[var(--text-primary)] hover:border-[var(--primary)] hover:bg-[var(--surface-blue)]/50"
            >
              <List className="h-4 w-4 text-[var(--primary)]" />
              <span>{pageCopy.myComplaints}</span>
            </button>

            <button
              type="button"
              onClick={onResetNewReport}
              className="btn-press inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-[13px] font-semibold text-white shadow-xs hover:bg-[var(--primary-hover)]"
            >
              <Plus className="h-4 w-4" />
              <span>{copy.tryAnother}</span>
            </button>
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--primary)]"
            >
              <Home className="h-3.5 w-3.5" />
              <span>{pageCopy.backToHome}</span>
            </button>
          </div>
        </main>

        {/* Bottom Civic Landscape Illustration */}
        <div className="pointer-events-none h-[110px] w-full overflow-hidden sm:h-[150px]">
          <SuccessLandscapeIllustration />
        </div>
      </div>
    );
  }

  /* =========================================================================
     SCREEN 3 — FINAL CONFIRMATION
     ========================================================================= */
  const summaryRows = [
    { label: copy.fieldTitle, value: fields.title },
    { label: copy.fieldCategory, value: dict.categories[fields.category] },
    { label: copy.fieldLocation, value: fields.location },
    ...(fields.authoritySuggestion
      ? [{ label: copy.fieldAuthority, value: fields.authoritySuggestion }]
      : []),
    ...(fields.duration ? [{ label: copy.fieldDuration, value: fields.duration }] : []),
  ];

  return (
    <div className="mx-auto grid max-w-[920px] grid-cols-1 items-center gap-8 lg:grid-cols-12">
      {/* Left: Complaint Document Card + Informational Banner + Actions */}
      <div className="space-y-5 lg:col-span-7">
        <div className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-[0_8px_28px_rgba(16,43,73,0.05)] sm:p-7">
          <div className="flex items-center gap-3 border-b border-[var(--border)] pb-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--success)] text-white">
              <Check className="h-4.5 w-4.5 stroke-[2.5]" />
            </span>
            <h2 className="font-display text-[17px] font-semibold text-[var(--text-primary)] sm:text-[19px]">
              {pageCopy.complaintInfoHeading}
            </h2>
          </div>

          <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start">
            <dl className="min-w-0 flex-1 divide-y divide-[var(--border)]/80">
              {summaryRows.map(({ label, value }) => (
                <div
                  key={label}
                  className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-12 sm:gap-3"
                >
                  <dt className="text-[12.5px] font-medium text-[var(--text-muted)] sm:col-span-4">
                    {label}
                  </dt>
                  <dd className="text-[13.5px] font-semibold text-[var(--text-primary)] sm:col-span-8">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            {photoPreviewUrl && (
              <div className="shrink-0 sm:w-36">
                <img
                  src={photoPreviewUrl}
                  alt={copy.attachedEvidenceAlt}
                  className="aspect-[4/3] w-full rounded-xl border border-[var(--border)] object-cover"
                />
              </div>
            )}
          </div>
        </div>

        {/* Soft Green Informational Notice */}
        <div className="flex items-center gap-3 rounded-xl border border-[var(--success)]/25 bg-[var(--success-soft)] px-4 py-3 text-[13px] text-[var(--text-primary)]">
          <Info className="h-4.5 w-4.5 shrink-0 text-[var(--success)]" />
          <span>{pageCopy.referenceNoticeBanner}</span>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={isSaving}
            onClick={onBackToEdit}
            className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-white px-5 text-[13px] font-semibold text-[var(--text-primary)] hover:border-[var(--primary)] hover:bg-[var(--surface-blue)]/40 disabled:opacity-50"
          >
            <ArrowLeft className="h-4 w-4 text-[var(--primary)]" />
            <span>{pageCopy.editComplaintBtn}</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={onConfirmSubmit}
            className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--primary)] px-6 text-[13px] font-semibold text-white shadow-xs hover:bg-[var(--primary-hover)] disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>
              {isUploadingPhoto
                ? pageCopy.photoUploading
                : isSaving
                  ? pageCopy.submittingBtn
                  : pageCopy.submitComplaintBtn}
            </span>
          </button>
        </div>
      </div>

      {/* Right: Civic Confirmation Illustration */}
      <div className="hidden justify-center lg:col-span-5 lg:flex">
        <CivicConfirmationIllustration />
      </div>
    </div>
  );
}
