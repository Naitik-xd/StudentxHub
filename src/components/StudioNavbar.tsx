import { ArrowUpRight } from 'lucide-react';
import { DISCORD_INVITE_URL } from '../data/hubData';

export type ChapterId = 'arrival' | 'signal' | 'gallery' | 'channels' | 'founder';

interface StudioNavbarProps {
  activeChapter: ChapterId;
  scrolled: boolean;
  onJump: (chapter: ChapterId) => void;
}

const LINKS: { id: ChapterId; label: string }[] = [
  { id: 'signal', label: 'Explore' },
  { id: 'gallery', label: 'Opportunities' },
  { id: 'channels', label: 'Channels' },
  { id: 'founder', label: 'Founder' },
];

export function StudioNavbar({
  activeChapter,
  scrolled,
  onJump,
}: StudioNavbarProps) {
  return (
    <header
      className="fixed inset-x-0 top-0 z-30 transition-colors duration-300"
      style={{
        backgroundColor: scrolled
          ? 'rgba(244, 245, 248, 0.86)'
          : 'transparent',
        borderBottom: scrolled
          ? '1px solid rgba(10, 13, 20, 0.08)'
          : '1px solid transparent',
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 sm:px-10 lg:h-[78px] xl:max-w-[1380px]">
        {/* Zone 1: Single clean wordmark */}
        <button
          type="button"
          onClick={() => onJump('arrival')}
          className="shrink-0 whitespace-nowrap font-display text-[17px] font-extrabold tracking-[-0.03em] text-[#0A0D14] transition-opacity hover:opacity-70 lg:text-[21px]"
        >
          Student X Hub
        </button>

        {/* Zone 2: 4 single-line editorial nav links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 md:flex lg:gap-10"
        >
          {LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onJump(item.id)}
              data-active={activeChapter === item.id}
              className={`studio-nav-link shrink-0 whitespace-nowrap text-[13.5px] font-medium transition-colors lg:text-[15.5px] xl:text-[16px] ${
                activeChapter === item.id
                  ? 'text-[#0A0D14]'
                  : 'text-[#464E62] hover:text-[#0A0D14]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single obsidian primary action */}
        <a
          href={DISCORD_INVITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="studio-btn-primary inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold lg:h-11 lg:px-6 lg:text-[15px]"
        >
          <span>Join Discord</span>
          <ArrowUpRight className="h-3.5 w-3.5 lg:h-4 lg:w-4" strokeWidth={2.2} />
        </a>
      </div>
    </header>
  );
}
