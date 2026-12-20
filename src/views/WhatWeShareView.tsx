import { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import {
  DISCORD_INVITE_URL,
  SHARE_CATEGORIES,
  type ShareCategoryFilter,
} from '../data/hubData';
import { TiltCard } from '../components/TiltCard';

const FILTER_TABS: { id: ShareCategoryFilter; label: string; emoji: string }[] = [
  { id: 'all', label: 'All', emoji: '✨' },
  { id: 'quizzes', label: 'Quizzes', emoji: '🧠' },
  { id: 'hackathons', label: 'Hackathons', emoji: '💻' },
  { id: 'perks', label: 'Perks', emoji: '🎁' },
];

export function WhatWeShareView() {
  const [filter, setFilter] = useState<ShareCategoryFilter>('all');

  const visibleItems =
    filter === 'all'
      ? SHARE_CATEGORIES
      : SHARE_CATEGORIES.filter((item) => item.category === filter);

  return (
    <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="sxh-mobile-panel sxh-accent-bar-pink max-w-2xl">
          <p className="font-mono text-xs font-medium text-pink-600 dark:text-pink-300">
            🚀 Evergreen opportunity tracks · Zero spam
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--fg)] sm:text-3xl font-display">
            What gets shared inside Student X Hub.
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-[15px]">
            Every category runs continuously inside Discord—no expired listings here.
            Filter by what you want to learn or win, then jump inside to catch
            today&apos;s active drops.
          </p>
        </div>

        {/* Interactive segmented filter tabs */}
        <div
          role="tablist"
          aria-label="Filter opportunity categories"
          className="inline-flex shrink-0 items-center gap-1 self-start rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1 shadow-[var(--shadow-card)] lg:self-auto"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-150 ${
                  active
                    ? 'sxh-cta-gradient'
                    : 'text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]'
                }`}
              >
                <span>{tab.emoji}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Evergreen Category Cards Grid */}
      <div
        key={filter}
        className="sxh-message-swap mt-7 grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        {visibleItems.map((item) => (
          <TiltCard
            key={item.id}
            maxTilt={4}
            className={`flex h-full flex-col justify-between p-6 hover:border-[var(--border-strong)] ${item.accentBar}`}
          >
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[var(--fg-soft)]">
                  <span className={`font-semibold ${item.channelTone}`}>
                    {item.emoji} {item.channelRef}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.cadence}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.audience}</span>
                </div>

                <h3 className="mt-3 text-lg font-bold tracking-tight text-[var(--fg)] sm:text-xl font-display">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {item.summary}
                </p>

                <ul className="mt-4 space-y-2 border-t border-[var(--border)] pt-4">
                  {item.highlights.map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-2.5 text-sm text-[var(--fg-muted)]"
                    >
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${item.channelTone}`}
                        strokeWidth={2.3}
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                {item.disclosureNote && (
                  <p className="mt-3.5 font-mono text-xs font-medium text-orange-600 dark:text-orange-400">
                    {item.disclosureNote}
                  </p>
                )}
              </div>

              <div className="mt-6">
                <a
                  href={DISCORD_INVITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sxh-cta-gradient inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-semibold"
                >
                  <span>Join Discord for today&apos;s drops</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </TiltCard>
        ))}
      </div>

      {/* Transparency Standard Footnote */}
      <div className="sxh-mobile-panel sxh-accent-bar-orange mt-8">
        <h3 className="text-base font-semibold text-[var(--fg)] font-display">
          🔍 Always direct, always disclosed.
        </h3>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[var(--fg-muted)]">
          Every post on Student X Hub links directly to the real host platform (such as
          Unstop or official program pages). Whenever a community post includes a
          partner or referral link, it carries a clear{' '}
          <code className="font-semibold text-orange-600 dark:text-orange-400">#ad</code>{' '}
          or{' '}
          <code className="font-semibold text-orange-600 dark:text-orange-400">#collab</code>{' '}
          label right up front.
        </p>
      </div>
    </section>
  );
}
