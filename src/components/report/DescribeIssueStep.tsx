import {
  Camera,
  CheckCircle2,
  ChevronRight,
  Keyboard,
  Loader2,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useRef, type ChangeEvent } from 'react';
import type {
  ComplaintFields,
  ConversationHistoryItem,
} from '../../../shared/complaintSchema';
import {
  ENABLED_LANGUAGES,
  type EnabledLanguageCode,
} from '../../../shared/languages';
import { useI18n } from '../../i18n';

interface DescribeIssueStepProps {
  isProcessing: boolean;
  speechSupported: boolean;
  listening: boolean;
  speaking: boolean;
  interimTranscript: string;
  audioLevels: number[];
  ttsUnavailable: boolean;
  voiceOutputEnabled: boolean;
  onToggleVoiceOutput: () => void;
  onReplayVoice: () => void;
  onToggleMic: () => void;
  assistantMessage: string;
  history: ConversationHistoryItem[];
  fields: ComplaintFields;
  inputText: string;
  onChangeInputText: (next: string) => void;
  showTypeInput: boolean;
  onToggleTypeInput: () => void;
  onSubmitText: () => void;
  photoFile: File | null;
  photoPreviewUrl: string | null;
  onPhotoChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: () => void;
  onProceedToReview: () => void;
}

const SYMMETRIC_BAR_WEIGHTS = [0.22, 0.36, 0.55, 0.78, 0.95, 0.65, 0.42, 0.7, 0.48, 0.28];

