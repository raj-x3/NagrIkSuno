import type { ComplaintCategoryValue } from '../../shared/complaintSchema';

export interface LocaleDictionary {
  nav: {
    journey: string;
    howItWorks: string;
    whatYouCanReport: string;
    forEveryone: string;
    about: string;
    reportProblem: string;
    openMenu: string;
  };
  languageSelector: {
    label: string;
    comingSoon: string;
    uiLanguageLabel: string;
    speechLanguageLabel: string;
    assistantLanguageLabel: string;
    documentLanguageLabel: string;
  };
  reportModal: {
    eyebrow: string;
    modalTitle: string;
    closeLabel: string;
    tabNewReport: string;
    tabHistory: string;
    greetingAssistant: string;
    chooseCategoryHint: string;
    micSectionTitle: string;
    micStart: string;
    micStop: string;
    micListening: string;
    micSpeaking: string;
    micSpeakReply: string;
    micMuteReply: string;
    micUnsupported: string;
    micPermissionDenied: string;
    micNoSpeech: string;
    micGenericError: string;
    transcriptLabel: string;
    transcriptPlaceholder: string;
    interimPrefix: string;
    sendToAi: string;
    photoLabel: string;
    photoAdd: string;
    photoRemove: string;
    photoOptionalHint: string;
    liveDraftHeading: string;
    fieldTitle: string;
    fieldCategory: string;
    fieldLocation: string;
    fieldLandmark: string;
    fieldDuration: string;
    fieldDescription: string;
    fieldAuthority: string;
    notProvidedYet: string;
    reviewDraftBtn: string;
    processingTitle: string;
    processingSub: string;
    reviewHeader: string;
    reviewReadyBadge: string;
    reviewEditHint: string;
    backToCompose: string;
    confirmAndSave: string;
    savingBtn: string;
    savedTitle: string;
    savedSubtitle: string;
    savedRefLabel: string;
    savedDisclaimer: string;
    tryAnother: string;
    backToHome: string;
    viewHistory: string;
    historyTitle: string;
    historyEmpty: string;
    historyLoading: string;
    historyUnconfigured: string;
    historyRefresh: string;
    errorPrefix: string;
    requiredFieldsError: string;
    documentLanguageNote: string;
    step1Title: string;
    step2Title: string;
    step3Title: string;
    sidebarChecklistTitle: string;
    sidebarGuidanceTitle: string;
    sidebarGuidanceBody: string;
    sidebarPrivacyTitle: string;
    sidebarPrivacyBody: string;
    savedTimestampLabel: string;
    summaryHeading: string;
    voiceFirstHeading: string;
    voiceFirstSubheading: string;
    tapToSpeak: string;
    typeInstead: string;
    hideTextInput: string;
    addPhotoOptional: string;
    editDetails: string;
    doneEditing: string;
    confirmAndSaveShort: string;
    stopVoice: string;
    replayVoice: string;
    understoodPrefix: string;
    officialDisclaimer: string;
    micServiceNotAllowed: string;
    micNetworkError: string;
    micAudioCaptureError: string;
    micAbortedError: string;
    ttsVoiceUnavailable: string;
    orDivider: string;
    speakingLanguageLabel: string;
  };
  landing: {
    heroEyebrow: string;
    heroLine1: string;
    heroLine2: string;
    heroVoiceWord: string;
    heroLine3Suffix: string;
    heroSubheadline: string;
    heroCtaReport: string;
    heroCtaDemo: string;
    mobileMenuLabel: string;
    mobileCloseMenu: string;
    trustEyebrow: string;
    trustHeading: string;
    trustSubheading: string;
    finalEyebrow: string;
    finalHeadlineMain: string;
    finalHeadlineMuted: string;
    finalSubheadline: string;
    finalCtaReport: string;
    finalCtaExplore: string;
    footerTagline: string;
    footerExplore: string;
    footerPrinciples: string;
    footerJourney: string;
    footerHowItWorks: string;
    footerWhatToReport: string;
    footerAllIndia: string;
    footerTrustPrivacy: string;
  };
  categories: Record<ComplaintCategoryValue, string>;
}

