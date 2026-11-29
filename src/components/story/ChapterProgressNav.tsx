import { useI18n } from '../../i18n';

interface ChapterProgressNavProps {
  activeChapterId: string;
  visible: boolean;
}

export function ChapterProgressNav({
  activeChapterId,
  visible,
}: ChapterProgressNavProps) {
  const { dict } = useI18n();
  const chapters = dict.story.chapters;
  const activeIdx = Math.max(
    0,
    chapters.findIndex((c) => c.id === activeChapterId),
  );
  const progressRatio = (activeIdx + 1) / chapters.length;

  const jumpToChapter = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      className={`pointer-events-none fixed right-0 bottom-3 left-0 z-40 flex justify-center px-4 transition-all duration-300 max-h-nav-hide ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      }`}
    >
      <nav
        aria-label={dict.story.chaptersNavAria}
        className="pointer-events-auto hidden items-center gap-1 rounded-2xl border border-[var(--line)] bg-white/92 p-1.5 shadow-[0_12px_36px_rgba(17,19,21,0.08)] backdrop-blur-md md:flex"
      >
        {chapters.map((ch) => {
          const isActive = ch.id === activeChapterId;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => jumpToChapter(ch.id)}
              className={`btn-press flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[var(--ink)] text-white shadow-2xs'
                  : 'text-[var(--ink2)] hover:bg-[var(--paper)] hover:text-[var(--ink)]'
              }`}
            >
              <span
                className={`font-mono-tabular text-[10px] ${
                  isActive ? 'text-[var(--mint)]' : 'text-[var(--muted)]'
                }`}
              >
                {ch.num}
              </span>
              <span>{ch.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Slim Chapter Indicator */}
      <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[var(--line)] bg-white/94 px-4 py-1.5 shadow-md backdrop-blur-md md:hidden">
        <span className="font-mono-tabular text-[11px] font-semibold text-[var(--teal-dark)]">
          {chapters[activeIdx].num}
        </span>
        <span className="text-xs font-semibold text-[var(--ink)]">
          {chapters[activeIdx].label}
        </span>
        <div className="h-1 w-14 overflow-hidden rounded-full bg-[var(--line)]">
          <div
            className="h-full bg-[var(--ink)] transition-transform duration-300"
            style={{
              transform: `scaleX(${progressRatio})`,
              transformOrigin: 'left',
            }}
          />
        </div>
      </div>
    </div>
  );
}
