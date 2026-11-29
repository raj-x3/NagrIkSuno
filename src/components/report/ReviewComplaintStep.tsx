import { ArrowLeft, ArrowRight, Camera, Pencil, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import {
  COMPLAINT_CATEGORIES,
  type ComplaintFields,
} from '../../../shared/complaintSchema';
import {
  ENABLED_LANGUAGES,
  type EnabledLanguageCode,
} from '../../../shared/languages';
import { useI18n } from '../../i18n';

interface ReviewComplaintStepProps {
  fields: ComplaintFields;
  onChangeFields: (next: ComplaintFields) => void;
  documentLanguage: EnabledLanguageCode;
  onChangeDocumentLanguage: (code: EnabledLanguageCode) => void;
  photoPreviewUrl: string | null;
  onPhotoChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: () => void;
  fieldsRevealed: boolean;
  onBackToDescribe: () => void;
  onContinueToSubmit: () => void;
}

export function ReviewComplaintStep({
  fields,
  onChangeFields,
  documentLanguage,
  onChangeDocumentLanguage,
  photoPreviewUrl,
  onPhotoChange,
  onRemovePhoto,
  fieldsRevealed,
  onBackToDescribe,
  onContinueToSubmit,
}: ReviewComplaintStepProps) {
  const { dict } = useI18n();
  const copy = dict.reportModal;
  const pageCopy = dict.reportPage;
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  type FieldDef = {
    label: string;
    key: keyof ComplaintFields;
    multiline?: boolean;
    required?: boolean;
  };

  const detailFields: FieldDef[] = [
    { label: copy.fieldTitle, key: 'title', required: true },
    { label: copy.fieldLocation, key: 'location', required: true },
    { label: copy.fieldLandmark, key: 'landmark' },
    { label: copy.fieldDuration, key: 'duration' },
    { label: copy.fieldDescription, key: 'description', multiline: true, required: true },
    { label: copy.fieldAuthority, key: 'authoritySuggestion' },
  ];

  return (
    <div className="mx-auto max-w-[860px] space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={onPhotoChange}
        className="hidden"
      />

      {/* Unified Centered Review Card */}
      <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[0_8px_28px_rgba(16,43,73,0.05)] sm:p-7">
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          {/* Left: Photo Preview */}
          <div className="w-full shrink-0 md:w-52">
            {photoPreviewUrl ? (
              <div className="space-y-2.5">
                <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                  <img
                    src={photoPreviewUrl}
                    alt={copy.attachedEvidenceAlt}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-press inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--primary)]"
                  >
                    <Camera className="h-3 w-3 text-[var(--primary)]" />
                    <span>{pageCopy.photoReplace}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onRemovePhoto}
                    aria-label={copy.photoRemove}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg)] px-4 py-7 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--pale-icon)] text-[var(--primary)]">
                  <Camera className="h-4.5 w-4.5" />
                </div>
                <p className="mt-2.5 text-[11px] text-[var(--text-muted)]">
                  {pageCopy.noPhotoAttached}
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-press mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[var(--primary)] hover:border-[var(--primary)]"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>{pageCopy.addPhotographBtn}</span>
                </button>
              </div>
            )}
          </div>

          {/* Right: Structured Details + Top-Right Edit Pill */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
              <span className="inline-block rounded-full bg-[var(--surface-blue)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">
                {dict.categories[fields.category]}
              </span>
              <button
                type="button"
                onClick={() => setIsEditing((v) => !v)}
                className={`btn-press inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  isEditing
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                    : 'border-[var(--border-strong)] bg-[var(--surface-blue)]/60 text-[var(--primary)] hover:bg-[var(--surface-blue)]'
                }`}
              >
                <Pencil className="h-3 w-3" />
                <span>{isEditing ? dict.story.review.doneEditing : pageCopy.editBtn}</span>
              </button>
            </div>

            {isEditing && (
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {dict.languageSelector.documentLanguageLabel}
                </span>
                <div className="inline-flex rounded-lg border border-[var(--border)] bg-white p-0.5">
                  {ENABLED_LANGUAGES.map((lang) => {
                    const active = documentLanguage === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => onChangeDocumentLanguage(lang.code)}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[var(--primary)] text-white'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {lang.nativeName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <dl className="mt-2 divide-y divide-[var(--border)]/75">
              {isEditing && (
                <div className="grid grid-cols-1 gap-1.5 py-2.5 sm:grid-cols-12 sm:items-center sm:gap-3">
                  <dt className="text-xs font-medium text-[var(--text-muted)] sm:col-span-4">
                    {copy.fieldCategory}
                  </dt>
                  <dd className="sm:col-span-8">
                    <select
                      value={fields.category}
                      onChange={(e) =>
                        onChangeFields({
                          ...fields,
                          category: e.target.value as ComplaintFields['category'],
                        })
                      }
                      className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--primary)] focus:bg-white focus:outline-none"
                    >
                      {COMPLAINT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {dict.categories[cat]}
                        </option>
                      ))}
                    </select>
                  </dd>
                </div>
              )}

              {detailFields.map((fd, idx) => {
                const val = fields[fd.key] as string;
                const isMissing = fd.required && !val.trim();
                return (
                  <div
                    key={fd.key}
                    className={`grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-12 sm:items-start sm:gap-3 field-reveal ${
                      fieldsRevealed ? 'is-revealed' : ''
                    }`}
                    style={{ animationDelay: `${idx * 0.04}s` }}
                  >
                    <dt className="pt-0.5 text-[12.5px] font-medium text-[var(--text-muted)] sm:col-span-4">
                      {fd.label}
                      {isEditing && fd.required ? ' *' : ''}
                    </dt>
                    <dd className="sm:col-span-8">
                      {isEditing ? (
                        fd.multiline ? (
                          <textarea
                            rows={3}
                            value={val}
                            onChange={(e) =>
                              onChangeFields({ ...fields, [fd.key]: e.target.value })
                            }
                            className={`w-full rounded-lg border bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:bg-white focus:outline-none ${
                              isMissing ? 'border-[var(--danger)]' : 'border-[var(--border-strong)]'
                            }`}
                          />
                        ) : (
                          <input
                            type="text"
                            value={val}
                            onChange={(e) =>
                              onChangeFields({ ...fields, [fd.key]: e.target.value })
                            }
                            className={`w-full rounded-lg border bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:bg-white focus:outline-none ${
                              isMissing ? 'border-[var(--danger)]' : 'border-[var(--border-strong)]'
                            }`}
                          />
                        )
                      ) : (
                        <span
                          className={`block text-[13.5px] leading-relaxed ${
                            val.trim()
                              ? 'font-medium text-[var(--text-primary)]'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {val.trim() || pageCopy.missingFieldTag}
                        </span>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToDescribe}
          className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-white px-5 text-[13px] font-semibold text-[var(--text-primary)] hover:border-[var(--primary)] hover:bg-[var(--surface-blue)]/40"
        >
          <ArrowLeft className="h-4 w-4 text-[var(--primary)]" />
          <span>{pageCopy.goBackBtn}</span>
        </button>

        <button
          type="button"
          onClick={onContinueToSubmit}
          className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--primary)] px-6 text-[13px] font-semibold text-white shadow-xs hover:bg-[var(--primary-hover)]"
        >
          <span>{pageCopy.continueFinalReviewBtn}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