export function DescribeIssueStep({
  isProcessing,
  speechSupported,
  listening,
  speaking,
  interimTranscript,
  audioLevels,
  ttsUnavailable,
  voiceOutputEnabled,
  onToggleVoiceOutput,
  onReplayVoice,
  onToggleMic,
  assistantMessage,
  history,
  fields,
  inputText,
  onChangeInputText,
  showTypeInput,
  onToggleTypeInput,
  onSubmitText,
  photoPreviewUrl,
  onPhotoChange,
  onRemovePhoto,
  onProceedToReview,
}: DescribeIssueStepProps) {
  const {
    languageRoles,
    setSpeechInputLanguage,
    dict,
  } = useI18n();
  const copy = dict.reportModal;
  const pageCopy = dict.reportPage;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasCategory = Boolean(fields.title.trim() || fields.category !== 'other');
  const canJumpToReview = Boolean(
    fields.title.trim() && fields.location.trim() && fields.description.trim(),
  );

  const collectedRows = [
    {
      key: 'category',
      label: copy.fieldCategory,
      value: hasCategory ? dict.categories[fields.category] : '',
      emptyLabel: pageCopy.emptyValueLabel,
    },
    {
      key: 'location',
      label: copy.fieldLocation,
      value: fields.location,
      emptyLabel: pageCopy.emptyValueLabel,
    },
    {
      key: 'duration',
      label: copy.fieldDuration,
      value: fields.duration,
      emptyLabel: pageCopy.emptyValueLabel,
    },
  ];

  const renderWaveBars = (reverse = false) => {
    const weights = reverse ? [...SYMMETRIC_BAR_WEIGHTS].reverse() : SYMMETRIC_BAR_WEIGHTS;
    return (
      <div aria-hidden="true" className="hidden items-center gap-[3.5px] sm:flex">
        {weights.map((w, i) => {
          const liveLevel = listening ? audioLevels[i % audioLevels.length] ?? w : w * 0.45;
          const heightPx = Math.max(8, Math.round((listening ? liveLevel : w * 0.72) * 38));
          return (
            <span
              key={i}
              style={{
                height: `${heightPx}px`,
                transition: 'height 80ms ease-out',
              }}
              className={`w-[3px] rounded-full ${
                listening ? 'bg-[var(--primary)]' : 'bg-[#94C4D6]'
              }`}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
      {/* Left Panel: Voice-First Workspace with Symmetrical Soundwave & Mic */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-gradient-to-b from-[#EDF5FC] to-[#E5F1FB] px-6 py-8 shadow-[0_8px_30px_rgba(16,43,73,0.04)] sm:px-9 sm:py-10 lg:col-span-8">
        {/* Subtle Speech Input Language Pill */}
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white/85 px-3 py-1 text-[11px] text-[var(--text-secondary)]">
          <span>{copy.speakingLanguageLabel}:</span>
          {ENABLED_LANGUAGES.map((lang) => {
            const active = languageRoles.speechInputLanguage === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => setSpeechInputLanguage(lang.code as EnabledLanguageCode)}
                className={`rounded-full px-2 py-0.5 font-medium transition-colors ${
                  active
                    ? 'bg-[var(--primary)] font-semibold text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {lang.nativeName}
              </button>
            );
          })}
        </div>

        {/* Symmetrical Soundwave + Dominant Microphone */}
        <div className="my-2 flex items-center justify-center gap-5 sm:gap-7">
          {renderWaveBars(true)}

          {isProcessing ? (
            <div className="flex h-[104px] w-[104px] items-center justify-center rounded-full bg-white/75 shadow-[0_0_0_12px_rgba(20,125,155,0.08)]">
              <Loader2 className="h-10 w-10 animate-spin text-[var(--primary)]" />
            </div>
          ) : (
            <div className="relative flex h-[116px] w-[116px] items-center justify-center">
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-full border border-[var(--primary)]/20 bg-white/70 ${
                  listening ? 'civic-recording-ring' : 'mic-breathe'
                }`}
              />
              <button
                type="button"
                disabled={!speechSupported && !listening}
                onClick={onToggleMic}
                aria-label={listening ? copy.micStop : copy.tapToSpeak}
                className={`btn-press relative z-10 flex h-[86px] w-[86px] items-center justify-center rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)] ${
                  listening
                    ? 'bg-[var(--primary-hover)] text-white shadow-[0_8px_28px_rgba(20,125,155,0.4)]'
                    : 'bg-[var(--primary)] text-white shadow-[0_10px_26px_rgba(20,125,155,0.32)] hover:bg-[var(--primary-hover)]'
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                {listening ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
              </button>
            </div>
          )}

          {renderWaveBars(false)}
        </div>

        {/* Status Text */}
        <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
          {isProcessing
            ? copy.processingTitle
            : listening
              ? pageCopy.listeningSpeakNow
              : copy.tapToSpeak}
        </p>

        {speaking && !listening && !isProcessing && (
          <div className="mt-2 flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-medium text-[var(--primary)]">
            <Volume2 className="h-3.5 w-3.5" />
            <span>{copy.micSpeaking}</span>
          </div>
        )}

        {/* Interim Live Transcript */}
        {listening && interimTranscript && (
          <div className="mt-4 w-full max-w-lg rounded-xl border border-[var(--border)] bg-white/95 px-4 py-2.5 text-center text-sm italic text-[var(--text-primary)]">
            &ldquo;{interimTranscript}&rdquo;
          </div>
        )}

        {/* Assistant Reply Strip */}
        {history.length > 0 && !isProcessing && (
          <div className="mt-4 w-full max-w-lg rounded-xl border border-[var(--border)] bg-white/95 px-4 py-3 text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold tracking-wider text-[var(--primary)] uppercase">
                NagrikSuno
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onReplayVoice}
                  className="text-[11px] font-semibold text-[var(--primary)] hover:underline"
                >
                  {copy.replayVoice}
                </button>
                <button
                  type="button"
                  onClick={onToggleVoiceOutput}
                  aria-label={voiceOutputEnabled ? copy.micMuteReply : copy.micSpeakReply}
                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {voiceOutputEnabled ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
            <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--text-primary)]">
              {assistantMessage}
            </p>
            {ttsUnavailable && (
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                {copy.ttsVoiceUnavailable}
              </p>
            )}
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={onPhotoChange}
          className="hidden"
        />

        {/* Secondary Actions: Type instead / Add photo */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTypeInput}
            className={`btn-press inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              showTypeInput
                ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                : 'border-[var(--border-strong)] bg-white/90 text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Keyboard className="h-3.5 w-3.5" />
            <span>{showTypeInput ? copy.hideTextInput : copy.typeInstead}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-white/90 px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--text-primary)]"
          >
            <Camera className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>{photoPreviewUrl ? pageCopy.photoReplace : pageCopy.addPhotoShort}</span>
          </button>
        </div>

        {/* Collapsible Text Input */}
        {showTypeInput && (
          <div className="mt-4 w-full max-w-lg space-y-2.5 rounded-xl border border-[var(--border)] bg-white p-3.5">
            <textarea
              rows={3}
              disabled={isProcessing}
              value={inputText}
              onChange={(e) => onChangeInputText(e.target.value)}
              placeholder={copy.transcriptPlaceholder}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <div className="flex justify-end">
              <button
                type="button"
                disabled={!inputText.trim() || isProcessing}
                onClick={onSubmitText}
                className="btn-press inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--primary-hover)] disabled:opacity-45"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{copy.sendToAi}</span>
              </button>
            </div>
          </div>
        )}

        {!speechSupported && (
          <p className="mt-3 text-center text-[11px] text-[var(--text-muted)]">
            {copy.micUnsupported}
          </p>
        )}
      </div>

      {/* Right Panel: White Extracted Information Card with Green Checkmark Bullets & Photo */}
      <aside className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[0_8px_28px_rgba(16,43,73,0.04)] sm:p-6 lg:col-span-4">
        <div>
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
            {pageCopy.collectedInfoTitle}
          </h3>

          <ul className="mt-4 space-y-3.5">
            {collectedRows.map((row) => {
              const hasValue = Boolean(row.value);
              return (
                <li key={row.key} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      hasValue ? 'text-[var(--success)]' : 'text-[var(--border-strong)]'
                    }`}
                  />
                  <div className="min-w-0 text-[13px] leading-snug">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {row.label}:{' '}
                    </span>
                    <span
                      className={
                        hasValue
                          ? 'font-medium text-[var(--text-secondary)]'
                          : 'text-[var(--text-muted)]'
                      }
                    >
                      {hasValue ? row.value : row.emptyLabel}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Photo Preview inside the right card when attached */}
          {photoPreviewUrl && (
            <div className="mt-4 space-y-2">
              <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                <img
                  src={photoPreviewUrl}
                  alt={copy.attachedEvidenceAlt}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-[var(--success)]">
                  {pageCopy.photoAttachedBadge}
                </span>
                <button
                  type="button"
                  onClick={onRemovePhoto}
                  className="font-semibold text-[var(--danger)] hover:underline"
                >
                  {copy.photoRemove}
                </button>
              </div>
            </div>
          )}
        </div>

        {canJumpToReview && (
          <button
            type="button"
            onClick={onProceedToReview}
            className="btn-press mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs hover:bg-[var(--primary-hover)]"
          >
            <span>{copy.reviewDraftBtn}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </aside>
    </div>
  );
}
