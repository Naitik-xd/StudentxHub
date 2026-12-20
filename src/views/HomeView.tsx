import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
} from 'lucide-react';
import {
  DAILY_RHYTHM_PILLARS,
  DISCORD_CHANNELS,
  DISCORD_INVITE_URL,
  SERVER_ROLES,
} from '../data/hubData';
import type { ViewId } from '../data/hubData';
import { HeroScene3D } from '../components/HeroScene3D';
import { TiltCard } from '../components/TiltCard';

interface HomeViewProps {
  theme: 'dark' | 'light';
  copiedInvite: boolean;
  onCopyInvite: () => void;
  onNavigate: (view: ViewId) => void;
  onOpenChannel: (channelId: string) => void;
}

const CHANNEL_STYLE_MAP: Record<
  string,
  { emoji: string; accentBar: string; toneClass: string }
> = {
  'unstop-and-quizzes': {
    emoji: '🎯',
    accentBar: 'sxh-accent-bar-blue',
    toneClass: 'bg-blue-500/12 text-blue-700 dark:text-blue-300',
  },
  'hackathons-and-events': {
    emoji: '⚡',
    accentBar: 'sxh-accent-bar-violet',
    toneClass: 'bg-violet-500/12 text-violet-700 dark:text-violet-300',
  },
  'freebies-and-swag': {
    emoji: '🎁',
    accentBar: 'sxh-accent-bar-orange',
    toneClass: 'bg-orange-500/12 text-orange-700 dark:text-orange-300',
  },
  'help-and-doubts': {
    emoji: '💬',
    accentBar: 'sxh-accent-bar-cyan',
    toneClass: 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300',
  },
  'wins-and-certs': {
    emoji: '🏆',
    accentBar: 'sxh-accent-bar-emerald',
    toneClass: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  },
  showcase: {
    emoji: '🛠️',
    accentBar: 'sxh-accent-bar-pink',
    toneClass: 'bg-pink-500/12 text-pink-700 dark:text-pink-300',
  },
};

const RHYTHM_STYLE = [
  { emoji: '🧹', tone: 'text-blue-600 dark:text-blue-400' },
  { emoji: '📌', tone: 'text-violet-600 dark:text-violet-400' },
  { emoji: '✅', tone: 'text-emerald-600 dark:text-emerald-400' },
];

