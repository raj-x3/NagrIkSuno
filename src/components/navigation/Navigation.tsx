import { ArrowRight, Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { EnabledLanguageCode } from '../../../shared/languages';
import { getLocaleDictionary } from '../../locales';
import { LanguageSelector } from '../common/LanguageSelector';
import { MobileNavigation } from './MobileNavigation';

interface NavigationProps {
  uiLanguage: EnabledLanguageCode;
  onChangeUiLanguage: (lang: EnabledLanguageCode) => void;
  onOpenReportDemo: () => void;
}

export function Navigation({
  uiLanguage,
  onChangeUiLanguage,
  onOpenReportDemo,
}: NavigationProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dict = getLocaleDictionary(uiLanguage);

  const navLinks = [
    { label: dict.nav.journey, href: '#discover' },
    { label: dict.nav.howItWorks, href: '#how-it-works' },
    { label: dict.nav.whatYouCanReport, href: '#what-you-can-report' },
    { label: dict.nav.forEveryone, href: '#for-everyone' },
    { label: dict.nav.about, href: '#about' },
  ];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavigate = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-[var(--line)] bg-white/92 shadow-[0_2px_18px_rgba(17,19,21,0.04)] backdrop-blur-md'
            : 'bg-white/65 backdrop-blur-xs'
        }`}
      >
        <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-6 sm:px-7 lg:h-[76px] lg:px-9">
          {/* Zone 1: Brand wordmark + obsidian/mint voice emblem */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[var(--ink)]"
            aria-label={dict.nav.homeAria}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="32" height="32" rx="8" fill="#172B3A" />
              <path
                d="M9 16V16.01M13 11.5V20.5M17 8.5V23.5M21 12.5V19.5M24.5 15V17"
                stroke="#EAF2F6"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-display text-[19px] font-semibold tracking-[-0.025em] text-[var(--ink)]">
              NagrikSuno
            </span>
          </a>

          {/* Zone 2: Center navigation links */}
          <nav
            className="hidden items-center gap-6 lg:flex lg:gap-7"
            aria-label={dict.nav.primaryNavAria}
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate(link.href.replace('#', ''));
                }}
                className="group relative shrink-0 whitespace-nowrap py-1 text-[13.5px] font-medium text-[var(--ink2)] transition-colors duration-150 hover:text-[var(--ink)]"
              >
                {link.label}
                <span className="absolute right-0 bottom-0 left-0 h-[1.5px] origin-left scale-x-0 bg-[var(--ink)] transition-transform duration-200 group-hover:scale-x-100" />
              </a>
            ))}
          </nav>

          {/* Zone 3: Language selector + High-contrast obsidian primary CTA button */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <LanguageSelector
              value={uiLanguage}
              uiLanguage={uiLanguage}
              onChange={onChangeUiLanguage}
              compact
            />

            <button
              type="button"
              onClick={onOpenReportDemo}
              className="btn-press group flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#256B83] px-2.5 text-[12px] font-semibold whitespace-nowrap text-white shadow-xs hover:bg-[#1D586D] sm:h-[42px] sm:gap-2 sm:px-5 sm:text-[13.5px]"
            >
              <span>{dict.nav.reportProblem}</span>
              <ArrowRight className="h-3.5 w-3.5 text-white/90 transition-transform duration-200 group-hover:translate-x-0.5 sm:h-4 sm:w-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={dict.nav.openMenu}
              aria-expanded={mobileOpen}
              className="btn-press flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--white)] text-[var(--ink)] sm:h-10 sm:w-10 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <MobileNavigation
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onNavigate={handleNavigate}
        onOpenReportDemo={onOpenReportDemo}
        links={navLinks}
        reportLabel={dict.nav.reportProblem}
        closeMenuLabel={dict.landing.mobileCloseMenu}
        menuAriaLabel={dict.landing.mobileMenuLabel}
      />
    </>
  );
}
