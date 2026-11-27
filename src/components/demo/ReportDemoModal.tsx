import {
  Camera,
  Check,
  CheckCircle2,
  History,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  COMPLAINT_CATEGORIES,
  type AiTurnResponse,
  type AppLanguage,
  type ComplaintCategoryValue,
  type ComplaintFields,
  type ConversationHistoryItem,
  type SavedComplaintRecord,
} from '../../../shared/complaintSchema';
import { useSpeechAssistant } from '../../hooks/useSpeechAssistant';
import type { CivicCategory } from '../../lib/assets';
import { REPORT_COPY } from '../../lib/i18n';
import {
  ensureAnonymousSession,
  isSupabaseClientConfigured,
  uploadEvidencePhoto,
} from '../../lib/supabase';

interface ReportDemoModalProps {
  isOpen: boolean;
  initialCategory?: CivicCategory | null;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  onClose: () => void;
}

const EMPTY_FIELDS: ComplaintFields = {
  category: 'other',
  title: '',
  location: '',
  landmark: '',
  duration: '',
  description: '',
  authoritySuggestion: '',
};

function mapCivicCategoryToValue(cat?: CivicCategory | null): ComplaintCategoryValue {
  if (!cat) return 'other';
  switch (cat.id) {
    case 'roads':
      return 'road damage';
    case 'garbage':
      return 'garbage';
    case 'water':
      return 'water supply';
    case 'drainage':
      return 'drainage';
    case 'streetlights':
      return 'streetlight';
    case 'facilities':
      return 'public facility';
    default:
      return 'other';
  }
}

