import { useState } from 'react';
import { ArrowUpRight, ChevronDown, ShieldCheck } from 'lucide-react';
import {
  DISCORD_INVITE_URL,
  SAFETY_FAQS,
  SAFETY_PILLARS,
} from '../data/hubData';
import { TiltCard } from '../components/TiltCard';

export function SafetyView() {
  const [openIds, setOpenIds] = useState<string[]>([SAFETY_FAQS[0].id]);

  const toggleFaq = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="sxh-mobile-panel max-w-2xl">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)]">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Trust, moderation &amp; transparency</span>
        </p>
        <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--fg)] sm:text-4xl font-display">
          Safe for younger students. Clear for everyone.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
          Student X Hub is configured with Discord Community Mode, active AutoMod
          filtering, strict PG/SFW guidelines, and open link disclosures so students
          and parents know exactly what to expect.
        </p>
      </div>

      {/* Four Moderation Pillars */}
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SAFETY_PILLARS.map((pillar, idx) => (
          <TiltCard key={pillar.title} maxTilt={3.8} className="p-6">
            <span className="font-mono text-xs text-[var(--accent)]">
              0{idx + 1}
            </span>
            <h2 className="mt-2 text-lg font-semibold text-[var(--fg)] font-display">
              {pillar.title}
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[var(--fg)]">
              {pillar.summary}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
              {pillar.detail}
            </p>
          </TiltCard>
        ))}
      </div>

      {/* Accessible FAQ Accordion (mirrors FAQPage JSON-LD verbatim) */}
      <div className="sxh-mobile-panel mt-16 grid grid-cols-1 gap-10 md:border-t md:border-[var(--border)] md:pt-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-xs text-[var(--fg-soft)]">
            Frequently asked questions
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--fg)] font-display">
            Straight answers before you join.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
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
                  className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[var(--accent)]"
                >
                  <span className="text-base font-semibold text-[var(--fg)] font-display">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--fg-muted)] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[var(--accent)]' : ''
                    }`}
                  />
                </button>

                <div
                  id={`faq-panel-${faq.id}`}
                  className="sxh-accordion-panel"
                  data-open={isOpen}
                >
                  <div className="sxh-accordion-inner">
                    <p className="pb-5 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-[15px]">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Closing CTA */}
      <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-7 py-8 sm:flex-row sm:items-center sm:px-9">
        <div>
          <h2 className="text-lg font-bold text-[var(--fg)] font-display">
            Everything checks out? See you inside.
          </h2>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            Free for Class 8–12 (13+) and college students across India.
          </p>
        </div>
        <a
          href={DISCORD_INVITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent)] px-5 text-xs font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-strong)]"
        >
          <span>Join Student X Hub</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