export const enLocale: LocaleDictionary = {
  nav: {
    journey: 'Journey',
    howItWorks: 'How it works',
    whatYouCanReport: 'What you can report',
    forEveryone: 'For everyone',
    about: 'About',
    reportProblem: 'Report a problem',
    openMenu: 'Open navigation menu',
  },
  languageSelector: {
    label: 'Language',
    comingSoon: 'Coming soon',
    uiLanguageLabel: 'Interface',
    speechLanguageLabel: 'Speech input',
    assistantLanguageLabel: 'Assistant',
    documentLanguageLabel: 'Document language',
  },
  reportModal: {
    eyebrow: 'VOICE-FIRST CIVIC REPORTING',
    modalTitle: 'Report a neighbourhood issue',
    closeLabel: 'Close reporting dialog',
    tabNewReport: 'New report',
    tabHistory: 'My reports',
    greetingAssistant:
      'Hello! Tell me what happened in your neighbourhood and where it is located.',
    chooseCategoryHint: '1. Issue category (auto-detected or choose)',
    micSectionTitle: '2. Speak or type your complaint',
    micStart: 'Speak now',
    micStop: 'Stop listening',
    micListening: 'Listening in English...',
    micSpeaking: 'Assistant speaking...',
    micSpeakReply: 'Play voice reply',
    micMuteReply: 'Voice reply off',
    micUnsupported:
      'Live browser voice recognition is unavailable here (use Chrome on desktop/Android), or type your message below.',
    micPermissionDenied:
      'Microphone permission was denied. Please allow mic access in your browser or type your complaint below.',
    micNoSpeech: 'No speech was detected. Please tap Speak now and try again.',
    micGenericError: 'Voice recognition encountered an error. You can type below.',
    transcriptLabel: 'Your message / recognised transcript',
    transcriptPlaceholder:
      'Example: There is a deep pothole outside Sector 14 park for 5 days...',
    interimPrefix: 'Hearing:',
    sendToAi: 'Send to assistant',
    photoLabel: '3. Photo evidence (optional)',
    photoAdd: 'Take or attach photo',
    photoRemove: 'Remove photo',
    photoOptionalHint: 'Camera or gallery image (optional)',
    liveDraftHeading: 'Structured draft (auto-filled)',
    fieldTitle: 'Title',
    fieldCategory: 'Category',
    fieldLocation: 'Location',
    fieldLandmark: 'Nearest landmark',
    fieldDuration: 'Duration',
    fieldDescription: 'Description',
    fieldAuthority: 'Suggested authority',
    notProvidedYet: 'Not provided yet',
    reviewDraftBtn: 'Review & confirm',
    processingTitle: 'Understanding your complaint...',
    processingSub:
      'Extracting category, location, and checking if anything is missing',
    reviewHeader: 'Review & edit complaint',
    reviewReadyBadge: 'Ready for your confirmation',
    reviewEditHint:
      'Please verify or edit any field before saving to the database.',
    backToCompose: 'Back / add more',
    confirmAndSave: 'Confirm & save',
    savingBtn: 'Saving...',
    savedTitle: 'Your complaint has been saved!',
    savedSubtitle:
      'Your report is stored securely under your anonymous citizen session.',
    savedRefLabel: 'APPLICATION REFERENCE ID',
    savedDisclaimer:
      'Generated by NagrikSuno database — for citizen tracking and follow-up.',
    tryAnother: 'Report another issue',
    backToHome: 'Back to NagrikSuno',
    viewHistory: 'View my saved reports',
    historyTitle: 'Your saved complaints',
    historyEmpty: 'You have not saved any complaints in this browser session yet.',
    historyLoading: 'Loading your saved complaints...',
    historyUnconfigured:
      'Connect Supabase keys in .env to view persistent complaint history.',
    historyRefresh: 'Refresh',
    errorPrefix: 'Notice:',
    requiredFieldsError:
      'Please make sure Title, Location, and Description are filled before saving.',
    documentLanguageNote:
      'Choose the language for your final complaint document independently of your spoken language.',
    step1Title: 'Describe your issue',
    step2Title: 'Review your complaint',
    step3Title: 'Save your complaint',
    sidebarChecklistTitle: 'Required information',
    sidebarGuidanceTitle: 'How to describe clearly',
    sidebarGuidanceBody:
      'Mention what went wrong, the street or sector name, a nearby landmark, and how long it has been unresolved.',
    sidebarPrivacyTitle: 'Privacy & control',
    sidebarPrivacyBody:
      'Voice audio is not stored. Only the structured details you review and confirm are saved under your anonymous session.',
    savedTimestampLabel: 'Saved timestamp',
    summaryHeading: 'Complaint summary',
    voiceFirstHeading: 'What happened in your neighbourhood?',
    voiceFirstSubheading:
      "Tell us naturally. You can speak in Hindi or English. We'll take care of the details.",
    tapToSpeak: 'Tap to speak',
    typeInstead: 'Type instead',
    hideTextInput: 'Hide keyboard',
    addPhotoOptional: 'Add a photo (optional)',
    editDetails: 'Edit details',
    doneEditing: 'Done editing',
    confirmAndSaveShort: 'Confirm & Save',
    stopVoice: 'Stop voice',
    replayVoice: 'Replay',
    understoodPrefix: 'Understood so far:',
    officialDisclaimer:
      'This is a NagrikSuno application reference for your tracking — not an official government registration number.',
    micServiceNotAllowed:
      'Voice recognition service is blocked or unavailable in this browser. Please type your complaint below.',
    micNetworkError:
      'Network error during voice recognition. Please check your connection or type below.',
    micAudioCaptureError:
      'No microphone was detected or audio capture failed. Please check your mic or type below.',
    micAbortedError: 'Voice recognition was stopped.',
    ttsVoiceUnavailable:
      'Spoken voice output for this language is not installed on this device — the assistant reply is shown in text above.',
    orDivider: 'or',
    speakingLanguageLabel: 'Speaking in',
  },
  landing: {
    heroEyebrow: 'CIVIC REPORTING, REIMAGINED',
    heroLine1: 'See a problem?',
    heroLine2: 'Make your',
    heroVoiceWord: 'voice',
    heroLine3Suffix: 'count.',
    heroSubheadline:
      'From damaged roads to water shortages, report problems in your neighbourhood simply by speaking.',
    heroCtaReport: 'Report a problem',
    heroCtaDemo: 'Explore the demo',
    mobileMenuLabel: 'Mobile navigation menu',
    mobileCloseMenu: 'Close menu',
    trustEyebrow: 'TRUST & ACCESSIBILITY',
    trustHeading: 'Built for clarity, consent, and citizen control.',
    trustSubheading:
      'A civic assistant should never guess silently or hide behind unclear automation. Every step in NagrikSuno is designed to stay transparent and reversible.',
    finalEyebrow: 'YOUR VOICE. YOUR NEIGHBOURHOOD.',
    finalHeadlineMain: 'Every concern deserves',
    finalHeadlineMuted: 'to be heard.',
    finalSubheadline:
      'Start with your voice. Let NagrikSuno help organise the rest.',
    finalCtaReport: 'Report a problem',
    finalCtaExplore: 'Explore the journey',
    footerTagline:
      'Your voice. Your neighbourhood. Your right to be heard. A voice-first civic complaint assistant designed for citizens across urban and rural India.',
    footerExplore: 'Explore',
    footerPrinciples: 'Principles',
    footerJourney: 'Interactive journey',
    footerHowItWorks: 'How it works',
    footerWhatToReport: 'What you can report',
    footerAllIndia: 'For all of India',
    footerTrustPrivacy: 'Trust & privacy',
  },
  categories: {
    'road damage': 'Road damage',
    garbage: 'Garbage',
    'water supply': 'Water supply',
    drainage: 'Drainage',
    streetlight: 'Streetlight',
    'public facility': 'Public facility',
    other: 'Other',
  },
};
