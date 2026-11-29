import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  getLanguageConfig,
  isEnabledLanguage,
  type EnabledLanguageCode,
  type LanguageRolesState,
} from '../../shared/languages';
import { getLocaleDictionary } from '../locales';
import type { LocaleDictionary } from '../locales/en';

const STORAGE_KEY = 'nagriksuno.languageRoles.v1';

const DEFAULT_LANGUAGE_ROLES: LanguageRolesState = {
  uiLanguage: 'en',
  speechInputLanguage: 'en',
  assistantLanguage: 'en',
  documentLanguage: 'en',
};

function loadPersistedRoles(): LanguageRolesState {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE_ROLES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LANGUAGE_ROLES;
    const parsed = JSON.parse(raw) as Partial<LanguageRolesState>;
    const uiLanguage =
      parsed.uiLanguage && isEnabledLanguage(parsed.uiLanguage)
        ? parsed.uiLanguage
        : DEFAULT_LANGUAGE_ROLES.uiLanguage;
    return {
      uiLanguage,
      speechInputLanguage:
        parsed.speechInputLanguage && isEnabledLanguage(parsed.speechInputLanguage)
          ? parsed.speechInputLanguage
          : uiLanguage,
      assistantLanguage:
        parsed.assistantLanguage && isEnabledLanguage(parsed.assistantLanguage)
          ? parsed.assistantLanguage
          : uiLanguage,
      documentLanguage:
        parsed.documentLanguage && isEnabledLanguage(parsed.documentLanguage)
          ? parsed.documentLanguage
          : uiLanguage,
    };
  } catch {
    return DEFAULT_LANGUAGE_ROLES;
  }
}

export function interpolate(
  template: string,
  params?: Record<string, string | number>,
): string {
  if (!params) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) =>
    params[key] !== undefined ? String(params[key]) : `{{${key}}}`,
  );
}

interface I18nContextValue {
  languageRoles: LanguageRolesState;
  setLanguageRoles: (
    next: LanguageRolesState | ((prev: LanguageRolesState) => LanguageRolesState),
  ) => void;
  setApplicationLanguage: (code: EnabledLanguageCode) => void;
  setSpeechInputLanguage: (code: EnabledLanguageCode) => void;
  dict: LocaleDictionary;
  uiConfig: ReturnType<typeof getLanguageConfig>;
  formatDateTime: (isoOrDate: string | Date) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [languageRoles, setLanguageRolesState] =
    useState<LanguageRolesState>(loadPersistedRoles);

  const setLanguageRoles = useCallback(
    (
      updater:
        | LanguageRolesState
        | ((prev: LanguageRolesState) => LanguageRolesState),
    ) => {
      setLanguageRolesState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore storage quota / privacy mode errors
        }
        return next;
      });
    },
    [],
  );

  const setApplicationLanguage = useCallback(
    (code: EnabledLanguageCode) => {
      setLanguageRoles((prev) => ({
        ...prev,
        uiLanguage: code,
        speechInputLanguage: code,
        assistantLanguage: code,
        documentLanguage: code,
      }));
    },
    [setLanguageRoles],
  );

  const setSpeechInputLanguage = useCallback(
    (code: EnabledLanguageCode) => {
      setLanguageRoles((prev) => ({
        ...prev,
        speechInputLanguage: code,
      }));
    },
    [setLanguageRoles],
  );

  const uiConfig = useMemo(
    () => getLanguageConfig(languageRoles.uiLanguage),
    [languageRoles.uiLanguage],
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = uiConfig.bcp47;
    document.documentElement.dir = uiConfig.dir;
  }, [uiConfig]);

  const dict = useMemo(
    () => getLocaleDictionary(languageRoles.uiLanguage),
    [languageRoles.uiLanguage],
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = dict.meta.pageTitle;
  }, [dict.meta.pageTitle]);

  const formatDateTime = useCallback(
    (isoOrDate: string | Date) => {
      const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
      return date.toLocaleString(uiConfig.bcp47, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    },
    [uiConfig.bcp47],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      languageRoles,
      setLanguageRoles,
      setApplicationLanguage,
      setSpeechInputLanguage,
      dict,
      uiConfig,
      formatDateTime,
    }),
    [
      dict,
      formatDateTime,
      languageRoles,
      setApplicationLanguage,
      setLanguageRoles,
      setSpeechInputLanguage,
      uiConfig,
    ],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
