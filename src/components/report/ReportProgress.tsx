import { Check } from 'lucide-react';
import { Fragment } from 'react';
import { useI18n } from '../../i18n';

interface ReportProgressProps {
  currentStepNumber: 1 | 2 | 3;
  isComplete?: boolean;
}

export function ReportProgress({
  currentStepNumber,
  isComplete = false,
}: ReportProgressProps) {
  const { dict } = useI18n();
  const copy = dict.reportModal;
  const pageCopy = dict.reportPage;

  const steps = [
    { id: 1, label: pageCopy.step1LabelDescribe },
    { id: 2, label: pageCopy.step2LabelReview },
    { id: 3, label: pageCopy.step3LabelSubmit },
  ];

  return (
    <nav aria-label={copy.progressAria} className="mx-auto w-full max-w-[680px]">
      <ol className="flex items-start justify-between">
        {steps.map((s, idx) => {
          const isStepComplete = isComplete || currentStepNumber > s.id;
          const isActive = !isComplete && currentStepNumber === s.id;
          const connectorFilled = isComplete || currentStepNumber > s.id;

          return (
            <Fragment key={s.id}>
              <li className="flex flex-col items-center gap-2 text-center">
                <span
                  aria-current={isActive ? 'step' : undefined}
                  className={`font-mono-tabular flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold transition-all duration-300 sm:h-10 sm:w-10 sm:text-sm ${
                    isStepComplete
                      ? 'bg-[var(--success)] text-white shadow-[0_4px_12px_rgba(49,167,121,0.22)]'
                      : isActive
                        ? 'bg-[var(--primary)] text-white shadow-[0_0_0_4px_rgba(20,125,155,0.14)]'
                        : 'border-2 border-[var(--border-strong)] bg-white text-[var(--text-muted)]'
                  }`}
                >
                  {isStepComplete ? (
                    <Check className="h-4.5 w-4.5 stroke-[2.6]" />
                  ) : (
                    s.id
                  )}
                </span>
                <span
                  className={`max-w-[110px] text-[11px] leading-tight sm:max-w-none sm:text-xs ${
                    isActive
                      ? 'font-semibold text-[var(--text-primary)]'
                      : isStepComplete
                        ? 'font-semibold text-[var(--success)]'
                        : 'font-medium text-[var(--text-muted)]'
                  }`}
                >
                  {s.label}
                </span>
              </li>

              {idx < steps.length - 1 && (
                <li
                  aria-hidden="true"
                  className="mt-[18px] h-[2px] flex-1 overflow-hidden rounded-full bg-[var(--border)] mx-2 sm:mt-[20px] sm:mx-4"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      connectorFilled ? 'w-full bg-[var(--success)]' : 'w-0 bg-[var(--primary)]'
                    }`}
                  />
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
