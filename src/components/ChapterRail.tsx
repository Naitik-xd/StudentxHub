import { useState, type RefObject } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ChapterId } from './StudioNavbar';

interface ChapterRailProps {
  activeChapter: ChapterId;
  progressBarRef: RefObject<HTMLDivElement | null>;
  onJump: (chapter: ChapterId) => void;
}

const CHAPTERS: { id: ChapterId; num: string; label: string }[] = [
  { id: 'arrival', num: '01', label: 'Start' },
  { id: 'signal', num: '02', label: 'Signal' },
  { id: 'gallery', num: '03', label: 'Drops' },
  { id: 'channels', num: '04', label: 'Deck' },
  { id: 'founder', num: '05', label: 'Trust' },
];

export function ChapterRail({
  activeChapter,
  progressBarRef,
  onJump,
}: ChapterRailProps) {
  const [collapsed, setCollapsed] = useState(true);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex flex-col items-center px-3 sm:bottom-4 sm:px-4"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="pointer-events-auto flex flex-col items-center">
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Show chapter rail' : 'Hide chapter rail'}
          className="inline-flex items-center gap-1 rounded-full border border-[rgba(10,13,20,0.12)] bg-[#FFFFFF] px-3 py-1 text-[11px] font-medium text-[#464E62] shadow-[0_6px_18px_-8px_rgba(10,13,20,0.18)] transition-colors hover:text-[#0A0D14] lg:px-3.5 lg:py-1 lg:text-xs"
        >
          <span>{collapsed ? 'Chapters' : 'Hide'}</span>
          {collapsed ? (
            <ChevronUp className="h-3 w-3 lg:h-3.5 lg:w-3.5" />
          ) : (
            <ChevronDown className="h-3 w-3 lg:h-3.5 lg:w-3.5" />
          )}
        </button>

        {!collapsed && (
          <nav
            aria-label="Scene chapters"
            className="mt-1.5 flex flex-col items-stretch overflow-hidden rounded-full border border-[rgba(10,13,20,0.12)] bg-[#FFFFFF] shadow-[0_10px_28px_-12px_rgba(10,13,20,0.18)]"
          >
            <div className="flex items-center gap-1 px-2 py-1.5 sm:gap-2 sm:px-3 lg:gap-2.5 lg:px-4 lg:py-2">
              {CHAPTERS.map((ch) => {
                const isActive = ch.id === activeChapter;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onJump(ch.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium transition-colors sm:px-3 lg:px-4 lg:py-1.5 lg:text-[14px] ${
                      isActive
                        ? 'bg-[#0A0D14] text-white'
                        : 'text-[#464E62] hover:bg-[rgba(10,13,20,0.05)] hover:text-[#0A0D14]'
                    }`}
                  >
                    <span className="font-mono-index text-[10px] opacity-75 lg:text-[11.5px]">
                      {ch.num}
                    </span>
                    <span className="hidden sm:inline">{ch.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        <div
          aria-hidden="true"
          className={`mt-1.5 h-[2px] overflow-hidden rounded-full bg-[rgba(10,13,20,0.08)] transition-all duration-200 ${
            collapsed ? 'w-16' : 'w-44'
          }`}
        >
          <div
            ref={progressBarRef}
            className="h-full origin-left bg-[#1D4ED8] will-change-transform"
            style={{ transform: 'scaleX(0.02)' }}
          />
        </div>
      </div>
    </div>
  );
}
