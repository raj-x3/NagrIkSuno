import type { EnabledLanguageCode } from '../../shared/languages';
import { LOCALES, getLocaleDictionary, type LocaleDictionary } from '../locales';

export type ReportFlowCopy = LocaleDictionary['reportModal'] & {
  categories: LocaleDictionary['categories'];
};

export const REPORT_COPY: Record<EnabledLanguageCode, ReportFlowCopy> = {
  en: {
    ...LOCALES.en.reportModal,
    categories: LOCALES.en.categories,
  },
  hi: {
    ...LOCALES.hi.reportModal,
    categories: LOCALES.hi.categories,
  },
};

export { getLocaleDictionary, LOCALES };
export type { LocaleDictionary };
