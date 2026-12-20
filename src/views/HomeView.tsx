import {
  ArrowRight,
  ArrowUpRight,
  Backpack,
  BookOpen,
  Bot,
  Check,
  Code2,
  Copy,
  GraduationCap,
  Hash,
  Brain,
  Trophy,
  MessageSquareText,
  Compass,
  Wrench,
  Gift,
} from 'lucide-react';
import {
  DAILY_RHYTHM_PILLARS,
  DISCORD_CHANNELS,
  DISCORD_INVITE_URL,
  SERVER_ROLES,
  type RoleOption,
  type ViewId,
} from '../data/hubData';
import { HeroScene3D } from '../components/HeroScene3D';
import { TiltCard } from '../components/TiltCard';

interface HomeViewProps {
  theme: 'dark' | 'light';
  copiedInvite: boolean;
  onCopyInvite: () => void;
  onNavigate: (view: ViewId) => void;
  onOpenChannel: (channelId: string) => void;
}

function renderRoleIcon(iconKey: RoleOption['iconKey']) {
  const props = { className: 'h-4 w-4', strokeWidth: 1.8 };
  switch (iconKey) {
    case 'backpack':
      return <Backpack {...props} />;
    case 'book':
      return <BookOpen {...props} />;
    case 'cap':
      return <GraduationCap {...props} />;
    case 'brain':
      return <Brain {...props} />;
    case 'code':
      return <Code2 {...props} />;
    case 'bot':
      return <Bot {...props} />;
  }
}

function renderChannelGlyph(id: string) {
  const props = { className: 'h-4 w-4 text-[var(--accent)]', strokeWidth: 1.8 };
  switch (id) {
    case 'unstop-and-quizzes':
      return <Brain {...props} />;
    case 'hackathons-and-events':
      return <Code2 {...props} />;
    case 'freebies-and-swag':
      return <Gift {...props} />;
    case 'help-and-doubts':
      return <MessageSquareText {...props} />;
    case 'wins-and-certs':
      return <Trophy {...props} />;
    case 'showcase':
      return <Wrench {...props} />;
    default:
      return <Hash {...props} />;
  }
}

export function HomeView({
  theme,
  copiedInvite,
  onCopyInvite,
  onNavigate,
  onOpenChannel,
}: HomeViewProps) {
  const bentoChannels = DISCORD_CHANNELS.filter((ch) => ch.featuredOnHome);

  return (
    <div className="space-y-24 sm:space-y-28">
      {/* Split Editorial Hero + Interactive WebGL 3D Centerpiece */}
      <section className="sxh-grid-backdrop border-b border-[var(--border)]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:py-20">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs text-[var(--accent)]">
              Student-led Discord · Class 8–12 &amp; College · India
            </p>

            <h1 className="mt-4 text-[clamp(2.35rem,4.4vw,3.75rem)] leading-[1.06] font-bold tracking-tight text-[var(--fg)] font-display">
              Grow Together. Never Hunt for Opportunities Alone.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-[17px]">
              Built by a student who got tired of missing out on free quizzes,
              hackathons, and swag drops. Everything worth doing gets shared in
              one clean, zero-spam Discord hub.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-fg)] transition-colors duration-150 hover:bg-[var(--accent-strong)]"
              >
                <span>Join Free on Discord</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
              </a>

              <button
                type="button"
                onClick={() => onNavigate('channels')}
                className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--fg)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span>Explore Channels</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--fg-soft)]">
              <button
                type="button"
                onClick={onCopyInvite}
                className="inline-flex items-center gap-1.5 font-mono text-[var(--fg-muted)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)]"
              >
                {copiedInvite ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span className="text-[var(--accent)]">Invite link copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>discord.gg/3NdzH5eqp5</span>
                  </>
                )}
              </button>
              <span aria-hidden="true">·</span>
              <span>Free forever</span>
              <span aria-hidden="true">·</span>
              <span>Zero spam</span>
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
          className="border-[var(--border)] bg-[var(--surface)] p-7 shadow-[var(--shadow-card)] sm:p-10"
        >
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 font-mono text-xs text-[var(--fg-muted)]">
                <Compass className="h-3.5 w-3.5 text-[var(--highlight)]" />
                <span>Updated daily inside Discord · Zero spam · Free forever</span>
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[var(--fg)] sm:text-3xl font-display">
                One quiet feed instead of ten noisy groups.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
                Rather than chasing scattered links and expiring posts here on the web,
                this site stays timeless—all live daily quizzes, hackathons, and perks
                land directly in dedicated read-only Discord channels.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('share')}
              className="inline-flex h-10 shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-lg border border-[var(--border-strong)] bg-[var(--surface-raised)] px-4 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] lg:self-auto"
            >
              <span>See what we share</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-6 border-t border-[var(--border)] pt-7 md:grid-cols-3">
            {DAILY_RHYTHM_PILLARS.map((pillar) => (
              <div key={pillar.index} className="space-y-2">
                <span className="font-mono text-xs text-[var(--accent)]">
                  {pillar.index}
                </span>
                <h3 className="text-base font-semibold text-[var(--fg)] font-display">
                  {pillar.label}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>
        </TiltCard>
      </section>

      {/* Asymmetric Bento: 6 Core Channels Inside */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-xs text-[var(--fg-soft)]">
              Inside the server
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--fg)] sm:text-3xl font-display">
              Built for focus, Q&amp;A, and shipping.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('channels')}
            className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-[var(--accent)] transition-opacity hover:opacity-80 sm:self-auto"
          >
            <span>Open interactive browser</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {bentoChannels.map((channel) => {
            const isWide = channel.homeSpan === 'wide';
            return (
              <TiltCard
                key={channel.id}
                maxTilt={4.5}
                className={`group cursor-pointer p-6 transition-colors hover:border-[var(--border-strong)] ${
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
                      <span className="inline-flex items-center gap-2 font-mono text-sm font-medium text-[var(--fg)]">
                        {renderChannelGlyph(channel.id)}
                        <span>#{channel.name}</span>
                      </span>
                      <span className="font-mono text-[11px] text-[var(--fg-soft)]">
                        {channel.type}
                      </span>
                    </div>
                    <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--fg-muted)]">
                      {channel.shortNote}
                    </p>
                  </div>

                  <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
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
        <div className="flex flex-col justify-between gap-4 border-t border-[var(--border)] pt-14 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-xs text-[var(--fg-soft)]">
              Carl-bot onboarding · #get-roles
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--fg)] sm:text-3xl font-display">
              Tailored for your stage and interests.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenChannel('get-roles')}
            className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-[var(--accent)] transition-opacity hover:opacity-80 sm:self-auto"
          >
            <span>Try role picker preview</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVER_ROLES.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => onOpenChannel('get-roles')}
              className="group flex flex-col items-start border-b border-[var(--border)] pb-5 text-left transition-colors hover:border-[var(--accent)]"
            >
              <div className="flex w-full items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--fg)]">
                  <span className="text-[var(--accent)]">{renderRoleIcon(role.iconKey)}</span>
                  <span>{role.label}</span>
                </span>
                <span className="font-mono text-[11px] text-[var(--fg-soft)]">
                  {role.group}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
                {role.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Quiet Conversion Band */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-7 py-10 sm:px-10 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--fg)] font-display">
              Ready to stop hunting alone?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
              Join Student X Hub in seconds. Pick your roles once, keep notifications
              calm, and catch the opportunities that actually matter.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-strong)]"
            >
              <span>Join Discord Free</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={() => onNavigate('safety')}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--border)] bg-transparent px-5 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            >
              <span>Safety &amp; FAQ</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
