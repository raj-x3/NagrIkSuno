import type { ComplaintCategoryValue } from '../../shared/complaintSchema';

export interface LocaleDictionary {
  meta: {
    pageTitle: string;
  };
  nav: {
    journey: string;
    howItWorks: string;
    whatYouCanReport: string;
    forEveryone: string;
    about: string;
    reportProblem: string;
    openMenu: string;
    homeAria: string;
    primaryNavAria: string;
  };
  languageSelector: {
    label: string;
    comingSoon: string;
    uiLanguageLabel: string;
    speechLanguageLabel: string;
    assistantLanguageLabel: string;
    documentLanguageLabel: string;
    voiceBadge: string;
    textBadge: string;
  };
  reportModal: {
    eyebrow: string;
    modalTitle: string;
    closeLabel: string;
    progressAria: string;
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
    attachedEvidenceAlt: string;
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
    backendUnreachable: string;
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
    footerCopyright: string;
    footerDisclaimer: string;
  };
  hero: {
    morphWords: Array<{ text: string; muted?: boolean }>;
    morphAriaLabel: string;
    chapters: [string, string, string, string, string, string];
    sectionAria: string;
    cardsAria: string;
    mobileCardsAria: string;
    fieldDemoBadge: string;
    capturePhotoAria: string;
    heroStreetAlt: string;
    sectorLocationLabel: string;
    roadDamageTag: string;
    cameraViewEyebrow: string;
    evidenceEyebrow: string;
    captureProblemTitle: string;
    onePhotoAttachedTitle: string;
    takePhotoBtn: string;
    continueToVoiceBtn: string;
    prevChapterAria: string;
    nextChapterAria: string;
    goToChapterPrefix: string;
    stage: {
      voiceAssistantLabel: string;
      headingSpeak: string;
      headingOrganise: string;
      headingReview: string;
      transcript1: string;
      transcript2: string;
      replyOrganise: string;
      replyReview: string;
      replySpeak: string;
      documentAria: string;
      savedTitle: string;
      savedOnDevice: string;
      savedForSession: string;
      demoRefDisclaimer: string;
      backToReview: string;
      civicReportLabel: string;
      statusEditing: string;
      statusDraft: string;
      statusReady: string;
      neighbourhoodComplaint: string;
      photoAttached: string;
      photoAlt: string;
      saveChanges: string;
      confirmDetails: string;
      editInformation: string;
      fieldLabels: {
        Category: string;
        Location: string;
        Duration: string;
        Description: string;
      };
      baseFields: {
        Category: string;
        Location: string;
        Duration: string;
        Description: string;
      };
      schoolNearbySuffix: string;
    };
    deck: {
      sectionAria: string;
      eyebrow: string;
      headingMain: string;
      headingMuted: string;
      reportStepsAria: string;
      jumpToReportPrefix: string;
      previous: string;
      next: string;
      previousAria: string;
      nextAria: string;
      stagePrefix: string;
      locationLabel: string;
      reportingDetailLabel: string;
      citizenContextLabel: string;
      journeyProgressLabel: string;
      inspectStepBtn: string;
      continueStoryBtn: string;
      scrollHint: string;
      tapHint: string;
    };
    cards: Array<{
      id: string;
      tag: string;
      title: string;
      stepLabel: string;
      detail: string;
      status: string;
      category: string;
      location: string;
      submittedDate: string;
      voiceNote: string;
    }>;
  };
  story: {
    chapters: Array<{ num: string; label: string; id: string }>;
    chaptersNavAria: string;
    defaultComplaint: {
      title: string;
      category: string;
      location: string;
      duration: string;
      landmark: string;
      description: string;
      evidenceLabel: string;
      authority: string;
    };
    discover: {
      sectionAria: string;
      eyebrow: string;
      titleMain: string;
      titleMuted: string;
      body: string;
      photoAlt: string;
      callouts: Array<{ label: string; detail: string }>;
    };
    capture: {
      sectionAria: string;
      viewfinderLabel: string;
      evidenceFramePrefix: string;
      photoAlt: string;
      autofocusLocked: string;
      roadSurfaceLabel: string;
      replayCaptureAria: string;
      thumbAlt: string;
      evidenceReady: string;
      attachedDraftPrefix: string;
      eyebrow: string;
      titleMain: string;
      titleMuted: string;
      body: string;
      replayBtn: string;
      nextBtn: string;
      simNote: string;
    };
    voice: {
      sectionAria: string;
      eyebrow: string;
      titleMain: string;
      titleMuted: string;
      body: string;
      chooseLangLabel: string;
      langTablistAria: string;
      replayBtn: string;
      assistantName: string;
      previewPrefix: string;
      states: {
        Listening: string;
        Processing: string;
        Speaking: string;
      };
      citizenLabel: string;
      detectedPrefix: string;
      langLabels: {
        english: string;
        hindi: string;
        hinglish: string;
      };
    };
    organise: {
      sectionAria: string;
      eyebrow: string;
      titleMain: string;
      titleMuted: string;
      body: string;
      transcriptHeading: string;
      fieldsMappedSuffix: string;
      citizenStatementPrefix: string;
      evidenceAlt: string;
      evidenceSynced: string;
      recordHeading: string;
      autoOrganised: string;
      fieldLabels: {
        category: string;
        location: string;
        duration: string;
        landmark: string;
        description: string;
        authority: string;
      };
      wheelLabels: [string, string, string, string, string, string, string, string];
    };
    review: {
      sectionAria: string;
      eyebrow: string;
      titleMain: string;
      titleMuted: string;
      body: string;
      docEyebrow: string;
      confirmedBadge: string;
      doneEditing: string;
      editInfo: string;
      labels: {
        title: string;
        category: string;
        duration: string;
        location: string;
        landmark: string;
        description: string;
        authority: string;
        attachedEvidence: string;
      };
      evidenceAlt: string;
      editHelperNote: string;
      confirmBtn: string;
    };
    saved: {
      sectionAria: string;
      eyebrow: string;
      titleMain: string;
      titleMuted: string;
      body: string;
      confirmedSaved: string;
      savedBadge: string;
      refLabel: string;
      photoAlt: string;
      locLabel: string;
      landmarkLabel: string;
      durationLabel: string;
      disclaimer: string;
      tryDemoBtn: string;
      backToHomeBtn: string;
    };
  };
  sections: {
    civicGap: {
      aria: string;
      eyebrow: string;
      heading: string;
      subheading: string;
      replayCounter: string;
      metrics: Array<{
        id: string;
        suffix: string;
        label: string;
        detail: string;
        sourceTag: string;
      }>;
    };
    howItWorks: {
      eyebrow: string;
      heading: string;
      subheading: string;
      stageOfTemplate: string;
      citizenSpeaking: string;
      stage0Quote: string;
      photoAlt: string;
      catBadge: string;
      durBadge: string;
      mapPinLabel: string;
      clarifyNote: string;
      draftReady: string;
      editable: string;
      evidenceAlt: string;
      draftTitle: string;
      draftSub: string;
      editDetails: string;
      confirmBtn: string;
      savedHistory: string;
      demoRefNote: string;
      stages: Array<{
        step: string;
        title: string;
        description: string;
        sample: string;
      }>;
    };
    categoriesSection: {
      eyebrow: string;
      heading: string;
      subheading: string;
      previewVoiceCta: string;
      items: Array<{
        id: string;
        title: string;
        description: string;
        exampleVoice: string;
        authorityHint: string;
      }>;
    };
    horizontalStory: {
      aria: string;
      reducedHeadline: string;
      part1: string;
      micTitle: string;
      micSub: string;
      part2: string;
      locTitle: string;
      locSub: string;
      photoAlt: string;
      part3: string;
      docTitle: string;
    };
    indiaWide: {
      eyebrow: string;
      headingMain: string;
      headingMuted: string;
      tablistAria: string;
      langLabels: {
        english: string;
        hindi: string;
        hinglish: string;
      };
      examples: {
        english: { quote: string; note: string };
        hindi: { quote: string; note: string };
        hinglish: { quote: string; note: string };
      };
      launchNoteSuffix: string;
      urban: {
        alt: string;
        eyebrow: string;
        title: string;
        body: string;
        bullets: [string, string, string, string];
      };
      rural: {
        alt: string;
        eyebrow: string;
        title: string;
        body: string;
        bullets: [string, string, string, string];
      };
    };
    trustPrinciples: Array<{
      title: string;
      detail: string;
    }>;
  };
  categories: Record<ComplaintCategoryValue, string>;
  reportPage: {
    backToHome: string;
    previousStep: string;
    myComplaints: string;
    step1Eyebrow: string;
    step2Eyebrow: string;
    step3Eyebrow: string;
    step1HeroTitle: string;
    step1HeroAltTitle: string;
    step1HeroSub: string;
    step1CardHeading: string;
    step1CardSub: string;
    step1LabelDescribe: string;
    step2LabelReview: string;
    step3LabelSubmit: string;
    listeningSpeakNow: string;
    orUpper: string;
    addPhotoShort: string;
    collectedInfoTitle: string;
    emptyValueLabel: string;
    photoNotAttached: string;
    photoLabelShort: string;
    step2HeroTitle: string;
    step2HeroSub: string;
    complaintDetailsHeading: string;
    editBtn: string;
    attachedPhotoHeading: string;
    addPhotographBtn: string;
    goBackBtn: string;
    continueFinalReviewBtn: string;
    step3HeroTitle: string;
    step3HeroSub: string;
    complaintInfoHeading: string;
    referenceNoticeBanner: string;
    editComplaintBtn: string;
    submitComplaintBtn: string;
    successHeading: string;
    successSubheading: string;
    copyReferenceAria: string;
    copiedFeedback: string;
    submittedOnLabel: string;
    pageHeading: string;
    pageSubheading: string;
    step3SubmitTitle: string;
    understoodTitle: string;
    understoodEmptyHint: string;
    understoodProblem: string;
    understoodLocation: string;
    understoodDuration: string;
    understoodPhoto: string;
    photoAttachedBadge: string;
    photoReplace: string;
    photoUploading: string;
    photoUploadError: string;
    missingFieldTag: string;
    continueToSubmit: string;
    submitStepHeader: string;
    submitStepSub: string;
    readyToSubmitBadge: string;
    backToEdit: string;
    confirmSubmitBtn: string;
    submittingBtn: string;
    statusConfirmed: string;
    noPhotoAttached: string;
    historySubmittedAt: string;
  };
}

