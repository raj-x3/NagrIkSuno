import { FileText, Plus, RotateCcw } from 'lucide-react';
import type { SavedComplaintRecord } from '../../../shared/complaintSchema';
import { useI18n } from '../../i18n';

interface MyReportsViewProps {
  items: SavedComplaintRecord[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onStartNewReport: () => void;
}

export function MyReportsView({
  items,
  loading,
  error,
  onRefresh,
  onStartNewReport,
}: MyReportsViewProps) {
  const { dict, formatDateTime } = useI18n();
  const copy = dict.reportModal;
  const pageCopy = dict.reportPage;

  return (
    <div className="mx-auto max-w-[840px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-[28px]">
            {copy.historyTitle}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>{copy.historyRefresh}</span>
          </button>
          <button
            type="button"
            onClick={onStartNewReport}
            className="btn-press inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--primary-hover)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{copy.tabNewReport}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[var(--border)] bg-white p-10 text-center text-sm text-[var(--text-secondary)]">
          {copy.historyLoading}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-[var(--border)] bg-[var(--warning-soft)] p-4 text-xs text-[var(--text-primary)]"
        >
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-white p-10 text-center shadow-xs">
          <p className="text-sm text-[var(--text-secondary)]">{copy.historyEmpty}</p>
          <button
            type="button"
            onClick={onStartNewReport}
            className="btn-press mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--primary-hover)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{copy.tabNewReport}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-white p-4 shadow-2xs transition-colors hover:border-[var(--primary)]/40 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--pale-icon)] text-[var(--primary)]">
                  <FileText className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-[15px] font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-muted)]">
                    <span className="font-mono-tabular font-semibold text-[var(--text-secondary)]">
                      {item.reference_code}
                    </span>
                    <span>·</span>
                    <span>{item.location}</span>
                    {item.confirmed_at && (
                      <>
                        <span>·</span>
                        <span>{formatDateTime(item.confirmed_at)}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--success-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--success)]">
                  {pageCopy.statusConfirmed}
                </span>
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-blue)] px-3 py-1 text-[11px] font-semibold text-[var(--primary)]">
                  {dict.categories[item.category] || item.category}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
