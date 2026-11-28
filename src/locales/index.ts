import type { EnabledLanguageCode } from '../../shared/languages';
import { enLocale, type LocaleDictionary } from './en';
import { hiLocale } from './hi';

export const LOCALES: Record<EnabledLanguageCode, LocaleDictionary> = {
  en: enLocale,
  hi: hiLocale,
};

export function getLocaleDictionary(code: EnabledLanguageCode): LocaleDictionary {
  return LOCALES[code] ?? LOCALES.en;
}

export type { LocaleDictionary };
