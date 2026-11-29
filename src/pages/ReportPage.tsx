import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import {
  type AiTurnResponse,
  type ComplaintCategoryValue,
  type ComplaintFields,
  type ConversationHistoryItem,
  type SavedComplaintRecord,
} from '../../shared/complaintSchema';
import { SuccessLandscapeIllustration } from '../components/report/CivicIllustrations';
import { DescribeIssueStep } from '../components/report/DescribeIssueStep';
import { MyReportsView } from '../components/report/MyReportsView';
import { ReportHeader } from '../components/report/ReportHeader';
import { ReportProgress } from '../components/report/ReportProgress';
import { ReviewComplaintStep } from '../components/report/ReviewComplaintStep';
import { SubmitComplaintStep } from '../components/report/SubmitComplaintStep';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useSpeechAssistant } from '../hooks/useSpeechAssistant';
import { useI18n } from '../i18n';
import { getLocaleDictionary } from '../locales';
import {
  ensureAnonymousSession,
  isSupabaseClientConfigured,
  uploadEvidencePhoto,
} from '../lib/supabase';

interface ReportPageProps {
  initialCategoryId?: string | null;
  initialTab?: 'new' | 'history';
  onNavigateHome: () => void;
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

function mapCategoryIdToValue(catId?: string | null): ComplaintCategoryValue {
  switch (catId) {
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

export function ReportPage({
  initialCategoryId,
  initialTab = 'new',
  onNavigateHome,
}: ReportPageProps) {
  const { languageRoles, setLanguageRoles, dict } = useI18n();
  const { uiLanguage, speechInputLanguage, assistantLanguage, documentLanguage } =
    languageRoles;
  const copy = dict.reportModal;
  const pageCopy = dict.reportPage;

  const [activeTab, setActiveTab] = useState<'new' | 'history'>(initialTab);
  const [step, setStep] = useState<'describe' | 'processing' | 'review' | 'submit'>(
    'describe',
  );

  const [fields, setFields] = useState<ComplaintFields>(() => ({
    ...EMPTY_FIELDS,
    category: mapCategoryIdToValue(initialCategoryId),
  }));
  const [inputText, setInputText] = useState('');
  const [showTypeInput, setShowTypeInput] = useState(false);
  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [assistantMessage, setAssistantMessage] = useState<string>(
    getLocaleDictionary(assistantLanguage).reportModal.greetingAssistant,
  );
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [fieldsRevealed, setFieldsRevealed] = useState(false);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);

  const [savedRecord, setSavedRecord] = useState<SavedComplaintRecord | null>(null);
  const [historyItems, setHistoryItems] = useState<SavedComplaintRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [heroHeadlineIndex, setHeroHeadlineIndex] = useState<0 | 1>(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || activeTab !== 'new' || (step !== 'describe' && step !== 'processing')) {
      return;
    }
    const timer = window.setInterval(() => {
      setHeroHeadlineIndex((prev) => (prev === 0 ? 1 : 0));
    }, 4000);
    return () => window.clearInterval(timer);
  }, [activeTab, reducedMotion, step]);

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

