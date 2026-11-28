import { useI18n } from '../../i18n';

export function Footer() {
  const { dict } = useI18n();
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[var(--line)] bg-[var(--white)] px-5 py-12 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--line)] pb-10 md:flex-row md:items-start">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5 text-[var(--ink)]">
              <svg
                width="26"
                height="26"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect width="32" height="32" rx="9" fill="#E5F2ED" />
                <path
                  d="M9 16V16.01M13 11.5V20.5M17 8.5V23.5M21 12.5V19.5M24.5 15V17"
                  stroke="#4B8F7E"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
              <span className="font-display text-lg font-semibold tracking-tight">
                NagrikSuno
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink2)]">
              {dict.landing.footerTagline}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:gap-14">
            <div>
              <p className="font-semibold text-[var(--ink)]">{dict.landing.footerExplore}</p>
              <ul className="mt-3 space-y-2 text-[var(--ink2)]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('discover')}
                    className="hover:text-[var(--ink)]"
                  >
                    {dict.landing.footerJourney}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('how-it-works')}
                    className="hover:text-[var(--ink)]"
                  >
                    {dict.landing.footerHowItWorks}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('what-you-can-report')}
                    className="hover:text-[var(--ink)]"
                  >
                    {dict.landing.footerWhatToReport}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-semibold text-[var(--ink)]">{dict.landing.footerPrinciples}</p>
              <ul className="mt-3 space-y-2 text-[var(--ink2)]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('for-everyone')}
                    className="hover:text-[var(--ink)]"
                  >
                    {dict.landing.footerAllIndia}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('about')}
                    className="hover:text-[var(--ink)]"
                  >
                    {dict.landing.footerTrustPrivacy}
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-[var(--muted)] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} NagrikSuno. Interactive product demonstration.</p>
          <p>
            Demo reference numbers (e.g. NS-DEMO-0142) are illustrative only and
            not official government registrations.
          </p>
        </div>
      </div>
    </footer>
  );
}
