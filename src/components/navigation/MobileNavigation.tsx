import { ArrowRight, X } from 'lucide-react';
import { useEffect } from 'react';

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (targetId: string) => void;
  onOpenReportDemo: () => void;
  links: ReadonlyArray<{ label: string; href: string }>;
  reportLabel: string;
  closeMenuLabel: string;
  menuAriaLabel: string;
}

export function MobileNavigation({
  isOpen,
  onClose,
  onNavigate,
  onOpenReportDemo,
  links,
  reportLabel,
  closeMenuLabel,
  menuAriaLabel,
}: MobileNavigationProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={menuAriaLabel}
    >
      <div
        className="absolute inset-0 bg-[#293633]/20 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
      />
      <div className="absolute right-3 top-3 left-3 rounded-2xl border border-[var(--line)] bg-[var(--white)] p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
          <span className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
            NagrikSuno
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeMenuLabel}
            className="btn-press flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--paper)] text-[var(--ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-4 flex flex-col gap-1">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(link.href.replace('#', ''));
                onClose();
              }}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-base font-medium text-[var(--ink)] transition-colors hover:bg-[var(--paper)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="mt-5 border-t border-[var(--line)] pt-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenReportDemo();
            }}
            className="btn-press flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--ink)] px-5 text-sm font-semibold text-white hover:bg-[#23272B]"
          >
            <span>{reportLabel}</span>
            <ArrowRight className="h-4 w-4 text-[var(--mint)]" />
          </button>
        </div>
      </div>
    </div>
  );
}
