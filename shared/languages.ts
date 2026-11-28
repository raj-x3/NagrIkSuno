export type EnabledLanguageCode = 'en' | 'hi';

export type FutureLanguageCode =
  | 'bn'
  | 'mr'
  | 'ta'
  | 'te'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'pa'
  | 'or'
  | 'ur';

export type LanguageCode = EnabledLanguageCode | FutureLanguageCode;

export type SpeechProviderType = 'browser' | 'cloud';

export interface LanguageConfig {
  code: LanguageCode;
  bcp47: string;
  englishName: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  enabled: boolean;
  speechProvider: SpeechProviderType;
}

export const LANGUAGE_REGISTRY: readonly LanguageConfig[] = [
  {
    code: 'en',
    bcp47: 'en-IN',
    englishName: 'English',
    nativeName: 'English',
    dir: 'ltr',
    enabled: true,
    speechProvider: 'browser',
  },
  {
    code: 'hi',
    bcp47: 'hi-IN',
    englishName: 'Hindi',
    nativeName: 'हिन्दी',
    dir: 'ltr',
    enabled: true,
    speechProvider: 'browser',
  },
  {
    code: 'bn',
    bcp47: 'bn-IN',
    englishName: 'Bengali',
    nativeName: 'বাংলা',
    dir: 'ltr',
    enabled: false,
    speechProvider: 'cloud',
  },
  {
    code: 'mr',
    bcp47: 'mr-IN',
    englishName: 'Marathi',
    nativeName: 'मराठी',
    dir: 'ltr',
    enabled: false,
    speechProvider: 'cloud',
  },
  {
    code: 'ta',
    bcp47: 'ta-IN',
    englishName: 'Tamil',
    nativeName: 'தமிழ்',
    dir: 'ltr',
    enabled: false,
    speechProvider: 'cloud',
  },
  {
    code: 'te',
    bcp47: 'te-IN',
    englishName: 'Telugu',
    nativeName: 'తెలుగు',
    dir: 'ltr',
    enabled: false,
    speechProvider: 'cloud',
  },
  {
    code: 'gu',
    bcp47: 'gu-IN',
    englishName: 'Gujarati',
    nativeName: 'ગુજરાતી',
    dir: 'ltr',
    enabled: false,
    speechProvider: 'cloud',
  },
  {
    code: 'kn',
    bcp47: 'kn-IN',
    englishName: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    dir: 'ltr',
    enabled: false,
    speechProvider: 'cloud',
  },
  {
    code: 'ml',
    bcp47: 'ml-IN',
    englishName: 'Malayalam',
    nativeName: 'മലയാളം',
    dir: 'ltr',
    enabled: false,
    speechProvider: 'cloud',
  },
  {
    code: 'pa',
    bcp47: 'pa-IN',
    englishName: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    dir: 'ltr',
    enabled: false,
    speechProvider: 'cloud',
  },
  {
    code: 'or',
    bcp47: 'or-IN',
    englishName: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    dir: 'ltr',
    enabled: false,
    speechProvider: 'cloud',
  },
  {
    code: 'ur',
    bcp47: 'ur-IN',
    englishName: 'Urdu',
    nativeName: 'اردو',
    dir: 'rtl',
    enabled: false,
    speechProvider: 'cloud',
  },
] as const;

export const ENABLED_LANGUAGES = LANGUAGE_REGISTRY.filter(
  (l): l is LanguageConfig & { code: EnabledLanguageCode } => l.enabled,
);

export function getLanguageConfig(code: string): LanguageConfig {
  return (
    LANGUAGE_REGISTRY.find((l) => l.code === code) ?? LANGUAGE_REGISTRY[0]
  );
}

export function isEnabledLanguage(code: string): code is EnabledLanguageCode {
  return LANGUAGE_REGISTRY.some((l) => l.code === code && l.enabled);
}

export interface LanguageRolesState {
  uiLanguage: EnabledLanguageCode;
  speechInputLanguage: EnabledLanguageCode;
  assistantLanguage: EnabledLanguageCode;
  documentLanguage: EnabledLanguageCode;
}
