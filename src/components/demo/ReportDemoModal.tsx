import {
  ArrowLeft,
  Camera,
  Check,
  ChevronRight,
  FileText,
  History,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import {
  COMPLAINT_CATEGORIES,
  type AiTurnResponse,
  type ComplaintCategoryValue,
  type ComplaintFields,
  type ConversationHistoryItem,
  type SavedComplaintRecord,
} from '../../../shared/complaintSchema';
import {
  ENABLED_LANGUAGES,
  type EnabledLanguageCode,
  type LanguageRolesState,
} from '../../../shared/languages';
import { useSpeechAssistant } from '../../hooks/useSpeechAssistant';
import type { CivicCategory } from '../../lib/assets';
import {
  ensureAnonymousSession,
  isSupabaseClientConfigured,
  uploadEvidencePhoto,
} from '../../lib/supabase';
import { getLocaleDictionary } from '../../locales';

interface ReportDemoModalProps {
  isOpen: boolean;
  initialCategory?: CivicCategory | null;
  languageRoles: LanguageRolesState;
  onChangeLanguageRoles: (
    next:
      | LanguageRolesState
      | ((prev: LanguageRolesState) => LanguageRolesState),
  ) => void;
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
    case 'roads': return 'road damage';
    case 'garbage': return 'garbage';
    case 'water': return 'water supply';
    case 'drainage': return 'drainage';
    case 'streetlights': return 'streetlight';
    case 'facilities': return 'public facility';
    default: return 'other';
  }
}

// ── Compact inline language toggle (EN / हिन्दी) ──────────────────────────────
function LangToggle({
  value,
  onChange,
}: {
  value: EnabledLanguageCode;
  onChange: (v: EnabledLanguageCode) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] p-0.5">
      {ENABLED_LANGUAGES.map((lang) => {
        const active = value === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => onChange(lang.code)}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
              active
                ? 'bg-white text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {lang.nativeName}
          </button>
        );
      })}
    </div>
  );
}