export function ReportDemoModal({
  isOpen,
  initialCategory,
  language,
  onChangeLanguage,
  onClose,
}: ReportDemoModalProps) {
  const copy = REPORT_COPY[language];
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new');
  const [step, setStep] = useState<'compose' | 'processing' | 'review' | 'saved'>(
    'compose',
  );

  const [fields, setFields] = useState<ComplaintFields>(() => ({
    ...EMPTY_FIELDS,
    category: mapCivicCategoryToValue(initialCategory),
  }));
  const [inputText, setInputText] = useState('');
  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [assistantMessage, setAssistantMessage] = useState<string>(
    REPORT_COPY[language].greetingAssistant,
  );
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Optional photo capture
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Saved DB record & history
  const [savedRecord, setSavedRecord] = useState<SavedComplaintRecord | null>(null);
  const [historyItems, setHistoryItems] = useState<SavedComplaintRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const {
    supported: speechSupported,
    listening,
    speaking,
    interimTranscript,
    errorKind: speechErrorKind,
    clearError: clearSpeechError,
    startListening,
    stopListening,
    speakText,
    stopSpeaking,
  } = useSpeechAssistant(language);

  useEffect(() => {
    if (initialCategory) {
      setFields((prev) => ({
        ...prev,
        category: mapCivicCategoryToValue(initialCategory),
      }));
      setStep('compose');
      setActiveTab('new');
    }
  }, [initialCategory]);

  // Update greeting if conversation hasn't started yet and language switches
  useEffect(() => {
    if (history.length === 0) {
      setAssistantMessage(REPORT_COPY[language].greetingAssistant);
    }
  }, [language, history.length]);

  useEffect(() => {
    if (!isOpen) {
      stopListening();
      stopSpeaking();
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose, stopListening, stopSpeaking]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    };
  }, [photoPreviewUrl]);

  const loadHistory = useCallback(async () => {
    if (!isSupabaseClientConfigured) {
      setHistoryError(copy.historyUnconfigured);
      return;
    }
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const session = await ensureAnonymousSession();
      if (!session) {
        setHistoryError(copy.historyUnconfigured);
        return;
      }
      const res = await fetch('/api/complaints', {
        headers: { Authorization: `Bearer ${session.accessToken}` },
      });
      const json = await res.json();
      if (!res.ok) {
        setHistoryError(
          language === 'hi' ? json.messageHi || copy.errorPrefix : json.messageEn || copy.errorPrefix,
        );
        return;
      }
      setHistoryItems(json.complaints || []);
    } catch {
      setHistoryError(copy.micGenericError);
    } finally {
      setHistoryLoading(false);
    }
  }, [copy.errorPrefix, copy.historyUnconfigured, copy.micGenericError, language]);

  useEffect(() => {
    if (isOpen && activeTab === 'history') {
      void loadHistory();
    }
  }, [isOpen, activeTab, loadHistory]);

  if (!isOpen) return null;

  const submitTurnToAi = async (rawMessage: string) => {
    const trimmed = rawMessage.trim();
    if (!trimmed) return;

    setApiError(null);
    clearSpeechError();
    setStep('processing');

    const nextHistory: ConversationHistoryItem[] = [
      ...history,
      { speaker: 'citizen', text: trimmed },
    ];

    try {
      const res = await fetch('/api/ai/turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: trimmed,
          language,
          currentFields: fields,
          history: nextHistory,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const msg =
          language === 'hi'
            ? data.messageHi || copy.micGenericError
            : data.messageEn || copy.micGenericError;
        setApiError(msg);
        setStep('compose');
        return;
      }

      const ai = data as AiTurnResponse;
      setFields({
        category: ai.category,
        title: ai.title,
        location: ai.location,
        landmark: ai.landmark,
        duration: ai.duration,
        description: ai.description,
        authoritySuggestion: ai.authoritySuggestion,
      });
      setHistory([
        ...nextHistory,
        { speaker: 'assistant', text: ai.assistantReply },
      ]);
      setAssistantMessage(ai.assistantReply);
      setInputText('');

      if (voiceOutputEnabled) {
        speakText(ai.assistantReply);
      }

      setStep(ai.readyForReview ? 'review' : 'compose');
    } catch {
      setApiError(
        language === 'hi'
          ? 'सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें या नीचे विवरण भरें।'
          : 'Could not reach the backend server. Ensure `npm run server` is running on port 3001.',
      );
      setStep('compose');
    }
  };

  const handleToggleMic = () => {
    if (listening) {
      stopListening();
      return;
    }
    setApiError(null);
    startListening((finalText) => {
      setInputText(finalText);
      void submitTurnToAi(finalText);
    });
  };

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleConfirmAndSave = async () => {
    setApiError(null);
    if (!fields.title.trim() || !fields.location.trim() || !fields.description.trim()) {
      setApiError(copy.requiredFieldsError);
      return;
    }

    setIsSaving(true);
    try {
      const session = await ensureAnonymousSession();
      if (!session) {
        setApiError(copy.historyUnconfigured);
        setIsSaving(false);
        return;
      }

      let uploadedPath: string | null = null;
      if (photoFile) {
        try {
          uploadedPath = await uploadEvidencePhoto(photoFile, session.userId);
        } catch {
          // Photo upload is optional; proceed with complaint save
          uploadedPath = null;
        }
      }

      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          language,
          category: fields.category,
          title: fields.title,
          location: fields.location,
          landmark: fields.landmark,
          duration: fields.duration,
          description: fields.description,
          authoritySuggestion: fields.authoritySuggestion,
          photoPath: uploadedPath,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setApiError(
          language === 'hi'
            ? data.messageHi || copy.micGenericError
            : data.messageEn || copy.micGenericError,
        );
        return;
      }

      setSavedRecord(data.complaint as SavedComplaintRecord);
      setStep('saved');
    } catch {
      setApiError(copy.micGenericError);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    stopListening();
    stopSpeaking();
    setFields({
      ...EMPTY_FIELDS,
      category: mapCivicCategoryToValue(initialCategory),
    });
    setInputText('');
    setHistory([]);
    setAssistantMessage(copy.greetingAssistant);
    setApiError(null);
    clearSpeechError();
    setSavedRecord(null);
    handleRemovePhoto();
    setStep('compose');
    setActiveTab('new');
  };

  const speechErrorText =
    speechErrorKind === 'permission'
      ? copy.micPermissionDenied
      : speechErrorKind === 'no-speech'
        ? copy.micNoSpeech
        : speechErrorKind === 'generic'
          ? copy.micGenericError
          : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={copy.modalTitle}
    >
      <div
        className="absolute inset-0 bg-[#293633]/25 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[92svh] w-full max-w-[740px] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--white)] shadow-[0_28px_72px_rgba(41,54,51,0.16)]">
        {/* Header + Central Language Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--bg)] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-[var(--teal-dark)]">
              {copy.eyebrow}
            </p>
            <h2 className="font-display text-lg font-semibold text-[var(--ink)] sm:text-xl">
              {copy.modalTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Toggle (never clears existing complaint data) */}
            <div
              role="group"
              aria-label="Language"
              className="inline-flex rounded-xl border border-[var(--line)] bg-white p-0.5"
            >
              {(['en', 'hi'] as AppLanguage[]).map((lang) => {
                const active = language === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => onChangeLanguage(lang)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[var(--ink)] text-white'
                        : 'text-[var(--ink2)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {lang === 'en' ? copy.langEnglish : copy.langHindi}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeLabel}
              className="btn-press flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--white)] text-[var(--ink)] hover:bg-[var(--paper)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sub-nav: New Report / My Reports */}
        <div className="flex items-center justify-between border-b border-[var(--line)] bg-white px-5 py-2 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('new')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'new'
                  ? 'bg-[var(--mint-soft)] text-[var(--teal-dark)]'
                  : 'text-[var(--ink2)] hover:text-[var(--ink)]'
              }`}
            >
              {copy.tabNewReport}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'history'
                  ? 'bg-[var(--mint-soft)] text-[var(--teal-dark)]'
                  : 'text-[var(--ink2)] hover:text-[var(--ink)]'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>{copy.tabHistory}</span>
            </button>
          </div>

          {activeTab === 'new' && (
            <button
              type="button"
              onClick={() => {
                if (voiceOutputEnabled) stopSpeaking();
                setVoiceOutputEnabled((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium text-[var(--ink2)] hover:bg-[var(--paper)]"
            >
              {voiceOutputEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[var(--teal-dark)]" />
                  <span>{speaking ? copy.micSpeaking : copy.micSpeakReply}</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-[var(--muted)]" />
                  <span>{copy.micMuteReply}</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          {activeTab === 'history' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-[var(--ink)]">
                  {copy.historyTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => void loadHistory()}
                  className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{copy.historyRefresh}</span>
                </button>
              </div>

              {historyLoading ? (
                <p className="py-8 text-center text-sm text-[var(--ink2)]">
                  {copy.historyLoading}
                </p>
              ) : historyError ? (
                <div className="rounded-2xl border border-[#e7c5ba] bg-[#fdf4f1] p-4 text-xs text-[#7a3727]">
                  {historyError}
                </div>
              ) : historyItems.length === 0 ? (
                <p className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-6 text-center text-sm text-[var(--ink2)]">
                  {copy.historyEmpty}
                </p>
              ) : (
                <div className="space-y-3">
                  {historyItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-tabular rounded-md bg-white px-2.5 py-0.5 text-xs font-semibold text-[var(--ink)]">
                          {item.reference_code}
                        </span>
                        <span className="rounded-full bg-[var(--mint-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--teal-dark)]">
                          {copy.categories[item.category] || item.category}
                        </span>
                      </div>
                      <h4 className="mt-2 text-sm font-semibold text-[var(--ink)]">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs text-[var(--ink2)]">
                        {item.description}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--muted)]">
                        <span>{item.location}</span>
                        {item.landmark && <span>· {item.landmark}</span>}
                        {item.duration && <span>· {item.duration}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              {(apiError || speechErrorText) && (
                <div className="mb-4 rounded-2xl border border-[#e7c5ba] bg-[#fdf4f1] px-4 py-3 text-xs text-[#7a3727]">
                  <strong className="font-semibold">{copy.errorPrefix} </strong>
                  {apiError || speechErrorText}
                </div>
              )}

              {step === 'compose' && (
                <div className="space-y-5">
                  {/* Assistant Prompt Bubble */}
                  <div className="rounded-2xl border border-[var(--mint)] bg-[var(--mint-soft)]/55 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[var(--teal-dark)]">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>NAGRIKSUNO</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(assistantMessage)}
                        className="text-[11px] font-medium text-[var(--teal-dark)] underline-offset-2 hover:underline"
                      >
                        {copy.micSpeakReply}
                      </button>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed font-medium text-[var(--ink)]">
                      {assistantMessage}
                    </p>
                  </div>

                  {/* Category Pills */}
                  <div>
                    <p className="text-xs font-medium text-[var(--muted)]">
                      {copy.chooseCategoryHint}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {COMPLAINT_CATEGORIES.map((cat) => {
                        const active = fields.category === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() =>
                              setFields((prev) => ({ ...prev, category: cat }))
                            }
                            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                              active
                                ? 'border-[var(--teal)] bg-[var(--mint-soft)] text-[var(--ink)]'
                                : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink2)] hover:border-[var(--teal)]'
                            }`}
                          >
                            {copy.categories[cat]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Voice + Text Input */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--ink)]">
                        {copy.micSectionTitle}
                      </span>

                      {speechSupported ? (
                        <button
                          type="button"
                          onClick={handleToggleMic}
                          className={`btn-press inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                            listening
                              ? 'bg-[#c94a38] text-white'
                              : 'bg-[var(--ink)] text-white hover:bg-[#23272B]'
                          }`}
                        >
                          {listening ? (
                            <>
                              <MicOff className="h-3.5 w-3.5 animate-pulse" />
                              <span>{copy.micStop}</span>
                            </>
                          ) : (
                            <>
                              <Mic className="h-3.5 w-3.5 text-[var(--mint)]" />
                              <span>{copy.micStart}</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="text-[11px] text-[var(--muted)]">
                          {copy.micUnsupported}
                        </span>
                      )}
                    </div>

                    {listening && (
                      <div className="flex items-center gap-2 rounded-xl border border-[var(--mint)] bg-[var(--mint-soft)]/50 px-3 py-2 text-xs text-[var(--teal-dark)]">
                        <span className="h-2 w-2 animate-ping rounded-full bg-[var(--teal-dark)]" />
                        <span className="font-medium">
                          {interimTranscript
                            ? `${copy.interimPrefix} "${interimTranscript}"`
                            : copy.micListening}
                        </span>
                      </div>
                    )}

                    <label className="block">
                      <span className="sr-only">{copy.transcriptLabel}</span>
                      <textarea
                        rows={3}
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder={copy.transcriptPlaceholder}
                        className="w-full rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)] focus:border-[var(--teal)] focus:outline-none"
                      />
                    </label>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={!inputText.trim()}
                        onClick={() => void submitTurnToAi(inputText)}
                        className="btn-press inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[var(--ink)] px-4 text-xs font-semibold text-white hover:bg-[#23272B] disabled:opacity-45"
                      >
                        <Send className="h-3.5 w-3.5 text-[var(--mint)]" />
                        <span>{copy.sendToAi}</span>
                      </button>
                    </div>
                  </div>

                  {/* Optional Photo Capture */}
                  <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="block text-xs font-semibold text-[var(--ink)]">
                          {copy.photoLabel}
                        </span>
                        <span className="text-[11px] text-[var(--muted)]">
                          {copy.photoOptionalHint}
                        </span>
                      </div>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />

                      {!photoPreviewUrl ? (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--teal)]"
                        >
                          <Camera className="h-3.5 w-3.5 text-[var(--teal-dark)]" />
                          <span>{copy.photoAdd}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[#e7c5ba] bg-white px-3 py-1.5 text-xs font-semibold text-[#7a3727]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{copy.photoRemove}</span>
                        </button>
                      )}
                    </div>

                    {photoPreviewUrl && (
                      <div className="mt-3 overflow-hidden rounded-xl border border-[var(--line)] bg-white">
                        <img
                          src={photoPreviewUrl}
                          alt="Citizen captured evidence"
                          className="max-h-40 w-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  {/* Live Structured Draft Preview */}
                  {(fields.title || fields.location || fields.description) && (
                    <div className="rounded-2xl border border-[var(--line)] bg-white p-4">
                      <div className="flex items-center justify-between border-b border-[var(--line)] pb-2">
                        <span className="text-xs font-semibold text-[var(--teal-dark)]">
                          {copy.liveDraftHeading}
                        </span>
                        <button
                          type="button"
                          onClick={() => setStep('review')}
                          className="text-xs font-semibold text-[var(--ink)] underline underline-offset-2"
                        >
                          {copy.reviewDraftBtn}
                        </button>
                      </div>
                      <div className="mt-2.5 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                        <div>
                          <span className="text-[var(--muted)]">{copy.fieldLocation}: </span>
                          <span className="font-medium text-[var(--ink)]">
                            {fields.location || copy.notProvidedYet}
                          </span>
                        </div>
                        <div>
                          <span className="text-[var(--muted)]">{copy.fieldLandmark}: </span>
                          <span className="font-medium text-[var(--ink)]">
                            {fields.landmark || copy.notProvidedYet}
                          </span>
                        </div>
                        <div>
                          <span className="text-[var(--muted)]">{copy.fieldDuration}: </span>
                          <span className="font-medium text-[var(--ink)]">
                            {fields.duration || copy.notProvidedYet}
                          </span>
                        </div>
                        <div>
                          <span className="text-[var(--muted)]">{copy.fieldTitle}: </span>
                          <span className="font-medium text-[var(--ink)]">
                            {fields.title || copy.notProvidedYet}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 'processing' && (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--mint-soft)] text-[var(--teal-dark)]">
                    <Mic className="h-5 w-5 animate-pulse" />
                  </div>
                  <p className="font-display mt-4 text-lg font-semibold text-[var(--ink)]">
                    {copy.processingTitle}
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink2)]">
                    {copy.processingSub}
                  </p>
                </div>
              )}

              {step === 'review' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
                      <div>
                        <span className="block text-xs font-semibold text-[var(--ink)]">
                          {copy.reviewHeader}
                        </span>
                        <span className="text-[11px] text-[var(--muted)]">
                          {copy.reviewEditHint}
                        </span>
                      </div>
                      <span className="rounded-full bg-[var(--mint-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--teal-dark)]">
                        {copy.reviewReadyBadge}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block sm:col-span-2">
                        <span className="text-[11px] font-medium text-[var(--muted)]">
                          {copy.fieldTitle} *
                        </span>
                        <input
                          type="text"
                          value={fields.title}
                          onChange={(e) =>
                            setFields({ ...fields, title: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--teal)] focus:outline-none"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11px] font-medium text-[var(--muted)]">
                          {copy.fieldCategory}
                        </span>
                        <select
                          value={fields.category}
                          onChange={(e) =>
                            setFields({
                              ...fields,
                              category: e.target.value as ComplaintCategoryValue,
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--teal)] focus:outline-none"
                        >
                          {COMPLAINT_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {copy.categories[cat]}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-[11px] font-medium text-[var(--muted)]">
                          {copy.fieldDuration}
                        </span>
                        <input
                          type="text"
                          value={fields.duration}
                          onChange={(e) =>
                            setFields({ ...fields, duration: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--teal)] focus:outline-none"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11px] font-medium text-[var(--muted)]">
                          {copy.fieldLocation} *
                        </span>
                        <input
                          type="text"
                          value={fields.location}
                          onChange={(e) =>
                            setFields({ ...fields, location: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--teal)] focus:outline-none"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11px] font-medium text-[var(--muted)]">
                          {copy.fieldLandmark}
                        </span>
                        <input
                          type="text"
                          value={fields.landmark}
                          onChange={(e) =>
                            setFields({ ...fields, landmark: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--teal)] focus:outline-none"
                        />
                      </label>

                      <label className="block sm:col-span-2">
                        <span className="text-[11px] font-medium text-[var(--muted)]">
                          {copy.fieldDescription} *
                        </span>
                        <textarea
                          rows={3}
                          value={fields.description}
                          onChange={(e) =>
                            setFields({ ...fields, description: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--teal)] focus:outline-none"
                        />
                      </label>

                      <label className="block sm:col-span-2">
                        <span className="text-[11px] font-medium text-[var(--muted)]">
                          {copy.fieldAuthority}
                        </span>
                        <input
                          type="text"
                          value={fields.authoritySuggestion}
                          onChange={(e) =>
                            setFields({
                              ...fields,
                              authoritySuggestion: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--teal)] focus:outline-none"
                        />
                      </label>
                    </div>

                    {photoPreviewUrl && (
                      <div className="mt-3 flex items-center gap-3 rounded-xl border border-[var(--line)] bg-white p-2">
                        <img
                          src={photoPreviewUrl}
                          alt="Attached evidence"
                          className="h-12 w-16 rounded-lg object-cover"
                        />
                        <span className="text-xs font-medium text-[var(--ink)]">
                          {copy.photoLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep('compose')}
                      className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--paper)] px-4 text-xs font-semibold text-[var(--ink)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{copy.backToCompose}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => void handleConfirmAndSave()}
                      className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--ink)] px-5 text-xs font-semibold text-white hover:bg-[#23272B] disabled:opacity-50"
                    >
                      <Check className="h-4 w-4 text-[var(--mint)]" />
                      <span>{isSaving ? copy.savingBtn : copy.confirmAndSave}</span>
                    </button>
                  </div>
                </div>
              )}

              {step === 'saved' && (
                <div className="py-6 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--mint-soft)] text-[var(--teal-dark)]">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h3 className="font-display mt-4 text-2xl font-semibold text-[var(--ink)]">
                    {copy.savedTitle}
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--ink2)]">
                    {copy.savedSubtitle}
                  </p>

                  <div className="mx-auto mt-5 max-w-md rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-4">
                    <span className="block text-[10px] font-semibold tracking-wider text-[var(--muted)]">
                      {copy.savedRefLabel}
                    </span>
                    <span className="font-mono-tabular mt-1 inline-block rounded-lg bg-[var(--white)] px-3 py-1 text-sm font-semibold text-[var(--ink)]">
                      {savedRecord?.reference_code}
                    </span>
                    <p className="mt-2 text-[11px] text-[var(--muted)]">
                      {copy.savedDisclaimer}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="btn-press rounded-full border border-[var(--line)] bg-[var(--bg)] px-5 py-2.5 text-xs font-semibold text-[var(--ink)]"
                    >
                      {copy.tryAnother}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('history')}
                      className="btn-press rounded-full border border-[var(--line)] bg-white px-5 py-2.5 text-xs font-semibold text-[var(--ink)]"
                    >
                      {copy.viewHistory}
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="btn-press rounded-xl bg-[var(--ink)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#23272B]"
                    >
                      {copy.backToHome}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
