import { useState } from 'react';
import {
  ArrowUpRight,
  Backpack,
  BookOpen,
  Bot,
  Brain,
  Check,
  ChevronDown,
  Code2,
  GraduationCap,
  Hash,
  Lock,
  MessageSquare,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  DISCORD_CATEGORIES,
  DISCORD_CHANNELS,
  DISCORD_INVITE_URL,
  SERVER_ROLES,
  type DiscordChannel,
  type RoleOption,
} from '../data/hubData';
import { BrandMark } from '../components/BrandMark';

interface ChannelsViewProps {
  initialChannelId: string;
  onSelectChannel: (channelId: string) => void;
}

function channelIcon(type: DiscordChannel['type'], active: boolean) {
  const cls = `h-3.5 w-3.5 shrink-0 ${active ? 'text-[var(--accent)]' : 'text-[var(--fg-soft)]'}`;
  if (type === 'forum') return <MessageSquare className={cls} />;
  if (type === 'roles') return <SlidersHorizontal className={cls} />;
  return <Hash className={cls} />;
}

function roleIcon(iconKey: RoleOption['iconKey']) {
  const cls = 'h-4 w-4 shrink-0';
  switch (iconKey) {
    case 'backpack':
      return <Backpack className={cls} />;
    case 'book':
      return <BookOpen className={cls} />;
    case 'cap':
      return <GraduationCap className={cls} />;
    case 'brain':
      return <Brain className={cls} />;
    case 'code':
      return <Code2 className={cls} />;
    case 'bot':
      return <Bot className={cls} />;
  }
}