// ── Main modal ─────────────────────────────────────────────────────────────────
export function ReportDemoModal({
  isOpen,
  initialCategory,
  languageRoles,
  onChangeLanguageRoles,
  onClose,
}: ReportDemoModalProps) {
  const { uiLanguage, speechInputLanguage, assistantLanguage, documentLanguage } =
    languageRoles;
  const dict = getLocaleDictionary(uiLanguage);
  const copy = { ...dict.reportModal, categories: dict.categories };

  // tabs & step
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new');
  const [step, setStep] = useState<'entry' | 'processing' | 'review' | 'saved'>('entry');

  // complaint state
  const [fields, setFields] = useState<ComplaintFields>(() => ({
    ...EMPTY_FIELDS,
    category: mapCivicCategoryToValue(initialCategory),
  }));
  const [inputText, setInputText] = useState('');
  const [showTypeInput, setShowTypeInput] = useState(false);
  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [assistantMessage, setAssistantMessage] = useState<string>(
    getLocaleDictionary(uiLanguage).reportModal.greetingAssistant,
  );
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // photo
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // saved / history
  const [savedRecord, setSavedRecord] = useState<SavedComplaintRecord | null>(null);
  const [historyItems, setHistoryItems] = useState<SavedComplaintRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // field-reveal animation trigger
  const [fieldsRevealed, setFieldsRevealed] = useState(false);

  const {
    supported: speechSupported,
    listening,
    speaking,
    interimTranscript,
    audioLevels,
    errorKind: speechErrorKind,
    ttsUnavailable,
    clearError: clearSpeechError,
    startListening,
    stopListening,
    speakText,
    stopSpeaking,
  } = useSpeechAssistant(speechInputLanguage, assistantLanguage);

  // ── Reset initial category ───────────────────────────────────────────────────
  useEffect(() => {
    if (initialCategory) {
      setFields((prev) => ({ ...prev, category: mapCivicCategoryToValue(initialCategory) }));
      setStep('entry');
      setActiveTab('new');
    }
  }, [initialCategory]);

  // ── Reset greeting when language or history resets ──────────────────────────
  useEffect(() => {
    if (history.length === 0) {
      setAssistantMessage(getLocaleDictionary(assistantLanguage).reportModal.greetingAssistant);
    }
  }, [assistantLanguage, history.length]);

  // ── ESC / cleanup ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) {
      stopListening();
      stopSpeaking();
      return;
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose, stopListening, stopSpeaking]);

  useEffect(() => {
    return () => { if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl); };
  }, [photoPreviewUrl]);

  // ── History loader ───────────────────────────────────────────────────────────
  const loadHistory = useCallback(async () => {
    if (!isSupabaseClientConfigured) {
      setHistoryError(copy.historyUnconfigured);
      return;
    }
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const session = await ensureAnonymousSession();
      if (!session) { setHistoryError(copy.historyUnconfigured); return; }
      const res = await fetch('/api/complaints', {
        headers: { Authorization: `Bearer ${session.accessToken}` },
      });
      const json = await res.json();
      if (!res.ok) {
        setHistoryError(uiLanguage === 'hi' ? json.messageHi || copy.errorPrefix : json.messageEn || copy.errorPrefix);
        return;
      }
      setHistoryItems(json.complaints || []);
    } catch {
      setHistoryError(copy.micGenericError);
    } finally {
      setHistoryLoading(false);
    }
  }, [copy.errorPrefix, copy.historyUnconfigured, copy.micGenericError, uiLanguage]);

  useEffect(() => {
    if (isOpen && activeTab === 'history') void loadHistory();
  }, [isOpen, activeTab, loadHistory]);

  if (!isOpen) return null;

  // ── AI turn ──────────────────────────────────────────────────────────────────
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
          uiLanguage: assistantLanguage,
          speechLanguage: speechInputLanguage,
          documentLanguage,
          previousExtractedFields: fields,
          conversationHistory: nextHistory,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const msg = uiLanguage === 'hi'
          ? data.messageHi || copy.micGenericError
          : data.messageEn || copy.micGenericError;
        setApiError(msg);
        setStep('entry');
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
      setHistory([...nextHistory, { speaker: 'assistant', text: ai.assistantReply }]);
      setAssistantMessage(ai.assistantReply);
      setInputText('');
      setShowTypeInput(false);

      if (voiceOutputEnabled) speakText(ai.assistantReply);

      if (ai.readyForReview) {
        setFieldsRevealed(false);
        setStep('review');
        // trigger staggered reveal on next tick
        setTimeout(() => setFieldsRevealed(true), 30);
      } else {
        setStep('entry');
      }
    } catch {
      setApiError(
        uiLanguage === 'hi'
          ? 'सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।'
          : 'Could not reach the backend. Ensure `npm run server` is running on port 3001.',
      );
      setStep('entry');
    }
  };

  // ── Mic toggle ───────────────────────────────────────────────────────────────
  const handleToggleMic = () => {
    if (listening) { stopListening(); return; }
    setApiError(null);
    startListening((finalText) => {
      setInputText(finalText);
      void submitTurnToAi(finalText);
    });
  };

  // ── Language sync: toggle application language (UI + assistant + document + default speech) ──
  const handleLangToggle = (code: EnabledLanguageCode) => {
    onChangeLanguageRoles((prev) => ({
      ...prev,
      uiLanguage: code,
      speechInputLanguage: code,
      assistantLanguage: code,
      documentLanguage: code,
    }));
  };

  const handleSpeechLangToggle = (code: EnabledLanguageCode) => {
    onChangeLanguageRoles((prev) => ({
      ...prev,
      speechInputLanguage: code,
    }));
  };

  // ── Photo ────────────────────────────────────────────────────────────────────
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

  // ── Save ─────────────────────────────────────────────────────────────────────
  const handleConfirmAndSave = async () => {
    setApiError(null);
    if (!fields.title.trim() || !fields.location.trim() || !fields.description.trim()) {
      setApiError(copy.requiredFieldsError);
      return;
    }
    setIsSaving(true);
    try {
      const session = await ensureAnonymousSession();
      if (!session) { setApiError(copy.historyUnconfigured); setIsSaving(false); return; }

      let uploadedPath: string | null = null;
      if (photoFile) {
        try { uploadedPath = await uploadEvidencePhoto(photoFile, session.userId); }
        catch { uploadedPath = null; }
      }

      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          language: uiLanguage,
          conversationLanguage: assistantLanguage,
          documentLanguage,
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
        setApiError(uiLanguage === 'hi' ? data.messageHi || copy.micGenericError : data.messageEn || copy.micGenericError);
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

  // ── Reset ────────────────────────────────────────────────────────────────────
  const handleReset = () => {
    stopListening();
    stopSpeaking();
    setFields({ ...EMPTY_FIELDS, category: mapCivicCategoryToValue(initialCategory) });
    setInputText('');
    setShowTypeInput(false);
    setHistory([]);
    setAssistantMessage(copy.greetingAssistant);
    setApiError(null);
    clearSpeechError();
    setSavedRecord(null);
    handleRemovePhoto();
    setStep('entry');
    setActiveTab('new');
    setFieldsRevealed(false);
  };

  // ── Derived ──────────────────────────────────────────────────────────────────
  const speechErrorText =
    speechErrorKind === 'not-allowed' ? copy.micPermissionDenied :
    speechErrorKind === 'service-not-allowed' ? copy.micServiceNotAllowed :
    speechErrorKind === 'no-speech' ? copy.micNoSpeech :
    speechErrorKind === 'network' ? copy.micNetworkError :
    speechErrorKind === 'audio-capture' ? copy.micAudioCaptureError :
    speechErrorKind === 'aborted' ? copy.micAbortedError :
    speechErrorKind === 'unsupported' ? copy.micUnsupported :
    speechErrorKind === 'unknown' ? copy.micGenericError : null;

  const currentStepNumber =
    step === 'entry' || step === 'processing' ? 1 :
    step === 'review' ? 2 : 3;

  const steps = [
    { num: '01', label: copy.step1Title, id: 1 },
    { num: '02', label: copy.step2Title, id: 2 },
    { num: '03', label: copy.step3Title, id: 3 },
  ];

  // Compact "understood so far" chips — 2–3 non-empty extracted fields
  const understoodChips = [
    fields.title && copy.categories[fields.category] !== 'Other' && copy.categories[fields.category],
    fields.location,
    fields.duration,
  ].filter(Boolean) as string[];

  const formattedSavedTime = savedRecord?.confirmed_at
    ? new Date(savedRecord.confirmed_at).toLocaleString(
        uiLanguage === 'hi' ? 'hi-IN' : 'en-IN',
        { dateStyle: 'medium', timeStyle: 'short' },
      )
    : '';

  // ── Review fields definition (for staggered reveal) ──────────────────────────
  type FieldDef = { label: string; key: keyof ComplaintFields; multiline?: boolean; required?: boolean };
  const reviewFields: FieldDef[] = [
    { label: copy.fieldTitle, key: 'title', required: true },
    { label: copy.fieldLocation, key: 'location', required: true },
    { label: copy.fieldLandmark, key: 'landmark' },
    { label: copy.fieldDuration, key: 'duration' },
    { label: copy.fieldDescription, key: 'description', multiline: true, required: true },
    { label: copy.fieldAuthority, key: 'authoritySuggestion' },
  ];

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div
      className="civic-slate fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={copy.modalTitle}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-[#172B3A]/30" onClick={onClose} />

      {/* Shell */}
      <div className="relative z-10 flex max-h-[94svh] w-full max-w-[860px] flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--text-primary)] shadow-[0_18px_48px_rgba(23,43,58,0.14)]">

        {/* ── TOP BAR ─────────────────────────────────────────────────────── */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-white px-5 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold tracking-[0.09em] text-[var(--primary)] uppercase">
              {copy.eyebrow}
            </p>
            <h2 className="mt-0.5 text-[17px] font-semibold tracking-[-0.014em] text-[var(--text-primary)]">
              {copy.modalTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Tab switcher */}
            <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5">
              <button
                type="button"
                onClick={() => setActiveTab('new')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'new'
                    ? 'bg-white text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {copy.tabNewReport}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'history'
                    ? 'bg-white text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <History className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span>{copy.tabHistory}</span>
              </button>
            </div>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeLabel}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-white text-[var(--text-secondary)] transition-colors hover:border-[var(--primary)]/40 hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* ── PROGRESS BAR (new tab only) ──────────────────────────────────── */}
        {activeTab === 'new' && (
          <nav
            aria-label="Reporting progress"
            className="border-b border-[var(--border)] bg-white px-5 py-2 sm:px-6"
          >
            <ol className="grid grid-cols-3 gap-2">
              {steps.map((s) => {
                const isActive = currentStepNumber === s.id;
                const isComplete = currentStepNumber > s.id;
                return (
                  <li
                    key={s.num}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                      isActive
                        ? 'border-[var(--primary)] bg-[var(--surface-blue)] text-[var(--text-primary)]'
                        : isComplete
                          ? 'border-[var(--border)] bg-[var(--bg)] text-[var(--success)]'
                          : 'border-transparent bg-transparent text-[var(--text-secondary)]'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold ${
                        isActive
                          ? 'bg-[var(--primary)] text-white'
                          : isComplete
                            ? 'bg-[var(--success)] text-white'
                            : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {isComplete ? <Check className="h-3 w-3" /> : s.num}
                    </span>
                    <span className="truncate font-medium">{s.label}</span>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        {/* ── BODY ────────────────────────────────────────────────────────── */}
        <div className="overflow-y-auto">

          {/* ════ HISTORY TAB ══════════════════════════════════════════════ */}
          {activeTab === 'history' && (
            <div className="mx-auto max-w-[720px] space-y-4 p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{copy.historyTitle}</h3>
                <button
                  type="button"
                  onClick={() => void loadHistory()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[var(--primary)]" />
                  <span>{copy.historyRefresh}</span>
                </button>
              </div>

              {historyLoading ? (
                <div className="rounded-xl border border-[var(--border)] bg-white p-8 text-center text-sm text-[var(--text-secondary)]">
                  {copy.historyLoading}
                </div>
              ) : historyError ? (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--warning-soft)] p-4 text-xs text-[var(--text-primary)]">
                  {historyError}
                </div>
              ) : historyItems.length === 0 ? (
                <div className="rounded-xl border border-[var(--border)] bg-white p-8 text-center text-sm text-[var(--text-secondary)]">
                  {copy.historyEmpty}
                </div>
              ) : (
                <div className="space-y-3">
                  {historyItems.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-[var(--border)] bg-white p-4 transition-colors hover:border-[var(--primary)]/40"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
                        <span className="font-mono-tabular rounded-md bg-[var(--surface-blue)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
                          {item.reference_code}
                        </span>
                        <span className="rounded-md border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--primary)]">
                          {copy.categories[item.category] || item.category}
                        </span>
                      </div>
                      <h4 className="mt-2.5 text-sm font-semibold text-[var(--text-primary)]">{item.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{item.description}</p>
                      <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--text-secondary)]">
                        <span>{item.location}</span>
                        {item.landmark && <span>· {item.landmark}</span>}
                        {item.duration && <span>· {item.duration}</span>}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ════ NEW REPORT TAB ══════════════════════════════════════════════ */}
          {activeTab === 'new' && (
            <div>
              {/* Error banner */}
              {(apiError || speechErrorText) && (
                <div
                  role="alert"
                  className="mx-5 mt-4 rounded-lg border border-[var(--danger)]/25 bg-[var(--danger-soft)] px-4 py-3 text-xs text-[var(--danger)] sm:mx-6"
                >
                  <strong className="font-semibold">{copy.errorPrefix} </strong>
                  {apiError || speechErrorText}
                </div>
              )}

              {/* ── SCREEN A: VOICE-FIRST ENTRY ─────────────────────────── */}
              {(step === 'entry' || step === 'processing') && (
                <div className="mx-auto max-w-[600px] px-5 py-8 sm:px-6 sm:py-10">

                  {/* Heading */}
                  <div className="text-center">
                    <h3 className="text-xl font-semibold tracking-[-0.015em] text-[var(--text-primary)] sm:text-2xl">
                      {copy.voiceFirstHeading}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {copy.voiceFirstSubheading}
                    </p>
                  </div>

                  {/* Language toggle (Application + independent Speech Input) */}
                  <div className="mt-5 flex flex-col items-center gap-2">
                    <LangToggle
                      value={uiLanguage}
                      onChange={handleLangToggle}
                    />
                    <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                      <span>{copy.speakingLanguageLabel}:</span>
                      {ENABLED_LANGUAGES.map((lang) => {
                        const active = speechInputLanguage === lang.code;
                        return (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => handleSpeechLangToggle(lang.code)}
                            className={`rounded px-1.5 py-0.5 font-medium transition-colors ${
                              active
                                ? 'bg-[var(--surface-blue)] text-[var(--primary)] font-semibold'
                                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {lang.nativeName}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* ── Microphone button zone ───────────────────────────── */}
                  <div className="mt-8 flex flex-col items-center gap-3">
                    {step === 'processing' ? (
                      /* Processing state */
                      <div className="flex flex-col items-center gap-3">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--surface-blue)]">
                          <Loader2 className="h-9 w-9 animate-spin text-[var(--primary)]" />
                        </div>
                        <span className="text-sm font-medium text-[var(--primary)]">
                          {copy.processingTitle}
                        </span>
                      </div>
                    ) : (
                      /* Idle / Listening state */
                      <div className="relative flex flex-col items-center gap-4">
                        {/* Outer pulse ring */}
                        {listening && (
                          <span
                            aria-hidden="true"
                            className="civic-recording-ring pointer-events-none absolute inset-0 m-auto h-20 w-20 rounded-full border-2 border-[var(--primary)]"
                          />
                        )}
                        {!listening && (
                          <span
                            aria-hidden="true"
                            className="mic-breathe pointer-events-none absolute inset-0 m-auto h-24 w-24 rounded-full bg-[var(--primary)]/8"
                          />
                        )}

                        <button
                          type="button"
                          disabled={!speechSupported && !listening}
                          onClick={handleToggleMic}
                          aria-label={listening ? copy.micStop : copy.tapToSpeak}
                          className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--primary)] active:scale-95 ${
                            listening
                              ? 'bg-[var(--primary-hover)] text-white shadow-[0_0_0_4px_rgba(37,107,131,0.18)]'
                              : 'bg-[var(--primary)] text-white shadow-[0_4px_16px_rgba(37,107,131,0.28)] hover:bg-[var(--primary-hover)]'
                          }`}
                        >
                          {listening ? (
                            <MicOff className="h-8 w-8" />
                          ) : (
                            <Mic className="h-8 w-8" />
                          )}
                        </button>

                        {/* Real audio waveform (shown while listening) */}
                        {listening && (
                          <div
                            aria-hidden="true"
                            className="flex h-8 items-end gap-[3px]"
                          >
                            {audioLevels.map((level, i) => (
                              <span
                                key={i}
                                style={{
                                  height: `${Math.round(level * 32)}px`,
                                  backgroundColor: i % 2 === 0 ? '#256B83' : '#6FA6B8',
                                  transition: 'height 60ms ease-out',
                                }}
                                className="w-[3px] rounded-full"
                              />
                            ))}
                          </div>
                        )}

                        {/* Speaking indicator */}
                        {speaking && !listening && (
                          <div className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-medium text-[var(--primary)]">
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>{copy.micSpeaking}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Tap-to-speak label */}
                    {step !== 'processing' && (
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        {listening ? copy.micStop : copy.tapToSpeak}
                      </p>
                    )}
                  </div>

                  {/* Interim transcript */}
                  {listening && interimTranscript && (
                    <div className="mt-5 rounded-lg border border-[var(--border)] bg-[var(--surface-blue)] px-4 py-2.5 text-sm italic text-[var(--text-primary)]">
                      "{interimTranscript}"
                    </div>
                  )}

                  {/* Assistant reply strip */}
                  {history.length > 0 && step === 'entry' && (
                    <div className="mt-5 rounded-lg border border-[var(--border)] bg-white px-4 py-3">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10.5px] font-semibold tracking-wider text-[var(--primary)] uppercase">NagrikSuno</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => speakText(assistantMessage)}
                            className="text-[11px] font-medium text-[var(--primary)] hover:underline"
                          >
                            {copy.replayVoice}
                          </button>
                          <button
                            type="button"
                            onClick={() => { if (voiceOutputEnabled) stopSpeaking(); setVoiceOutputEnabled(v => !v); }}
                            aria-label={voiceOutputEnabled ? copy.micMuteReply : copy.micSpeakReply}
                            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          >
                            {voiceOutputEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)]">
                        {assistantMessage}
                      </p>
                      {ttsUnavailable && (
                        <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                          {copy.ttsVoiceUnavailable}
                        </p>
                      )}
                    </div>
                  )}

                  {/* "Understood so far" chips */}
                  {understoodChips.length > 0 && step === 'entry' && (
                    <div className="mt-4 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                        {copy.understoodPrefix}
                      </span>
                      {understoodChips.map((chip, i) => (
                        <span
                          key={i}
                          className="rounded-md border border-[var(--border)] bg-[var(--surface-secondary)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)]"
                        >
                          {chip}
                        </span>
                      ))}
                      {/* Quick jump to review if enough data */}
                      {fields.title && fields.location && fields.description && (
                        <button
                          type="button"
                          onClick={() => { setFieldsRevealed(false); setStep('review'); setTimeout(() => setFieldsRevealed(true), 30); }}
                          className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--primary)] hover:underline"
                        >
                          {copy.reviewDraftBtn}
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Divider */}
                  <div className="mt-6 flex items-center gap-3">
                    <div className="h-px flex-1 bg-[var(--border)]" />
                    <span className="text-[11px] text-[var(--text-muted)]">{copy.orDivider}</span>
                    <div className="h-px flex-1 bg-[var(--border)]" />
                  </div>

                  {/* Text input toggle + photo */}
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowTypeInput(v => !v)}
                      className="text-xs font-semibold text-[var(--primary)] hover:underline"
                    >
                      {showTypeInput ? copy.hideTextInput : copy.typeInstead}
                    </button>
                    <span className="text-[var(--border)]">|</span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>
                        {photoFile ? photoFile.name.slice(0, 20) + '…' : copy.addPhotoOptional}
                      </span>
                    </button>
                  </div>

                  {/* Hidden file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />

                  {/* Photo preview */}
                  {photoPreviewUrl && (
                    <div className="mt-3 overflow-hidden rounded-lg border border-[var(--border)]">
                      <img
                        src={photoPreviewUrl}
                        alt="Attached evidence"
                        className="max-h-32 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="w-full border-t border-[var(--border)] bg-white py-1.5 text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                      >
                        {copy.photoRemove}
                      </button>
                    </div>
                  )}

                  {/* Text input (collapsible) */}
                  {showTypeInput && (
                    <div className="mt-4 space-y-2">
                      <textarea
                        rows={3}
                        disabled={step === 'processing'}
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder={copy.transcriptPlaceholder}
                        className="w-full rounded-lg border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--primary)] focus:outline-none disabled:opacity-60"
                      />
                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={!inputText.trim() || step === 'processing'}
                          onClick={() => void submitTurnToAi(inputText)}
                          className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-45"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>{copy.sendToAi}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Speech unsupported note */}
                  {!speechSupported && (
                    <p className="mt-4 text-center text-[11px] text-[var(--text-muted)]">
                      {copy.micUnsupported}
                    </p>
                  )}
                </div>
              )}

              {/* ── SCREEN B: ANIMATED DOCUMENT REVIEW ──────────────────── */}
              {step === 'review' && (
                <div className="mx-auto max-w-[680px] space-y-4 p-5 sm:p-6">
                  {/* Header card */}
                  <div className="rounded-xl border border-[var(--border)] bg-white p-5 sm:p-6">
                    {/* Title row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--surface-blue)] text-[var(--primary)]">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                            {copy.reviewHeader}
                          </h3>
                          <p className="text-xs text-[var(--text-secondary)]">{copy.reviewEditHint}</p>
                        </div>
                      </div>
                      <span className="rounded-md border border-[var(--border)] bg-[var(--surface-blue)] px-2.5 py-1 text-[11px] font-semibold text-[var(--primary)]">
                        {copy.reviewReadyBadge}
                      </span>
                    </div>

                    {/* Document language selector */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5">
                      <div>
                        <span className="block text-xs font-semibold text-[var(--text-primary)]">
                          {dict.languageSelector.documentLanguageLabel}
                        </span>
                        <span className="text-[11px] text-[var(--text-secondary)]">
                          {copy.documentLanguageNote}
                        </span>
                      </div>
                      <div className="inline-flex rounded-lg border border-[var(--border)] bg-white p-0.5">
                        {ENABLED_LANGUAGES.map((lang) => {
                          const active = documentLanguage === lang.code;
                          return (
                            <button
                              key={lang.code}
                              type="button"
                              onClick={() => onChangeLanguageRoles((prev) => ({ ...prev, documentLanguage: lang.code }))}
                              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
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

                    {/* Category (read-only badge) */}
                    <div
                      className={`mt-4 field-reveal ${fieldsRevealed ? 'is-revealed' : ''}`}
                      style={{ animationDelay: '0s' }}
                    >
                      <span className="block text-xs font-medium text-[var(--text-secondary)]">{copy.fieldCategory}</span>
                      <span className="mt-1 inline-block rounded-md border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--primary)]">
                        {copy.categories[fields.category]}
                      </span>
                    </div>

                    {/* Editable fields with staggered reveal */}
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {reviewFields.map((fd, idx) => {
                        const val = fields[fd.key] as string;
                        const delay = `${(idx + 1) * 0.07}s`;
                        return (
                          <div
                            key={fd.key}
                            className={`field-reveal ${fieldsRevealed ? 'is-revealed' : ''} ${fd.multiline ? 'sm:col-span-2' : ''}`}
                            style={{ animationDelay: delay }}
                          >
                            <label className="block">
                              <span className="text-xs font-medium text-[var(--text-secondary)]">
                                {fd.label}{fd.required && ' *'}
                              </span>
                              {fd.multiline ? (
                                <textarea
                                  rows={3}
                                  value={val}
                                  onChange={(e) => setFields({ ...fields, [fd.key]: e.target.value })}
                                  className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:bg-white focus:outline-none"
                                />
                              ) : (
                                <input
                                  type="text"
                                  value={val}
                                  onChange={(e) => setFields({ ...fields, [fd.key]: e.target.value })}
                                  className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:bg-white focus:outline-none"
                                />
                              )}
                            </label>
                          </div>
                        );
                      })}
                    </div>

                    {/* Photo preview */}
                    {photoPreviewUrl && (
                      <div
                        className={`mt-4 field-reveal ${fieldsRevealed ? 'is-revealed' : ''} flex items-center gap-3.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3`}
                        style={{ animationDelay: `${(reviewFields.length + 1) * 0.07}s` }}
                      >
                        <img
                          src={photoPreviewUrl}
                          alt="Attached evidence"
                          className="h-14 w-20 rounded-md border border-[var(--border)] object-cover"
                        />
                        <span className="text-xs font-medium text-[var(--text-primary)]">{copy.photoLabel}</span>
                      </div>
                    )}
                  </div>

                  {/* Action row */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep('entry')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-white px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--primary)]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                      <span>{copy.backToCompose}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => void handleConfirmAndSave()}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-xs font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-50"
                    >
                      {isSaving ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                      <span>{isSaving ? copy.savingBtn : copy.confirmAndSaveShort}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* ── SCREEN C: RECEIPT CONFIRMATION ──────────────────────── */}
              {step === 'saved' && (
                <div className="mx-auto max-w-[600px] p-5 sm:p-6">
                  <div className="rounded-xl border border-[var(--border)] bg-white p-6 sm:p-7">
                    {/* Success header */}
                    <div className="flex items-start gap-3 border-b border-[var(--border)] pb-5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--success-soft)] text-[var(--success)]">
                        <Check className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                          {copy.savedTitle}
                        </h3>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          {copy.savedSubtitle}
                        </p>
                      </div>
                    </div>

                    {/* Reference + timestamp */}
                    <div className="mt-5 grid grid-cols-1 gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4 sm:grid-cols-2">
                      <div>
                        <span className="block text-[10.5px] font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
                          {copy.savedRefLabel}
                        </span>
                        <span className="font-mono-tabular mt-1.5 inline-block rounded-md bg-[var(--surface-blue)] px-2.5 py-1 text-sm font-semibold text-[var(--text-primary)]">
                          {savedRecord?.reference_code}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10.5px] font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
                          {copy.savedTimestampLabel}
                        </span>
                        <span className="mt-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                          {formattedSavedTime}
                        </span>
                      </div>
                    </div>

                    {/* Summary table */}
                    <div className="mt-5">
                      <h4 className="text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
                        {copy.summaryHeading}
                      </h4>
                      <dl className="mt-2 divide-y divide-[var(--border)] border-y border-[var(--border)] text-xs">
                        {[
                          { label: copy.fieldTitle, value: savedRecord?.title || fields.title },
                          { label: copy.fieldCategory, value: copy.categories[savedRecord?.category || fields.category] },
                          { label: copy.fieldLocation, value: savedRecord?.location || fields.location },
                          ...(savedRecord?.landmark || fields.landmark ? [{ label: copy.fieldLandmark, value: savedRecord?.landmark || fields.landmark }] : []),
                          { label: copy.fieldDescription, value: savedRecord?.description || fields.description },
                        ].map(({ label, value }) => (
                          <div key={label} className="grid grid-cols-3 gap-2 py-2.5">
                            <dt className="font-medium text-[var(--text-secondary)]">{label}</dt>
                            <dd className="col-span-2 leading-relaxed text-[var(--text-primary)]">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    {/* Official disclaimer */}
                    <p className="mt-4 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      {copy.officialDisclaimer}
                    </p>

                    {/* Actions */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleReset}
                          className="rounded-lg border border-[var(--border)] bg-white px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--primary)]"
                        >
                          {copy.tryAnother}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('history')}
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-blue)]"
                        >
                          {copy.viewHistory}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg bg-[var(--primary)] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
                      >
                        {copy.backToHome}
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