export const enLocale: LocaleDictionary = {
  meta: {
    pageTitle: 'NagrikSuno — Your Voice. Your Neighbourhood. Your Right to Be Heard.',
  },
  nav: {
    journey: 'Journey',
    howItWorks: 'How it works',
    whatYouCanReport: 'What you can report',
    forEveryone: 'For everyone',
    about: 'About',
    reportProblem: 'Report a problem',
    openMenu: 'Open navigation menu',
    homeAria: 'NagrikSuno home',
    primaryNavAria: 'Primary navigation',
  },
  languageSelector: {
    label: 'Language',
    comingSoon: 'Coming soon',
    uiLanguageLabel: 'Interface',
    speechLanguageLabel: 'Speech input',
    assistantLanguageLabel: 'Assistant',
    documentLanguageLabel: 'Document language',
    voiceBadge: 'Voice',
    textBadge: 'Text',
  },
  reportModal: {
    eyebrow: 'VOICE-FIRST CIVIC REPORTING',
    modalTitle: 'Report a neighbourhood issue',
    closeLabel: 'Close reporting dialog',
    progressAria: 'Reporting progress',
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
    attachedEvidenceAlt: 'Attached evidence',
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
    backendUnreachable:
      'Could not reach the backend. Ensure `npm run server` is running on port 3001.',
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
    footerCopyright: 'NagrikSuno. Interactive product demonstration.',
    footerDisclaimer:
      'Demo reference numbers (e.g. NS-DEMO-0142) are illustrative only and not official government registrations.',
  },
  hero: {
    morphWords: [
      { text: 'See' },
      { text: 'a' },
      { text: 'problem?' },
      { text: 'Make' },
      { text: 'your' },
      { text: 'voice', muted: true },
      { text: 'count.', muted: true },
    ],
    morphAriaLabel: 'See a problem? Make your voice count.',
    chapters: ['Discover', 'Capture', 'Photograph', 'Speak', 'Organise', 'Review'],
    sectionAria: 'Hero: Discover the problem',
    cardsAria: 'Scroll-driven civic report cards',
    mobileCardsAria: 'Civic report steps preview',
    fieldDemoBadge: 'FIELD DEMO',
    capturePhotoAria: 'Capture demonstration photo',
    heroStreetAlt: 'Indian residential street with a road pothole',
    sectorLocationLabel: 'Sector 14, India',
    roadDamageTag: 'ROAD DAMAGE',
    cameraViewEyebrow: 'CAMERA VIEW',
    evidenceEyebrow: 'EVIDENCE',
    captureProblemTitle: 'Capture the problem.',
    onePhotoAttachedTitle: 'One photo, attached.',
    takePhotoBtn: 'Take photo',
    continueToVoiceBtn: 'Continue to voice',
    prevChapterAria: 'Previous chapter',
    nextChapterAria: 'Next chapter',
    goToChapterPrefix: 'Go to',
    stage: {
      voiceAssistantLabel: 'VOICE ASSISTANT',
      headingSpeak: 'Can you tell me what happened?',
      headingOrganise: 'A report takes shape.',
      headingReview: 'Review your complaint.',
      transcript1:
        'There is a large pothole outside my building in Sector 14. It has been there for five days.',
      transcript2: 'There is also a school nearby.',
      replyOrganise: 'Thank you. I’ve added that important location detail.',
      replyReview: 'Your complaint is ready. Would you like to review it?',
      replySpeak: 'Illustrative citizen transcript',
      documentAria: 'Complaint document',
      savedTitle: 'Your complaint has been saved!',
      savedOnDevice: 'Saved on this device.',
      savedForSession: 'Saved for this session.',
      demoRefDisclaimer:
        'This demo reference is issued by NagrikSuno. Government filing requires a separate submission.',
      backToReview: 'Back to review',
      civicReportLabel: 'CIVIC REPORT',
      statusEditing: 'Editing',
      statusDraft: 'Draft',
      statusReady: 'Ready for review',
      neighbourhoodComplaint: 'Neighbourhood complaint',
      photoAttached: 'Photo attached',
      photoAlt: 'Pothole evidence',
      saveChanges: 'Save changes',
      confirmDetails: 'Confirm details',
      editInformation: 'Edit information',
      fieldLabels: {
        Category: 'Category',
        Location: 'Location',
        Duration: 'Duration',
        Description: 'Description',
      },
      baseFields: {
        Category: 'Road damage / Pothole',
        Location: 'Sector 14, near the community park',
        Duration: '5 days',
        Description: 'Large pothole outside the residential building.',
      },
      schoolNearbySuffix: 'A school is nearby.',
    },
    deck: {
      sectionAria: 'Every Report Starts a Change — 3D Report Fan',
      eyebrow: 'FROM CITIZEN VOICE TO ACTION',
      headingMain: 'Every Report',
      headingMuted: 'Starts a Change.',
      reportStepsAria: 'Report steps',
      jumpToReportPrefix: 'Jump to report',
      previous: 'Previous',
      next: 'Next',
      previousAria: 'Previous report card',
      nextAria: 'Next report card',
      stagePrefix: 'Stage',
      locationLabel: 'Location',
      reportingDetailLabel: 'Reporting Detail',
      citizenContextLabel: 'Citizen Context',
      journeyProgressLabel: 'Five-report journey',
      inspectStepBtn: 'Inspect this step below',
      continueStoryBtn: 'Continue story',
      scrollHint: 'Scroll to advance fan',
      tapHint: 'Tap cards or buttons',
    },
    cards: [
      {
        id: 'card-01',
        tag: '01 · Street context',
        title: 'Sector 14 lane',
        stepLabel: 'Discover',
        detail: 'Neighbourhood street view before filing a report',
        status: 'Observed',
        category: 'Street Context',
        location: 'Sector 14 Main Turn, Gurugram',
        submittedDate: 'Active Citizen Observation',
        voiceNote: '"Sector 14 lane ke mod par road tooti hui hai..."',
      },
      {
        id: 'card-02',
        tag: '02 · Pothole evidence',
        title: 'Broken asphalt patch',
        stepLabel: 'Capture',
        detail: 'Deep road depression captured right from the lane',
        status: 'Photo attached',
        category: 'Road Damage / Pothole',
        location: 'Ward 14 · Sector 14 Residential Lane',
        submittedDate: '27 Nov · Voice + Photo',
        voiceNote: '"Sector 14 park ke paas bada gaddha hai, 5 din se..."',
      },
      {
        id: 'card-03',
        tag: '03 · Spoken details',
        title: '"Outside Sector 14 park"',
        stepLabel: 'Voice',
        detail: 'Hindi / Hinglish voice explanation transcribed into clear text',
        status: 'Voice captured',
        category: 'Multilingual Voice Note',
        location: 'Community Park Gate, Sector 14',
        submittedDate: 'Live Speech Transcription',
        voiceNote: '"Paanch din se aisa hi hai, gaadiyon ko dikkat ho rahi hai."',
      },
      {
        id: 'card-04',
        tag: '04 · Landmark noted',
        title: 'Community school route',
        stepLabel: 'Organise',
        detail: 'Nearest school & park context added automatically',
        status: 'Structured',
        category: 'Landmark & Safety',
        location: 'Near Community School Crossing',
        submittedDate: 'Auto-Extracted Context',
        voiceNote: '"School wali gali ke saamne landmark note kiya..."',
      },
      {
        id: 'card-05',
        tag: '05 · Organised draft',
        title: 'NS-DEMO-0142 ready',
        stepLabel: 'Saved',
        detail: 'Reviewed by citizen and saved to neighbourhood history',
        status: 'Confirmed',
        category: 'Ready Record',
        location: 'Sector 14 · Civic Authority Queue',
        submittedDate: 'Demo Record · Ref #0142',
        voiceNote: '"Citizen reviewed & saved draft NS-DEMO-0142"',
      },
    ],
  },
  story: {
    chapters: [
      { num: '01', label: 'Discover', id: 'home' },
      { num: '02', label: 'Notice', id: 'discover' },
      { num: '03', label: 'Capture', id: 'capture' },
      { num: '04', label: 'Voice', id: 'voice' },
      { num: '05', label: 'Organise', id: 'organise' },
      { num: '06', label: 'Review', id: 'review' },
      { num: '07', label: 'Saved', id: 'saved' },
    ],
    chaptersNavAria: 'Story chapters',
    defaultComplaint: {
      title: 'Large road pothole near Sector 14 residential lane',
      category: 'Road damage / Pothole',
      location: 'Sector 14, near the community park',
      duration: '5 days',
      landmark: 'Community school',
      description: 'Large pothole outside the residential building.',
      evidenceLabel: 'Captured pothole photograph',
      authority: 'Relevant local road maintenance authority',
    },
    discover: {
      sectionAria: 'Section 02: Notice the problem',
      eyebrow: '02 · NOTICE THE PROBLEM',
      titleMain: 'Some problems become part of everyday life.',
      titleMuted: "They shouldn't.",
      body: "A damaged road. A leaking pipe. Garbage left unattended. Reporting these problems shouldn't be difficult.",
      photoAlt: 'Close-up of the cracked asphalt pothole in Sector 14',
      callouts: [
        { label: 'Road damage', detail: 'Broken asphalt surface' },
        { label: 'Location', detail: 'Sector 14 residential lane' },
        { label: 'Duration', detail: 'Unattended for 5 days' },
        { label: 'Possible safety concern', detail: 'Hazard near school route' },
      ],
    },
    capture: {
      sectionAria: 'Section 03: Capture the evidence',
      viewfinderLabel: 'SIMULATED VIEWFINDER',
      evidenceFramePrefix: 'Evidence frame #',
      photoAlt: 'Street pothole framed inside NagrikSuno simulated viewfinder',
      autofocusLocked: 'AUTO-FOCUS LOCKED',
      roadSurfaceLabel: 'Sector 14 · Road surface',
      replayCaptureAria: 'Replay photo capture',
      thumbAlt: 'Captured pothole thumbnail',
      evidenceReady: 'Evidence ready',
      attachedDraftPrefix: 'Attached to draft #',
      eyebrow: '03 · CAPTURE THE EVIDENCE',
      titleMain: 'Show us',
      titleMuted: "what you're seeing.",
      body: "Snap a quick photo right from the lane. NagrikSuno keeps the image attached as visual context so you don't have to explain every crack or measurement by hand.",
      replayBtn: 'Replay capture',
      nextBtn: 'Next: Describe by voice',
      simNote:
        'Simulated camera preview for demonstration — no real camera permission is requested on this page.',
    },
    voice: {
      sectionAria: 'Section 04: Describe the problem by voice',
      eyebrow: '04 · TELL US WHAT HAPPENED',
      titleMain: 'No forms. No complicated steps.',
      titleMuted: 'Just tell us.',
      body: 'Speak naturally in the language you use every day. NagrikSuno listens for what went wrong, asks one simple follow-up if a landmark is missing, and prepares the rest.',
      chooseLangLabel: 'CHOOSE PREVIEW LANGUAGE',
      langTablistAria: 'Conversation language',
      replayBtn: 'Replay conversation',
      assistantName: 'NagrikSuno Voice Assistant',
      previewPrefix: 'Simulated multilingual voice preview',
      states: {
        Listening: 'Listening',
        Processing: 'Processing',
        Speaking: 'Speaking',
      },
      citizenLabel: 'CITIZEN',
      detectedPrefix: 'Detected:',
      langLabels: {
        english: 'English',
        hindi: 'Hindi',
        hinglish: 'Hinglish',
      },
    },
    organise: {
      sectionAria: 'Section 05: We organise the details',
      eyebrow: '05 · WE ORGANISE THE DETAILS',
      titleMain: 'Your words become',
      titleMuted: 'a clear complaint.',
      body: 'Key phrases from natural speech map automatically into structured civic fields alongside your street photo.',
      transcriptHeading: 'Spoken transcript',
      fieldsMappedSuffix: '/7 fields mapped',
      citizenStatementPrefix: 'CITIZEN STATEMENT',
      evidenceAlt: 'Captured street pothole attached as complaint evidence',
      evidenceSynced: 'Synced into complaint evidence slot',
      recordHeading: 'Structured complaint record',
      autoOrganised: 'Auto-organised',
      fieldLabels: {
        category: 'COMPLAINT CATEGORY',
        location: 'LOCATION',
        duration: 'DURATION',
        landmark: 'NEAREST LANDMARK',
        description: 'DESCRIPTION',
        authority: 'SUGGESTED AUTHORITY',
      },
      wheelLabels: [
        'Road damage',
        'Sector 14',
        'Drainage',
        'Water supply',
        'School zone',
        'Streetlight',
        'Sanitation',
        'Park corner',
      ],
    },
    review: {
      sectionAria: 'Section 06: Review before saving',
      eyebrow: '06 · REVIEW BEFORE SAVING',
      titleMain: 'Every detail.',
      titleMuted: 'Checked by you.',
      body: "Nothing is recorded without your approval. Read back the structured complaint, edit any word directly, and confirm when you're ready.",
      docEyebrow: 'CITIZEN REVIEW DOCUMENT',
      confirmedBadge: 'Confirmed',
      doneEditing: 'Done editing',
      editInfo: 'Edit information',
      labels: {
        title: 'Complaint title',
        category: 'Category',
        duration: 'Duration',
        location: 'Location',
        landmark: 'Nearest landmark',
        description: 'Description',
        authority: 'Suggested authority',
        attachedEvidence: 'Attached evidence',
      },
      evidenceAlt: 'Attached street pothole evidence',
      editHelperNote: 'Changes made here reflect immediately in your saved record below.',
      confirmBtn: 'Confirm details',
    },
    saved: {
      sectionAria: 'Section 07: Your complaint is saved',
      eyebrow: '07 · SAVED RECORD',
      titleMain: 'Your voice',
      titleMuted: 'has been recorded.',
      body: 'Your report is organised and kept in your NagrikSuno complaint history with photo evidence and clear neighbourhood context.',
      confirmedSaved: 'Confirmed by citizen · Saved',
      savedBadge: 'Saved',
      refLabel: 'PROTOTYPE REFERENCE',
      photoAlt: 'Saved complaint street evidence',
      locLabel: 'Location:',
      landmarkLabel: 'Landmark:',
      durationLabel: 'Duration:',
      disclaimer:
        'Illustrative NagrikSuno prototype receipt (NS-DEMO-0142) for user tracking — not an official government registration number.',
      tryDemoBtn: 'Try interactive demo',
      backToHomeBtn: 'Back to NagrikSuno',
    },
  },
  sections: {
    civicGap: {
      aria: 'Unreported civic problems scale and benchmarks',
      eyebrow: 'THE CIVIC REPORTING GAP',
      heading: 'Millions of everyday problems go unheard every year.',
      subheading:
        'When citizens are given a simple channel, issues get fixed. Most problems stay invisible simply because filing a complaint takes too much effort.',
      replayCounter: 'Replay counter',
      metrics: [
        {
          id: 'unreported-gap',
          suffix: '%',
          label: 'Everyday issues never formally logged',
          detail:
            'Estimated share of local potholes, choked drains, and dark streetlights abandoned before filing due to complex web forms and language barriers.',
          sourceTag: 'Illustrative civic friction estimate',
        },
        {
          id: 'swachhata-volume',
          suffix: ' Cr+',
          label: 'Urban sanitation complaints filed',
          detail:
            'When citizens have a simpler digital channel like Swachhata-MoHUA, millions report issues—achieving ~94% resolution once logged.',
          sourceTag: 'MoHUA Swachhata-Urban benchmark',
        },
        {
          id: 'disposal-days',
          suffix: ' Days',
          label: 'Central grievance disposal turnaround',
          detail:
            'Structured grievances on DARPG CPGRAMS resolve in roughly two weeks, compared with 30–48+ day delays on fragmented municipal escalations.',
          sourceTag: 'DARPG & Praja Foundation reports',
        },
        {
          id: 'local-bodies',
          suffix: '+',
          label: 'Cities & lakhs of village panchayats',
          detail:
            'Voice-first reporting in Hindi, English, and Hinglish reaches citizens across metropolitan wards, small towns, and rural communities.',
          sourceTag: 'National urban & rural footprint',
        },
      ],
    },
    howItWorks: {
      eyebrow: 'HOW NAGRIKSUNO WORKS',
      heading: 'From everyday problems to organised complaints.',
      subheading:
        'Scroll through the five stages—or select any step—to watch a raw street observation transform into an organised report.',
      stageOfTemplate: 'Stage {{current}} of {{total}}',
      citizenSpeaking: 'Citizen speaking naturally',
      stage0Quote: '"Sector 14 mein park ke paas bada gaddha hai, paanch din se."',
      photoAlt: 'Camera locking focus on pothole',
      catBadge: 'Category: Road damage / Pothole',
      durBadge: 'Duration: 5 days',
      mapPinLabel: 'Sector 14 · Community school',
      clarifyNote: 'One follow-up question confirms the nearest landmark automatically.',
      draftReady: 'Draft Complaint Ready',
      editable: 'Editable',
      evidenceAlt: 'Attached evidence preview',
      draftTitle: 'Road damage / Pothole',
      draftSub: 'Sector 14 · Near Community school',
      editDetails: 'Edit details',
      confirmBtn: 'Confirm',
      savedHistory: 'Saved to your NagrikSuno history',
      demoRefNote: 'Illustrative demo reference — ready for citizen tracking.',
      stages: [
        {
          step: '01',
          title: 'Speak',
          description:
            'Describe the issue naturally in Hindi, English, or Hinglish—just as you would tell a neighbour.',
          sample: '"Sector 14 mein park ke paas bada gaddha hai..."',
        },
        {
          step: '02',
          title: 'Understand',
          description:
            'NagrikSuno identifies the problem type, street context, and how long it has been left unresolved.',
          sample: 'Category detected: Road damage / Pothole',
        },
        {
          step: '03',
          title: 'Clarify',
          description:
            'If a landmark or ward detail is missing, it asks one simple follow-up question instead of a long form.',
          sample: '"Could you share the nearest landmark?"',
        },
        {
          step: '04',
          title: 'Confirm',
          description:
            'Review every structured field alongside your captured photo and edit anything before saving.',
          sample: 'Citizen review & inline edit ready',
        },
        {
          step: '05',
          title: 'Save',
          description:
            'Keep an organised complaint record with a clear summary ready for local civic follow-up.',
          sample: 'Saved to history · Demo ref NS-DEMO-0142',
        },
      ],
    },
    categoriesSection: {
      eyebrow: 'WHAT YOU CAN REPORT',
      heading: 'Everyday neighbourhood issues, clearly structured.',
      subheading:
        'Select any category to test how NagrikSuno turns a short spoken sentence into an organised complaint summary.',
      previewVoiceCta: 'Preview voice report',
      items: [
        {
          id: 'roads',
          title: 'Roads and potholes',
          description:
            'Cracked asphalt, sunken patches, damaged speed breakers, and unsafe stretches near homes or schools.',
          exampleVoice:
            'A deep pothole has opened near Sector 14 market road and two-wheelers keep skidding.',
          authorityHint: 'Local road & public works maintenance',
        },
        {
          id: 'garbage',
          title: 'Garbage collection',
          description:
            'Uncollected residential waste, overflowing street bins, and blocked collection points.',
          exampleVoice:
            'The community waste bin outside Block C has not been cleared for three days.',
          authorityHint: 'Municipal sanitation & solid waste team',
        },
        {
          id: 'water',
          title: 'Water supply and leakage',
          description:
            'Burst roadside pipelines, irregular drinking water supply, and leaking public handpumps.',
          exampleVoice:
            'Clean drinking water has been leaking from the main line near the primary school tap.',
          authorityHint: 'Local water supply & jal board wing',
        },
        {
          id: 'drainage',
          title: 'Drainage and sanitation',
          description:
            'Choked storm drains, standing water on lanes, and uncovered or damaged manhole covers.',
          exampleVoice:
            'The roadside drain is clogged and rainwater is pooling outside our lane.',
          authorityHint: 'Stormwater & drainage maintenance unit',
        },
        {
          id: 'streetlights',
          title: 'Broken streetlights',
          description:
            'Non-working street poles, flickering junction lights, and unlit pedestrian pathways after dusk.',
          exampleVoice:
            'Three streetlights along the community park lane have been dark for over a week.',
          authorityHint: 'Street lighting & electrical maintenance',
        },
        {
          id: 'facilities',
          title: 'Public facilities',
          description:
            'Damaged bus shelters, neglected public parks, broken school boundary walls, and civic signage.',
          exampleVoice:
            'The bench and footpath near the neighbourhood park entrance are broken.',
          authorityHint: 'Local civic amenities & ward office',
        },
      ],
    },
    horizontalStory: {
      aria: 'Horizontal storytelling statement',
      reducedHeadline: 'Every street. Every village. Every voice deserves to be heard.',
      part1: 'Every street.',
      micTitle: 'Natural speech',
      micSub: 'No form jargon',
      part2: 'Every village.',
      locTitle: 'Sector 14',
      locSub: 'Photo evidence',
      photoAlt: 'Captured road issue',
      part3: 'Every voice deserves to be heard.',
      docTitle: 'Organised report',
    },
    indiaWide: {
      eyebrow: 'MADE FOR ALL OF INDIA',
      headingMain: 'Wherever you live,',
      headingMuted: 'your voice matters.',
      tablistAria: 'Language preview',
      langLabels: {
        english: 'English',
        hindi: 'Hindi',
        hinglish: 'Hinglish',
      },
      examples: {
        english: {
          quote:
            'There is a large pothole outside my building in Sector 14 near the community park.',
          note: 'Clean English voice capture',
        },
        hindi: {
          quote:
            'सेक्टर 14 में कम्युनिटी पार्क के पास सड़क पर एक बड़ा गड्ढा है, पाँच दिनों से ठीक नहीं हुआ।',
          note: 'Devanagari & spoken Hindi support',
        },
        hinglish: {
          quote:
            'Sector 14 mein community park ke paas road par bada pothole hai, paanch din se aisa hi hai.',
          note: 'Mixed everyday conversational speech',
        },
      },
      launchNoteSuffix:
        'Launching with Hindi, English, and Hinglish, with regional-language expansion planned next.',
      urban: {
        alt: 'Indian urban residential neighbourhood with apartment balconies, paved road, streetlight, and waste bin',
        eyebrow: 'METROPOLITAN & URBAN COLONIES',
        title: 'Urban neighbourhoods',
        body: 'Built for dense residential sectors, housing colonies, and busy commuter lanes where municipal issues often fall between wards.',
        bullets: [
          'Damaged roads & potholes',
          'Overflowing garbage bins',
          'Blocked storm drainage',
          'Non-working streetlights',
        ],
      },
      rural: {
        alt: 'Indian rural village lane with homes, community water handpump, school building, and trees',
        eyebrow: 'SMALL TOWNS & GRAM PANCHAYATS',
        title: 'Rural & semi-urban communities',
        body: 'Designed for voice-first clarity so citizens do not need English typing skills or complex portal navigation to record local issues.',
        bullets: [
          'Village-road damage',
          'Drinking-water shortages',
          'Sanitation & handpumps',
          'Local public facilities',
        ],
      },
    },
    trustPrinciples: [
      {
        title: 'Speech read-back and correction',
        detail:
          'Every detail NagrikSuno captures from your voice is shown back to you in clear text so you can correct landmarks, dates, or descriptions immediately.',
      },
      {
        title: 'User confirmation before saving',
        detail:
          'Nothing is saved automatically in the background. You review the complete structured complaint and explicitly choose when to confirm.',
      },
      {
        title: 'Text fallback whenever needed',
        detail:
          'In noisy streets or quiet spaces where speaking is inconvenient, you can type or adjust any field directly with full keyboard support.',
      },
      {
        title: 'Permission-based location and photo access',
        detail:
          'Camera and location are only accessed when you actively choose to attach evidence or confirm your neighbourhood pin.',
      },
      {
        title: 'Responsible personal-data handling',
        detail:
          'Complaints focus on the civic issue and public landmark—avoiding unnecessary collection of sensitive personal identifiers.',
      },
      {
        title: 'Transparent demo vs official registration',
        detail:
          'Application-generated references such as NS-DEMO-0142 are strictly for tracking inside NagrikSuno and are never presented as official government registration numbers.',
      },
    ],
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
  reportPage: {
    backToHome: 'Back to Home',
    previousStep: 'Previous Step',
    myComplaints: 'My Complaints',
    step1Eyebrow: 'Citizen Complaint Portal · Step 1 / 3',
    step2Eyebrow: 'Citizen Complaint Portal · Step 2 / 3',
    step3Eyebrow: 'Citizen Complaint Portal · Step 3 / 3',
    step1HeroTitle: "Tell us, what's happening in your neighbourhood?",
    step1HeroAltTitle: 'Aapki Awaaz,\nSarkar Tak',
    step1HeroSub: 'Simply describe the problem. You can speak, type or upload a photo.',
    step1CardHeading: 'What happened in your neighbourhood?',
    step1CardSub: 'Speak in your preferred language.',
    step1LabelDescribe: 'Describe problem',
    step2LabelReview: 'Review complaint',
    step3LabelSubmit: 'Submit complaint',
    listeningSpeakNow: 'Listening... Speak now',
    orUpper: 'OR',
    addPhotoShort: 'Add photo',
    collectedInfoTitle: 'Information collected so far',
    emptyValueLabel: 'Not provided yet',
    photoNotAttached: 'Not attached',
    photoLabelShort: 'Photograph',
    step2HeroTitle: 'Review your complaint',
    step2HeroSub:
      'Please make sure the information below is correct. You can edit anything before submitting.',
    complaintDetailsHeading: 'Complaint Details',
    editBtn: 'Edit',
    attachedPhotoHeading: 'Attached Photograph',
    addPhotographBtn: 'Add Photograph',
    goBackBtn: 'Go Back',
    continueFinalReviewBtn: 'Continue to Final Review',
    step3HeroTitle: 'Finalise and submit',
    step3HeroSub: 'Please check your complaint information one last time.',
    complaintInfoHeading: 'Complaint Information',
    referenceNoticeBanner:
      'After successfully submitting your complaint, you will receive a unique reference number.',
    editComplaintBtn: 'Edit Complaint',
    submitComplaintBtn: 'Submit Complaint',
    successHeading: 'Your complaint has been successfully submitted!',
    successSubheading: 'Thank you for helping us improve your neighbourhood.',
    copyReferenceAria: 'Copy reference number',
    copiedFeedback: 'Copied!',
    submittedOnLabel: 'Submitted on',
    pageHeading: 'Report a neighbourhood problem',
    pageSubheading:
      "Tell us what is happening in your area. Speak naturally, attach a photograph, and we'll help prepare your complaint.",
    step3SubmitTitle: 'Submit your complaint',
    understoodTitle: 'Complaint progress',
    understoodEmptyHint:
      'Details you share by voice or text will appear here automatically as your complaint takes shape.',
    understoodProblem: 'Problem identified',
    understoodLocation: 'Location identified',
    understoodDuration: 'Duration identified',
    understoodPhoto: 'Photograph attached',
    photoAttachedBadge: 'Photograph attached',
    photoReplace: 'Replace photo',
    photoUploading: 'Uploading photograph...',
    photoUploadError: 'Photo could not be uploaded. You can still submit your complaint.',
    missingFieldTag: 'Not provided yet',
    continueToSubmit: 'Continue to submit',
    submitStepHeader: 'Confirm & submit complaint',
    submitStepSub:
      'Please verify the final summary below. Once confirmed, your complaint will be saved securely with a tracking reference.',
    readyToSubmitBadge: 'Ready to submit',
    backToEdit: 'Back to edit',
    confirmSubmitBtn: 'Confirm & Submit',
    submittingBtn: 'Submitting...',
    statusConfirmed: 'Confirmed',
    noPhotoAttached: 'No photograph attached',
    historySubmittedAt: 'Submitted',
  },
};