export function ChannelsView({
  initialChannelId,
  onSelectChannel,
}: ChannelsViewProps) {
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [pickedRoles, setPickedRoles] = useState<string[]>([
    'college',
    'quizzes',
    'ai-dev',
  ]);
  const [reactedIds, setReactedIds] = useState<Record<string, boolean>>({});

  const activeChannel =
    DISCORD_CHANNELS.find((c) => c.id === initialChannelId) ||
    DISCORD_CHANNELS[3];

  const activeCategory = DISCORD_CATEGORIES.find(
    (cat) => cat.id === activeChannel.categoryId,
  );

  const toggleRole = (roleId: string) => {
    setPickedRoles((prev) =>
      prev.includes(roleId)
        ? prev.filter((r) => r !== roleId)
        : [...prev, roleId],
    );
  };

  const toggleReaction = (key: string) => {
    setReactedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const pickChannel = (id: string) => {
    onSelectChannel(id);
    setMobileListOpen(false);
  };

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="sxh-mobile-panel max-w-2xl">
          <p className="font-mono text-xs text-[var(--accent)]">
            Interactive Discord preview · 4 categories · 10 channels
          </p>
          <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--fg)] sm:text-4xl font-display">
            Walk through the server before you join.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
            Click any channel below to inspect how Student X Hub separates daily
            opportunities from community chat. Sample posts are evergreen examples
            of the exact format used on Discord.
          </p>
        </div>

        <a
          href={DISCORD_INVITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-lg bg-[var(--accent)] px-5 text-xs font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-strong)] md:self-auto"
        >
          <span>Join Live Server</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Interactive Discord Workspace Frame */}
      <div className="mt-10 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]">
        {/* Top Mock Window Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-5 w-5" />
            <span className="text-sm font-semibold text-[var(--fg)] font-display">
              Student X Hub
            </span>
            <span className="hidden text-xs text-[var(--fg-soft)] sm:inline">
              · Community Mode · AutoMod active
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMobileListOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--fg)] lg:hidden"
            aria-expanded={mobileListOpen}
          >
            <Hash className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span className="max-w-[120px] truncate">{activeChannel.name}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                mobileListOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        <div className="grid min-h-[540px] grid-cols-1 lg:grid-cols-12">
          {/* Channel Sidebar (all 4 categories & 10 channels) */}
          <aside
            className={`border-b border-[var(--border)] bg-[var(--bg-subtle)] p-4 lg:col-span-4 lg:block lg:border-r lg:border-b-0 xl:col-span-3 ${
              mobileListOpen ? 'block' : 'hidden'
            }`}
          >
            <div className="space-y-5">
              {DISCORD_CATEGORIES.map((category) => {
                const items = DISCORD_CHANNELS.filter(
                  (c) => c.categoryId === category.id,
                );
                return (
                  <div key={category.id}>
                    <div className="flex items-baseline justify-between px-2">
                      <h2 className="text-[11px] font-semibold tracking-wide text-[var(--fg)]">
                        {category.title}
                      </h2>
                      <span className="text-[10px] text-[var(--fg-soft)]">
                        {items.length}
                      </span>
                    </div>
                    <div className="mt-1.5 space-y-0.5">
                      {items.map((channel) => {
                        const isActive = channel.id === activeChannel.id;
                        return (
                          <button
                            key={channel.id}
                            type="button"
                            onClick={() => pickChannel(channel.id)}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors duration-150 ${
                              isActive
                                ? 'bg-[var(--accent-tint)] text-[var(--fg)]'
                                : 'text-[var(--fg-muted)] hover:bg-[var(--surface)] hover:text-[var(--fg)]'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2 font-mono text-xs">
                              {channelIcon(channel.type, isActive)}
                              <span className="truncate">{channel.name}</span>
                            </span>
                            {channel.type === 'read-only' && (
                              <Lock
                                className="h-3 w-3 shrink-0 text-[var(--fg-soft)]"
                                aria-label="Read-only channel"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Main Message Area */}
          <div className="flex flex-col lg:col-span-8 xl:col-span-9">
            {/* Active Channel Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[var(--fg)]">
                    {channelIcon(activeChannel.type, true)}
                    <span>#{activeChannel.name}</span>
                  </span>
                  <span aria-hidden="true" className="text-[var(--fg-soft)]">
                    ·
                  </span>
                  <span className="text-xs text-[var(--fg-soft)]">
                    {activeCategory?.title}
                  </span>
                  <span aria-hidden="true" className="text-[var(--fg-soft)]">
                    ·
                  </span>
                  <span className="font-mono text-[11px] text-[var(--fg-muted)]">
                    {activeChannel.type}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--fg-muted)]">
                  {activeChannel.topic}
                </p>
              </div>
            </div>

            {/* Evergreen Messages Feed */}
            <div
              key={activeChannel.id}
              className="sxh-message-swap flex flex-1 flex-col gap-5 p-5 sm:p-6"
            >
              {activeChannel.messages.map((msg) => (
                <article
                  key={msg.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-5"
                >
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="text-sm font-semibold text-[var(--fg)]">
                      {msg.author}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--accent)]">
                      {msg.roleTag}
                    </span>
                    <span aria-hidden="true" className="text-xs text-[var(--fg-soft)]">
                      ·
                    </span>
                    <span className="font-mono text-[11px] text-[var(--fg-soft)]">
                      {msg.timestamp}
                    </span>
                    {msg.disclosure && (
                      <>
                        <span aria-hidden="true" className="text-xs text-[var(--fg-soft)]">
                          ·
                        </span>
                        <span className="font-mono text-[11px] font-medium text-[var(--highlight)]">
                          {msg.disclosure} disclosure
                        </span>
                      </>
                    )}
                  </div>

                  {msg.headline && (
                    <h3 className="mt-2.5 text-base font-semibold text-[var(--fg)] font-display">
                      {msg.headline}
                    </h3>
                  )}

                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg-muted)]">
                    {msg.body}
                  </p>

                  {msg.links && msg.links.length > 0 && (
                    <p className="mt-3 font-mono text-xs text-[var(--accent)]">
                      {msg.links[0]}
                    </p>
                  )}

                  {msg.reactions && msg.reactions.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {msg.reactions.map((rx) => {
                        const rKey = `${msg.id}-${rx.label}`;
                        const active = !!reactedIds[rKey];
                        return (
                          <button
                            key={rx.label}
                            type="button"
                            onClick={() => toggleReaction(rKey)}
                            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                              active
                                ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]'
                                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]'
                            }`}
                          >
                            <span>{rx.label}</span>
                            <span>{rx.count + (active ? 1 : 0)}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </article>
              ))}

              {/* Interactive Carl-bot Role Picker Preview inside #get-roles */}
              {activeChannel.id === 'get-roles' && (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[var(--fg)] font-display">
                      Interactive Carl-bot role preview
                    </h3>
                    <span className="font-mono text-xs text-[var(--fg-muted)]">
                      {pickedRoles.length} of {SERVER_ROLES.length} selected
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                    {SERVER_ROLES.map((role) => {
                      const selected = pickedRoles.includes(role.id);
                      return (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => toggleRole(role.id)}
                          aria-pressed={selected}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                            selected
                              ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--fg)]'
                              : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className={
                                selected
                                  ? 'text-[var(--accent)]'
                                  : 'text-[var(--fg-soft)]'
                              }
                            >
                              {roleIcon(role.iconKey)}
                            </span>
                            <span className="truncate">{role.label}</span>
                          </span>
                          {selected && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-4 text-xs text-[var(--fg-muted)]">
                    Active alert preview:{' '}
                    {pickedRoles.length > 0 ? (
                      <span className="font-mono text-[var(--fg)]">
                        {pickedRoles
                          .map((id) => SERVER_ROLES.find((r) => r.id === id)?.label)
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    ) : (
                      <span>Select at least one role to tailor your feed.</span>
                    )}
                  </p>
                </div>
              )}
            </div>

            {/* Quiet Read-Only Footer Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--bg-subtle)] px-5 py-3.5 text-xs text-[var(--fg-soft)] sm:px-6">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>
                  {activeChannel.type === 'read-only'
                    ? 'Read-only preview — zero chat noise inside opportunity feeds.'
                    : 'Evergreen preview — open Discord to join live discussions.'}
                </span>
              </span>
              <a
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Enter Discord →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
