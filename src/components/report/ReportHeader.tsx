import { ArrowLeft, FileText } from 'lucide-react';
import { useI18n } from '../../i18n';
import { LanguageSelector } from '../common/LanguageSelector';

interface ReportHeaderProps {
  activeTab: 'new' | 'history';
  currentStepNumber: 1 | 2 | 3;
  isSuccess?: boolean;
  onChangeTab: (tab: 'new' | 'history') => void;
  onBack: () => void;
  onNavigateHome: () => void;
}

export function ReportHeader({
  activeTab,
  currentStepNumber,
  isSuccess = false,
  onChangeTab,
  onBack,
  onNavigateHome,
}: ReportHeaderProps) {
  const { languageRoles, setApplicationLanguage, dict } = useI18n();
  const pageCopy = dict.reportPage;

  const showBackNav = !isSuccess;
  const backLabel =
    activeTab === 'new' && currentStepNumber > 1
      ? pageCopy.previousStep
      : pageCopy.backToHome;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-white">
      <div className="mx-auto flex h-[60px] max-w-[1160px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Circular Teal Logo + Wordmark | Back Navigation */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            aria-label={dict.nav.homeAria}
            className="flex shrink-0 items-center gap-2.5 text-[var(--text-primary)]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-2xs">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M4 12V12.01M8 8V16M12 5V19M16 8.5V15.5M20 11V13"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="font-display text-[17px] font-semibold tracking-tight text-[var(--text-primary)] sm:text-[18px]">
              NagrikSuno
            </span>
          </a>

          {showBackNav && (
            <>
              <span
                aria-hidden="true"
                className="hidden h-5 w-px bg-[var(--border)] sm:inline-block"
              />
              <button
                type="button"
                onClick={onBack}
                aria-label={backLabel}
                className="btn-press inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-blue)] hover:text-[var(--text-primary)] sm:text-[13px]"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />
                <span className="hidden truncate sm:inline">{backLabel}</span>
              </button>
            </>
          )}
        </div>

        {/* Right: My Complaints | Language Selector */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={() => onChangeTab(activeTab === 'history' ? 'new' : 'history')}
            className={`btn-press inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors sm:text-[13px] ${
              activeTab === 'history'
                ? 'bg-[var(--surface-blue)] text-[var(--primary)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg)] hover:text-[var(--text-primary)]'
            }`}
          >
            <FileText className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>{pageCopy.myComplaints}</span>
          </button>

          <span
            aria-hidden="true"
            className="h-5 w-px bg-[var(--border)]"
          />

          <LanguageSelector
            value={languageRoles.uiLanguage}
            uiLanguage={languageRoles.uiLanguage}
            onChange={setApplicationLanguage}
            compact
          />
        </div>
      </div>
    </header>
  );
}
