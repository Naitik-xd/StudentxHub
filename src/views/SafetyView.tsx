import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import {
  CREATOR_NAME,
  CREATOR_URL,
  DISCORD_INVITE_URL,
  SAFETY_FAQS,
  SAFETY_PILLARS,
} from '../data/hubData';
import { TiltCard } from '../components/TiltCard';

const PILLAR_STYLES = [
  { emoji: '🛡️', bar: 'sxh-accent-bar-emerald', tone: 'text-emerald-600 dark:text-emerald-400' },
  { emoji: '🔒', bar: 'sxh-accent-bar-blue', tone: 'text-blue-600 dark:text-blue-400' },
  { emoji: '✅', bar: 'sxh-accent-bar-orange', tone: 'text-orange-600 dark:text-orange-400' },
  { emoji: '🎯', bar: 'sxh-accent-bar-violet', tone: 'text-violet-600 dark:text-violet-400' },
];

export function SafetyView() {
  const [openIds, setOpenIds] = useState<string[]>([SAFETY_FAQS[0].id]);

  const toggleFaq = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
      <div className="sxh-mobile-panel sxh-accent-bar-emerald max-w-2xl">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-emerald-600 dark:text-emerald-300">
          <span>🛡️</span>
          <span>Trust, moderation &amp; transparency</span>
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--fg)] sm:text-3xl font-display">
          Safe for younger students. Clear for everyone.
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-[15px]">
          Student X Hub runs Discord Community Mode, active AutoMod filtering, strict
          PG/SFW guidelines, and open link disclosures so students and parents know
          exactly what to expect.
        </p>
      </div>

      {/* Four Moderation Pillars */}
      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SAFETY_PILLARS.map((pillar, idx) => {
          const st = PILLAR_STYLES[idx % PILLAR_STYLES.length];
          return (
            <TiltCard key={pillar.title} maxTilt={3.8} className={`p-6 ${st.bar}`}>
              <span className={`font-mono text-xs font-semibold ${st.tone}`}>
                {st.emoji} 0{idx + 1}
              </span>
              <h3 className="mt-2 text-lg font-semibold text-[var(--fg)] font-display">
                {pillar.title}
              </h3>
              <p className="mt-1.5 text-sm font-medium text-[var(--fg)]">
                {pillar.summary}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg-muted)]">
                {pillar.detail}
              </p>
            </TiltCard>
          );
        })}
      </div>

      {/* Accessible FAQ Accordion (mirrors FAQPage JSON-LD verbatim) */}
      <div className="sxh-mobile-panel sxh-accent-bar-violet mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-xs font-medium text-violet-600 dark:text-violet-300">
            ❓ Frequently asked questions
          </p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-[var(--fg)] font-display">
            Straight answers before you join.
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-muted)]">
            No hidden tiers, no surprise DMs, and no vague links. These are the core
            standards Student X Hub runs on.
          </p>
        </div>

        <div className="divide-y divide-[var(--border)] border-y border-[var(--border)] lg:col-span-8">
          {SAFETY_FAQS.map((faq) => {
            const isOpen = openIds.includes(faq.id);
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  onClick={() => toggleFaq(faq.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${faq.id}`}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-violet-600 dark:hover:text-violet-300"
                >
                  <span className="text-base font-semibold text-[var(--fg)] font-display">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--fg-muted)] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-violet-600 dark:text-violet-300' : ''
                    }`}
                  />
                </button>

                <div
                  id={`faq-panel-${faq.id}`}
                  className="sxh-accordion-panel"
                  data-open={isOpen}
                >
                  <div className="sxh-accordion-inner">
                    <p className="pb-4 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-[15px]">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Visible E-E-A-T Founder Card */}
      <div className="sxh-mobile-panel sxh-accent-bar-cyan mt-8 flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] sm:h-28 sm:w-28">
          <img
            src="/assets/aistudio/white_7058f994.png"
            alt="Naitik Agarwal — Founder of Student X Hub"
            width={112}
            height={112}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-[50%_40%]"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-xs font-medium text-cyan-700 dark:text-cyan-300">
            🧑‍💻 Built by a real student · Founder
          </p>
          <h3 className="mt-1.5 text-xl font-bold tracking-tight text-[var(--fg)] font-display">
            {CREATOR_NAME}
          </h3>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--fg-muted)]">
            Student developer, AI explorer, and founder behind Student X Hub—built
            so school (Class 8–12) and college students across India have a calm,
            trustworthy Indian student community to discover verified quizzes,
            hackathons, olympiads, and developer perks without spam.
          </p>
          <div className="mt-3.5 flex flex-wrap items-center gap-3">
            <a
              href={CREATOR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-4 text-xs font-semibold text-cyan-700 transition-colors hover:bg-cyan-500/20 dark:text-cyan-300"
            >
              <span>Visit na1t1k.vercel.app</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <span className="font-mono text-[11px] text-[var(--fg-soft)]">
              Independent · India
            </span>
          </div>
        </div>
      </div>

      {/* Closing CTA */}
      <div className="sxh-mobile-panel mt-6 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-bold text-[var(--fg)] font-display">
            Everything checks out? See you inside! 🎉
          </h3>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            Free for Class 8–12 (13+) and college students across India.
          </p>
        </div>
        <a
          href={DISCORD_INVITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="sxh-cta-gradient inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-5 text-xs font-semibold"
        >
          <span>Join Student X Hub</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
