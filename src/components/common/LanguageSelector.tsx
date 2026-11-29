import { ChevronDown, Globe } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  LANGUAGE_REGISTRY,
  getLanguageConfig,
  isEnabledLanguage,
  type EnabledLanguageCode,
} from '../../../shared/languages';
import { probeSpeechCapabilities } from '../../lib/speechAdapters';
import { getLocaleDictionary } from '../../locales';

interface LanguageSelectorProps {
  value: EnabledLanguageCode;
  uiLanguage: EnabledLanguageCode;
  onChange: (next: EnabledLanguageCode) => void;
  compact?: boolean;
  label?: string;
}

export function LanguageSelector({
  value,
  uiLanguage,
  onChange,
  compact = false,
  label,
}: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dict = getLocaleDictionary(uiLanguage);
  const current = getLanguageConfig(value);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label || dict.languageSelector.label}
        className={`btn-press inline-flex items-center gap-1.5 rounded-lg border border-[#DCE5EC] bg-white text-xs font-semibold text-[#172B3A] transition-colors hover:border-[#C8D4DE] focus-visible:outline-2 focus-visible:outline-[#256B83] ${
          compact ? 'h-10 px-3 sm:h-[42px]' : 'px-3 py-1.5'
        }`}
      >
        <Globe className="h-3.5 w-3.5 text-[#256B83]" />
        <span>{current.nativeName}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#8291A0] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={dict.languageSelector.label}
          className="absolute right-0 z-50 mt-2 max-h-72 w-60 overflow-y-auto rounded-xl border border-[#DCE5EC] bg-white p-1.5 shadow-[0_14px_36px_rgba(23,43,58,0.12)]"
        >
          {LANGUAGE_REGISTRY.map((lang) => {
            const caps = probeSpeechCapabilities(lang.code);
            const active = lang.code === value;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={active}
                disabled={!lang.enabled}
                onClick={() => {
                  if (isEnabledLanguage(lang.code)) {
                    onChange(lang.code);
                    setOpen(false);
                  }
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                  active
                    ? 'bg-[#EAF2F6] font-semibold text-[#256B83]'
                    : lang.enabled
                      ? 'text-[#172B3A] hover:bg-[#F5F7FA]'
                      : 'cursor-not-allowed text-[#8291A0] opacity-75'
                }`}
              >
                <span className="flex flex-col">
                  <span dir={lang.dir} className="font-medium">
                    {lang.nativeName}
                  </span>
                  <span className="text-[10px] text-[#8291A0]">
                    {lang.englishName} · {lang.bcp47}
                  </span>
                </span>

                {lang.enabled ? (
                  <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#256B83] ring-1 ring-[#DCE5EC]">
                    {caps.sttAvailable
                      ? dict.languageSelector.voiceBadge
                      : dict.languageSelector.textBadge}
                  </span>
                ) : (
                  <span className="rounded-md bg-[#F0F3F6] px-1.5 py-0.5 text-[10px] font-medium text-[#8291A0]">
                    {dict.languageSelector.comingSoon}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