export function HomeView({
  theme,
  copiedInvite,
  onCopyInvite,
  onNavigate,
  onOpenChannel,
}: HomeViewProps) {
  const bentoChannels = DISCORD_CHANNELS.filter((ch) => ch.featuredOnHome);

  return (
    <div className="space-y-12 sm:space-y-14">
      {/* Compact Split Hero — fits headline, CTAs & full 3D emblem right above the fold */}
      <section className="sxh-grid-backdrop">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-5 pt-4 pb-6 sm:px-8 sm:pt-6 sm:pb-8 lg:grid-cols-12 lg:gap-8 lg:pt-6 lg:pb-8">
          <div className="sxh-mobile-panel sxh-accent-bar-cyan lg:col-span-6">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-blue-600 dark:text-cyan-300">
              <span>👋</span>
              <span>Indian Student Community · Class 8–12 &amp; College</span>
            </p>

            <h1 className="mt-3 text-[clamp(2.05rem,3.65vw,3.15rem)] leading-[1.06] font-bold tracking-tight text-[var(--fg)] font-display">
              Grow Together.{' '}
              <span className="sxh-gradient-text">
                Never Hunt for Opportunities Alone.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--fg-muted)] sm:text-[15.5px]">
              Your free school &amp; college students opportunity finder in India—built
              by a student tired of missing Unstop quizzes, hackathons, olympiads,
              free certificates, and swag drops. Everything lands in one zero-spam
              Discord hub. 🚀
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="sxh-cta-gradient inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-semibold"
              >
                <span>Join Free on Discord</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
              </a>

              <button
                type="button"
                onClick={() => onNavigate('channels')}
                className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-5 text-sm font-semibold text-[var(--fg)] transition-colors duration-150 hover:border-violet-500 hover:text-violet-600 dark:hover:text-violet-300"
              >
                <span>Explore Channels</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--fg-soft)]">
              <button
                type="button"
                onClick={onCopyInvite}
                className="inline-flex items-center gap-1.5 font-mono text-[var(--fg-muted)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-blue-600 dark:hover:text-cyan-300"
              >
                {copiedInvite ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Invite copied! 🎉
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>discord.gg/3NdzH5eqp5</span>
                  </>
                )}
              </button>
              <span aria-hidden="true">·</span>
              <span>💯 Free forever</span>
              <span aria-hidden="true">·</span>
              <span>🛡️ Zero spam</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroScene3D theme={theme} />
          </div>
        </div>
      </section>

      {/* Evergreen Magnetic 3D Tilt Spotlight: Daily Rhythm */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        <TiltCard
          maxTilt={4.2}
          className="sxh-accent-bar-violet border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)] sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 font-mono text-xs font-medium text-violet-600 dark:text-violet-300">
                <span>⚡</span>
                <span>Updated daily inside Discord · Zero spam · Free forever</span>
              </p>
              <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-[var(--fg)] sm:text-3xl font-display">
                One quiet feed instead of ten noisy groups.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
                Rather than chasing scattered links and expiring posts on the web,
                this site stays evergreen—live daily quizzes, hackathons, and perks
                drop straight inside read-only Discord channels.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('share')}
              className="inline-flex h-10 shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-lg border border-violet-500/35 bg-violet-500/10 px-4 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-500/20 dark:text-violet-300 lg:self-auto"
            >
              <span>See what we share</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 border-t border-[var(--border)] pt-6 md:grid-cols-3">
            {DAILY_RHYTHM_PILLARS.map((pillar, idx) => {
              const st = RHYTHM_STYLE[idx % RHYTHM_STYLE.length];
              return (
                <div key={pillar.index} className="space-y-1.5">
                  <span className={`font-mono text-xs font-semibold ${st.tone}`}>
                    {st.emoji} {pillar.index}
                  </span>
                  <h3 className="text-base font-semibold text-[var(--fg)] font-display">
                    {pillar.label}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
                    {pillar.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </TiltCard>
      </section>

      {/* Asymmetric Bento: 6 Core Channels Inside */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="sxh-mobile-panel sxh-accent-bar-blue flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-xs font-medium text-blue-600 dark:text-blue-300">
              🗂️ Inside the server
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--fg)] sm:text-3xl font-display">
              Built for focus, Q&amp;A, and shipping.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('channels')}
            className="inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-semibold text-blue-600 transition-opacity hover:opacity-80 dark:text-blue-300 sm:self-auto"
          >
            <span>Open interactive browser</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {bentoChannels.map((channel) => {
            const isWide = channel.homeSpan === 'wide';
            const style = CHANNEL_STYLE_MAP[channel.id] || {
              emoji: '✨',
              accentBar: 'sxh-accent-bar-cyan',
              toneClass: 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300',
            };
            return (
              <TiltCard
                key={channel.id}
                maxTilt={4.5}
                className={`group cursor-pointer p-5 transition-colors hover:border-[var(--border-strong)] sm:p-6 ${style.accentBar} ${
                  isWide ? 'md:col-span-2' : 'md:col-span-1'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenChannel(channel.id)}
                  className="flex h-full w-full flex-col justify-between text-left"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs font-semibold ${style.toneClass}`}
                      >
                        <span>{style.emoji}</span>
                        <span>#{channel.name}</span>
                      </span>
                      <span className="font-mono text-[11px] text-[var(--fg-soft)]">
                        {channel.type}
                      </span>
                    </div>
                    <p className="mt-3.5 max-w-lg text-sm leading-relaxed text-[var(--fg-muted)]">
                      {channel.shortNote}
                    </p>
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fg)] transition-colors group-hover:text-blue-600 dark:group-hover:text-cyan-300">
                    <span>Preview channel</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </span>
                </button>
              </TiltCard>
            );
          })}
        </div>
      </section>

      {/* Self-Assignable Roles Strip */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="sxh-mobile-panel sxh-accent-bar-emerald">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <p className="font-mono text-xs font-medium text-emerald-600 dark:text-emerald-300">
                🤖 Carl-bot onboarding · #get-roles
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--fg)] sm:text-3xl font-display">
                Tailored for your stage and interests.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenChannel('get-roles')}
              className="inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-semibold text-emerald-600 transition-opacity hover:opacity-80 dark:text-emerald-300 sm:self-auto"
            >
              <span>Try role picker preview</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-x-6 gap-y-5 border-t border-[var(--border)] pt-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVER_ROLES.map((role) => (
              <button
                key={role.id}
                type="button"
                onClick={() => onOpenChannel('get-roles')}
                className="group flex flex-col items-start border-b border-[var(--border)] pb-4 text-left transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="flex w-full items-center justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${role.toneClass}`}
                  >
                    <span>{role.emoji}</span>
                    <span>{role.label}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[var(--fg-soft)]">
                    {role.group}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {role.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