  useEffect(() => {
    if (history.length === 0) {
      setAssistantMessage(
        getLocaleDictionary(assistantLanguage).reportModal.greetingAssistant,
      );
    }
  }, [assistantLanguage, history.length]);

  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [stopListening, stopSpeaking]);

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
          uiLanguage === 'hi'
            ? json.messageHi || copy.errorPrefix
            : json.messageEn || copy.errorPrefix,
        );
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
    if (activeTab === 'history') {
      void loadHistory();
    }
  }, [activeTab, loadHistory]);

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
        const msg =
          uiLanguage === 'hi'
            ? data.messageHi || copy.micGenericError
            : data.messageEn || copy.micGenericError;
        setApiError(msg);
        setStep('describe');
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
        setTimeout(() => setFieldsRevealed(true), 30);
      } else {
        setStep('describe');
      }
    } catch {
      setApiError(copy.backendUnreachable);
      setStep('describe');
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
  };

  const handleProceedToReview = () => {
    setApiError(null);
    setFieldsRevealed(false);
    setStep('review');
    setTimeout(() => setFieldsRevealed(true), 30);
  };

  const handleContinueToSubmit = () => {
    setApiError(null);
    if (
      !fields.title.trim() ||
      !fields.location.trim() ||
      !fields.description.trim()
    ) {
      setApiError(copy.requiredFieldsError);
      return;
    }
    setStep('submit');
  };

  const handleConfirmAndSave = async () => {
    setApiError(null);
    if (
      !fields.title.trim() ||
      !fields.location.trim() ||
      !fields.description.trim()
    ) {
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
        setIsUploadingPhoto(true);
        try {
          uploadedPath = await uploadEvidencePhoto(photoFile, session.userId);
        } catch {
          uploadedPath = null;
        } finally {
          setIsUploadingPhoto(false);
        }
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
        setApiError(
          uiLanguage === 'hi'
            ? data.messageHi || copy.micGenericError
            : data.messageEn || copy.micGenericError,
        );
        return;
      }
      setSavedRecord(data.complaint as SavedComplaintRecord);
    } catch {
      setApiError(copy.micGenericError);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    stopListening();
    stopSpeaking();
    setFields({ ...EMPTY_FIELDS, category: mapCategoryIdToValue(initialCategoryId) });
    setInputText('');
    setShowTypeInput(false);
    setHistory([]);
    setAssistantMessage(copy.greetingAssistant);
    setApiError(null);
    clearSpeechError();
    setSavedRecord(null);
    handleRemovePhoto();
    setStep('describe');
    setActiveTab('new');
    setFieldsRevealed(false);
  };

  const currentStepNumber: 1 | 2 | 3 =
    step === 'describe' || step === 'processing' ? 1 : step === 'review' ? 2 : 3;

  const handleHeaderBack = () => {
    if (activeTab === 'history') {
      setActiveTab('new');
      return;
    }
    if (step === 'submit') {
      setStep('review');
      return;
    }
    if (step === 'review') {
      setStep('describe');
      return;
    }
    onNavigateHome();
  };

  const speechErrorText =
    speechErrorKind === 'not-allowed'
      ? copy.micPermissionDenied
      : speechErrorKind === 'service-not-allowed'
        ? copy.micServiceNotAllowed
        : speechErrorKind === 'no-speech'
          ? copy.micNoSpeech
          : speechErrorKind === 'network'
            ? copy.micNetworkError
            : speechErrorKind === 'audio-capture'
              ? copy.micAudioCaptureError
              : speechErrorKind === 'aborted'
                ? copy.micAbortedError
                : speechErrorKind === 'unsupported'
                  ? copy.micUnsupported
                  : speechErrorKind === 'unknown'
                    ? copy.micGenericError
                    : null;

  const isSuccessScreen = activeTab === 'new' && step === 'submit' && Boolean(savedRecord);

  const centeredHeading =
    currentStepNumber === 1
      ? pageCopy.step1HeroTitle
      : currentStepNumber === 2
        ? pageCopy.step2HeroTitle
        : pageCopy.step3HeroTitle;

  const centeredSubheading =
    currentStepNumber === 1
      ? pageCopy.step1HeroSub
      : currentStepNumber === 2
        ? pageCopy.step2HeroSub
        : pageCopy.step3HeroSub;

  return (
    <div className="civic-portal relative flex min-h-screen flex-col justify-between bg-[var(--bg)] text-[var(--text-primary)]">
      <div>
        <ReportHeader
          activeTab={activeTab}
          currentStepNumber={currentStepNumber}
          isSuccess={isSuccessScreen}
          onChangeTab={setActiveTab}
          onBack={handleHeaderBack}
          onNavigateHome={onNavigateHome}
        />

        {activeTab === 'history' ? (
          <main className="relative z-10 mx-auto max-w-[960px] px-4 py-8 sm:px-6 lg:px-8">
            <MyReportsView
              items={historyItems}
              loading={historyLoading}
              error={historyError}
              onRefresh={() => void loadHistory()}
              onStartNewReport={() => {
                if (savedRecord) {
                  handleReset();
                } else {
                  setActiveTab('new');
                }
              }}
            />
          </main>
        ) : isSuccessScreen ? (
          <SubmitComplaintStep
            fields={fields}
            photoPreviewUrl={photoPreviewUrl}
            isSaving={isSaving}
            isUploadingPhoto={isUploadingPhoto}
            savedRecord={savedRecord}
            onBackToEdit={() => setStep('review')}
            onConfirmSubmit={() => void handleConfirmAndSave()}
            onResetNewReport={handleReset}
            onOpenMyReports={() => setActiveTab('history')}
            onNavigateHome={onNavigateHome}
          />
        ) : (
          <>
            {/* Step 1 Hero Banner with Citizen Photo + India Gate */}
            {currentStepNumber === 1 && (
              <section className="relative flex min-h-[260px] items-center overflow-hidden border-b border-[var(--border)]/70 bg-[#EBF4FC] sm:min-h-[320px] lg:min-h-[360px]">
                <img
                  src="/assets/civic-citizen-hero.jpg"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 h-full w-auto max-w-none object-contain object-right select-none sm:w-[78%] lg:w-[70%]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EBF4FC] via-[#EBF4FC]/92 to-transparent sm:via-[#EBF4FC]/70 lg:via-[#EBF4FC]/55"
                />
                <div className="relative z-10 mx-auto w-full max-w-[1060px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                  <p className="text-[11px] font-semibold tracking-[0.08em] text-[var(--primary)] uppercase">
                    {pageCopy.step1Eyebrow}
                  </p>
                  <div className="mt-2 min-h-[68px] max-w-[470px] sm:min-h-[86px]">
                    <h1
                      key={`${uiLanguage}-${heroHeadlineIndex}`}
                      className="headline-swirl font-display whitespace-pre-line text-[28px] leading-[1.16] font-bold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[36px]"
                    >
                      {heroHeadlineIndex === 0
                        ? pageCopy.step1HeroTitle
                        : pageCopy.step1HeroAltTitle}
                    </h1>
                  </div>
                  <p className="mt-2.5 max-w-[430px] text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                    {pageCopy.step1HeroSub}
                  </p>
                </div>
              </section>
            )}

            <main className="relative z-10 mx-auto max-w-[1060px] px-4 pt-6 pb-8 sm:px-6 sm:pt-8 lg:px-8">
              {/* Centered 3-step Progress Indicator */}
              <ReportProgress currentStepNumber={currentStepNumber} />

              {/* Centered Step Heading & Supporting Description for Steps 2 & 3 */}
              {currentStepNumber !== 1 && (
                <div className="mx-auto mt-6 max-w-2xl text-center">
                  <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[32px]">
                    {centeredHeading}
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
                    {centeredSubheading}
                  </p>
                </div>
              )}

            {/* Error Banner */}
            {(apiError || speechErrorText) && (
              <div
                role="alert"
                className="mx-auto mt-5 max-w-[920px] rounded-xl border border-[var(--danger)]/25 bg-[var(--danger-soft)] px-4 py-3 text-xs text-[var(--danger)] sm:text-sm"
              >
                <strong className="font-semibold">{copy.errorPrefix} </strong>
                {apiError || speechErrorText}
              </div>
            )}

            <div className="mt-6">
              {(step === 'describe' || step === 'processing') && (
                <DescribeIssueStep
                  isProcessing={step === 'processing'}
                  speechSupported={speechSupported}
                  listening={listening}
                  speaking={speaking}
                  interimTranscript={interimTranscript}
                  audioLevels={audioLevels}
                  ttsUnavailable={ttsUnavailable}
                  voiceOutputEnabled={voiceOutputEnabled}
                  onToggleVoiceOutput={() => {
                    if (voiceOutputEnabled) stopSpeaking();
                    setVoiceOutputEnabled((v) => !v);
                  }}
                  onReplayVoice={() => speakText(assistantMessage)}
                  onToggleMic={handleToggleMic}
                  assistantMessage={assistantMessage}
                  history={history}
                  fields={fields}
                  inputText={inputText}
                  onChangeInputText={setInputText}
                  showTypeInput={showTypeInput}
                  onToggleTypeInput={() => setShowTypeInput((v) => !v)}
                  onSubmitText={() => void submitTurnToAi(inputText)}
                  photoFile={photoFile}
                  photoPreviewUrl={photoPreviewUrl}
                  onPhotoChange={handlePhotoChange}
                  onRemovePhoto={handleRemovePhoto}
                  onProceedToReview={handleProceedToReview}
                />
              )}

              {step === 'review' && (
                <ReviewComplaintStep
                  fields={fields}
                  onChangeFields={setFields}
                  documentLanguage={documentLanguage}
                  onChangeDocumentLanguage={(code) =>
                    setLanguageRoles((prev) => ({ ...prev, documentLanguage: code }))
                  }
                  photoPreviewUrl={photoPreviewUrl}
                  onPhotoChange={handlePhotoChange}
                  onRemovePhoto={handleRemovePhoto}
                  fieldsRevealed={fieldsRevealed}
                  onBackToDescribe={() => setStep('describe')}
                  onContinueToSubmit={handleContinueToSubmit}
                />
              )}

              {step === 'submit' && (
                <SubmitComplaintStep
                  fields={fields}
                  photoPreviewUrl={photoPreviewUrl}
                  isSaving={isSaving}
                  isUploadingPhoto={isUploadingPhoto}
                  savedRecord={savedRecord}
                  onBackToEdit={() => setStep('review')}
                  onConfirmSubmit={() => void handleConfirmAndSave()}
                  onResetNewReport={handleReset}
                  onOpenMyReports={() => setActiveTab('history')}
                  onNavigateHome={onNavigateHome}
                />
              )}
            </div>
          </main>
          </>
        )}
      </div>

      {/* Subtle Bottom City Skyline Silhouette (shown on all steps except Success which renders its own) */}
      {!isSuccessScreen && (
        <div className="pointer-events-none h-[90px] w-full overflow-hidden opacity-85 sm:h-[130px]">
          <SuccessLandscapeIllustration />
        </div>
      )}
    </div>
  );
}
