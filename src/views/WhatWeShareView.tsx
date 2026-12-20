import { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import {
  DISCORD_INVITE_URL,
  SHARE_CATEGORIES,
  type ShareCategoryFilter,
} from '../data/hubData';
import { TiltCard } from '../components/TiltCard';

const FILTER_TABS: { id: ShareCategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'hackathons', label: 'Hackathons' },
  { id: 'perks', label: 'Perks' },
];

export function WhatWeShareView() {
  const [filter, setFilter] = useState<ShareCategoryFilter>('all');

  const visibleItems =
    filter === 'all'
      ? SHARE_CATEGORIES
      : SHARE_CATEGORIES.filter((item) => item.category === filter);

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="sxh-mobile-panel max-w-2xl">
          <p className="font-mono text-xs text-[var(--accent)]">
            Evergreen opportunity tracks · Zero spam
          </p>
          <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--fg)] sm:text-4xl font-display">
            What gets shared inside Student X Hub.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
            Every category below runs continuously inside Discord—no expired listings
            here. Filter by what you want to learn or win, then jump inside to see
            today&apos;s active drops.
          </p>
        </div>

        {/* Interactive segmented filter tabs */}
        <div
          role="tablist"
          aria-label="Filter opportunity categories"
          className="inline-flex shrink-0 items-center gap-1 self-start rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-1 lg:self-auto"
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
                className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
                  active
                    ? 'bg-[var(--surface)] text-[var(--fg)] shadow-sm'
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Evergreen Category Cards Grid */}
      <div
        key={filter}
        className="sxh-message-swap mt-10 grid grid-cols-1 gap-5 md:grid-cols-2"
      >
        {visibleItems.map((item) => (
          <TiltCard
            key={item.id}
            maxTilt={4}
            className="flex h-full flex-col justify-between p-7 hover:border-[var(--border-strong)]"
          >
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[var(--fg-soft)]">
                  <span className="text-[var(--accent)]">{item.channelRef}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.cadence}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.audience}</span>
                </div>

                <h2 className="mt-3.5 text-xl font-bold tracking-tight text-[var(--fg)] font-display">
                  {item.title}
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {item.summary}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-[var(--border)] pt-5">
                  {item.highlights.map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-2.5 text-sm text-[var(--fg-muted)]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                        strokeWidth={2.2}
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                {item.disclosureNote && (
                  <p className="mt-4 font-mono text-xs text-[var(--highlight)]">
                    {item.disclosureNote}
                  </p>
                )}
              </div>

              <div className="mt-7">
                <a
                  href={DISCORD_INVITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-strong)]"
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
      <div className="mt-14 rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] p-6 sm:p-8">
        <h2 className="text-base font-semibold text-[var(--fg)] font-display">
          Always direct, always disclosed.
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--fg-muted)]">
          Every post on Student X Hub links directly to the real host platform (such as
          Unstop or official program pages). Whenever a community post includes a
          partner or referral link, it carries a clear{' '}
          <code className="text-[var(--fg)]">#ad</code> or{' '}
          <code className="text-[var(--fg)]">#collab</code> label right up front.
        </p>
      </div>
    </section>
  );
}
