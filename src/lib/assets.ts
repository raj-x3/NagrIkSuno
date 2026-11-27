export const ASSETS = {
  heroStreet: '/assets/street.webp',
  potholeCloseup: '/src/assets/images/indian_pothole_closeup_1795718098123.jpg',
  urbanIndia: '/src/assets/images/india_urban_neighbourhood_1795718098533.jpg',
  ruralIndia: '/src/assets/images/india_rural_village_1795718099296.jpg',
  community0: '/assets/community-0.webp',
  community1: '/assets/community-1.webp',
  community2: '/assets/community-2.webp',
} as const;

export interface StoryChapter {
  num: string;
  label: string;
  id: string;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  { num: '01', label: 'Discover', id: 'home' },
  { num: '02', label: 'Notice', id: 'discover' },
  { num: '03', label: 'Capture', id: 'capture' },
  { num: '04', label: 'Voice', id: 'voice' },
  { num: '05', label: 'Organise', id: 'organise' },
  { num: '06', label: 'Review', id: 'review' },
  { num: '07', label: 'Saved', id: 'saved' },
];

export interface ConversationTurn {
  id: string;
  speaker: 'assistant' | 'citizen';
  text: string;
  highlightToken?: string;
}

export type VoiceLang = 'english' | 'hindi' | 'hinglish';

export const MULTILINGUAL_CONVERSATIONS: Record<
  VoiceLang,
  { label: string; turns: ConversationTurn[] }
> = {
  english: {
    label: 'English',
    turns: [
      {
        id: 'en-1',
        speaker: 'assistant',
        text: 'Can you tell me what happened?',
      },
      {
        id: 'en-2',
        speaker: 'citizen',
        text: 'There is a large pothole outside my building in Sector 14. It has been there for five days.',
        highlightToken: 'Road damage · Sector 14 · 5 days',
      },
      {
        id: 'en-3',
        speaker: 'assistant',
        text: 'Could you tell me the nearest landmark?',
      },
      {
        id: 'en-4',
        speaker: 'citizen',
        text: 'Near the community park. There is also a school nearby.',
        highlightToken: 'Community park · Community school',
      },
    ],
  },
  hindi: {
    label: 'Hindi',
    turns: [
      {
        id: 'hi-1',
        speaker: 'assistant',
        text: 'कृपया बताएं कि आपके मोहल्ले में क्या समस्या है?',
      },
      {
        id: 'hi-2',
        speaker: 'citizen',
        text: 'सेक्टर 14 में मेरी बिल्डिंग के बाहर सड़क पर बड़ा गड्ढा है। यह पाँच दिनों से यहीं है।',
        highlightToken: 'सड़क क्षति · सेक्टर 14 · 5 दिन',
      },
      {
        id: 'hi-3',
        speaker: 'assistant',
        text: 'क्या आप पास की कोई पहचान बता सकते हैं?',
      },
      {
        id: 'hi-4',
        speaker: 'citizen',
        text: 'कम्युनिटी पार्क के पास, वहीं पास में एक स्कूल भी है।',
        highlightToken: 'कम्युनिटी पार्क · स्कूल',
      },
    ],
  },
  hinglish: {
    label: 'Hinglish',
    turns: [
      {
        id: 'hg-1',
        speaker: 'assistant',
        text: 'Bataiye, aapke neighbourhood mein kya problem hui hai?',
      },
      {
        id: 'hg-2',
        speaker: 'citizen',
        text: 'Sector 14 mein meri building ke bahar ek bada pothole hai. Paanch din se aisa hi hai.',
        highlightToken: 'Pothole · Sector 14 · 5 days',
      },
      {
        id: 'hg-3',
        speaker: 'assistant',
        text: 'Kya aap aas-paas ka koi landmark bata sakte hain?',
      },
      {
        id: 'hg-4',
        speaker: 'citizen',
        text: 'Community park ke paas hai, aur wahin bagal mein ek school bhi hai.',
        highlightToken: 'Community park · Community school',
      },
    ],
  },
};

export const STORY_CONVERSATION = MULTILINGUAL_CONVERSATIONS.english.turns;

export interface ComplaintFormState {
  title: string;
  category: string;
  location: string;
  duration: string;
  landmark: string;
  description: string;
  evidenceLabel: string;
  authority: string;
}

export const DEFAULT_COMPLAINT: ComplaintFormState = {
  title: 'Large road pothole near Sector 14 residential lane',
  category: 'Road damage / Pothole',
  location: 'Sector 14, near the community park',
  duration: '5 days',
  landmark: 'Community school',
  description: 'Large pothole outside the residential building.',
  evidenceLabel: 'Captured pothole photograph',
  authority: 'Relevant local road maintenance authority',
};

export interface WorkStage {
  step: string;
  title: string;
  description: string;
  sample: string;
}

export const HOW_IT_WORKS_STAGES: WorkStage[] = [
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
];

export interface CivicCategory {
  id: string;
  title: string;
  description: string;
  exampleVoice: string;
  authorityHint: string;
}

export const CIVIC_CATEGORIES: CivicCategory[] = [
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
];

export const TRUST_PRINCIPLES = [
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
];

export interface CivicGapMetric {
  id: string;
  target: number;
  decimals: number;
  prefix?: string;
  suffix: string;
  label: string;
  detail: string;
  sourceTag: string;
}

export const CIVIC_GAP_METRICS: CivicGapMetric[] = [
  {
    id: 'unreported-gap',
    target: 68,
    decimals: 0,
    prefix: '~',
    suffix: '%',
    label: 'Everyday issues never formally logged',
    detail:
      'Estimated share of local potholes, choked drains, and dark streetlights abandoned before filing due to complex web forms and language barriers.',
    sourceTag: 'Illustrative civic friction estimate',
  },
  {
    id: 'swachhata-volume',
    target: 2.55,
    decimals: 2,
    suffix: ' Cr+',
    label: 'Urban sanitation complaints filed',
    detail:
      'When citizens have a simpler digital channel like Swachhata-MoHUA, millions report issues—achieving ~94% resolution once logged.',
    sourceTag: 'MoHUA Swachhata-Urban benchmark',
  },
  {
    id: 'disposal-days',
    target: 15,
    decimals: 0,
    suffix: ' Days',
    label: 'Central grievance disposal turnaround',
    detail:
      'Structured grievances on DARPG CPGRAMS resolve in roughly two weeks, compared with 30–48+ day delays on fragmented municipal escalations.',
    sourceTag: 'DARPG & Praja Foundation reports',
  },
  {
    id: 'local-bodies',
    target: 4000,
    decimals: 0,
    suffix: '+',
    label: 'Cities & lakhs of village panchayats',
    detail:
      'Voice-first reporting in Hindi, English, and Hinglish reaches citizens across metropolitan wards, small towns, and rural communities.',
    sourceTag: 'National urban & rural footprint',
  },
];
