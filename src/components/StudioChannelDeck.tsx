import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Hash, MessageSquare, ShieldCheck } from 'lucide-react';
import {
  DISCORD_CATEGORIES,
  DISCORD_CHANNELS,
  DISCORD_INVITE_URL,
  SERVER_ROLES,
} from '../data/hubData';

interface StudioChannelDeckProps {
  channelId?: string;
  onChannelChange?: (id: string) => void;
}

export function StudioChannelDeck({
  channelId,
  onChannelChange,
}: StudioChannelDeckProps) {
  const [internalChannelId, setInternalChannelId] =
    useState('unstop-and-quizzes');
  const activeChannelId = channelId ?? internalChannelId;
  const setActiveChannelId = (id: string) => {
    setInternalChannelId(id);
    onChannelChange?.(id);
  };
  const [selectedRoles, setSelectedRoles] = useState<string[]>([
    'class-11-12',
    'quizzes',
  ]);
  const [reactedKeys, setReactedKeys] = useState<Record<string, boolean>>({});

  const activeChannel = useMemo(
    () =>
      DISCORD_CHANNELS.find((ch) => ch.id === activeChannelId) ||
      DISCORD_CHANNELS[0],
    [activeChannelId],
  );

  const toggleRole = (roleId: string) => {
    setSelectedRoles((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId],
    );
  };

  const toggleReaction = (key: string) => {
    setReactedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="studio-sheet mx-auto w-full max-w-6xl overflow-hidden rounded-[24px] lg:max-w-[1240px]">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left column: Minimal channel selector rail */}
        <aside className="border-b border-[rgba(10,13,20,0.08)] bg-[rgba(244,245,248,0.68)] p-5 lg:col-span-4 lg:border-b-0 lg:border-r lg:p-7">
          <div className="flex items-center justify-between gap-3 border-b border-[rgba(10,13,20,0.08)] pb-4">
            <div>
              <p className="text-sm font-bold tracking-[-0.02em] text-[#0A0D14] lg:text-[16.5px]">
                Student X Hub
              </p>
              <p className="mt-0.5 text-xs text-[#6A7388] lg:text-[13.5px]">
                4 categories · 10 channels
              </p>
            </div>
            <span className="font-mono-index text-[11px] text-[#464E62] lg:text-xs">
              Live layout
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-1">
            {DISCORD_CATEGORIES.map((category) => {
              const items = DISCORD_CHANNELS.filter(
                (ch) => ch.categoryId === category.id,
              );
              return (
                <div key={category.id}>
                  <p className="text-[11px] font-semibold tracking-[0.06em] text-[#6A7388] uppercase lg:text-[12px]">
                    {category.title}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {items.map((ch) => {
                      const active = ch.id === activeChannel.id;
                      return (
                        <li key={ch.id}>
                          <button
                            type="button"
                            onClick={() => setActiveChannelId(ch.id)}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13px] transition-colors lg:py-2.5 lg:text-[15px] ${
                              active
                                ? 'bg-[#0A0D14] font-semibold text-white'
                                : 'text-[#464E62] hover:bg-[rgba(10,13,20,0.05)] hover:text-[#0A0D14]'
                            }`}
                          >
                            <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                              {ch.type === 'forum' ? (
                                <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-70 lg:h-4 lg:w-4" />
                              ) : ch.type === 'roles' ? (
                                <ShieldCheck className="h-3.5 w-3.5 shrink-0 opacity-70 lg:h-4 lg:w-4" />
                              ) : (
                                <Hash className="h-3.5 w-3.5 shrink-0 opacity-70 lg:h-4 lg:w-4" />
                              )}
                              <span className="truncate">{ch.name}</span>
                            </span>
                            <span
                              className={`shrink-0 font-mono-index text-[10px] lg:text-[11.5px] ${
                                active ? 'text-white/70' : 'text-[#6A7388]'
                              }`}
                            >
                              {ch.type}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right column: Clean live channel feed + interactive Carl-bot roles */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8 lg:p-10">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[rgba(10,13,20,0.08)] pb-4 lg:pb-5">
              <div>
                <h3 className="flex items-center gap-1.5 text-xl font-bold tracking-[-0.025em] text-[#0A0D14] lg:text-[26px]">
                  <span className="text-[#1D4ED8]">#</span>
                  <span>{activeChannel.name}</span>
                </h3>
                <p className="mt-1 text-sm text-[#464E62] lg:text-[16px]">
                  {activeChannel.topic}
                </p>
              </div>
              <span className="font-mono-index text-[11px] text-[#6A7388] lg:text-xs">
                {activeChannel.type}
              </span>
            </div>

            <div className="mt-6 space-y-6 lg:mt-7 lg:space-y-7">
              {activeChannel.messages.map((msg) => (
                <article
                  key={msg.id}
                  className="border-b border-[rgba(10,13,20,0.07)] pb-5 last:border-b-0 last:pb-0 lg:pb-6"
                >
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs lg:text-[13.5px]">
                    <span className="font-semibold text-[#0A0D14]">
                      {msg.author}
                    </span>
                    <span className="text-[#6A7388]">·</span>
                    <span className="text-[#464E62]">{msg.roleTag}</span>
                    <span className="text-[#6A7388]">·</span>
                    <span className="font-mono-index text-[#6A7388]">
                      {msg.timestamp}
                    </span>
                    {msg.disclosure && (
                      <>
                        <span className="text-[#6A7388]">·</span>
                        <span className="font-mono-index font-semibold text-[#C2410C]">
                          {msg.disclosure}
                        </span>
                      </>
                    )}
                  </div>

                  {msg.headline && (
                    <h4 className="mt-2 text-base font-semibold tracking-[-0.015em] text-[#0A0D14] lg:text-[19px]">
                      {msg.headline}
                    </h4>
                  )}

                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#464E62] lg:text-[16px]">
                    {msg.body}
                  </p>

                  {msg.reactions && msg.reactions.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {msg.reactions.map((rx) => {
                        const key = `${msg.id}-${rx.label}`;
                        const active = Boolean(reactedKeys[key]);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => toggleReaction(key)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors lg:px-3.5 lg:py-1.5 lg:text-[13.5px] ${
                              active
                                ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                                : 'border-[rgba(10,13,20,0.12)] bg-white text-[#464E62] hover:border-[#0A0D14] hover:text-[#0A0D14]'
                            }`}
                          >
                            <span>{rx.label}</span>
                            <span className="font-mono-index opacity-80">
                              {rx.count + (active ? 1 : 0)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </article>
              ))}
            </div>

            {/* Interactive Carl-bot role preview inside #get-roles */}
            {activeChannel.id === 'get-roles' && (
              <div className="mt-6 border-t border-[rgba(10,13,20,0.08)] pt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#0A0D14] lg:text-sm">
                    Try picking your roles
                  </p>
                  <p className="font-mono-index text-[11px] text-[#6A7388] lg:text-xs">
                    {selectedRoles.length} selected
                  </p>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:gap-3">
                  {SERVER_ROLES.map((role) => {
                    const checked = selectedRoles.includes(role.id);
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => toggleRole(role.id)}
                        aria-pressed={checked}
                        className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors lg:p-4 ${
                          checked
                            ? 'border-[#0A0D14] bg-[#0A0D14] text-white'
                            : 'border-[rgba(10,13,20,0.1)] bg-white text-[#0A0D14] hover:border-[rgba(10,13,20,0.3)]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold lg:text-[15.5px]">{role.label}</p>
                          <p
                            className={`mt-1 text-xs leading-relaxed lg:text-[14px] ${
                              checked ? 'text-white/75' : 'text-[#464E62]'
                            }`}
                          >
                            {role.description}
                          </p>
                        </div>
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            checked
                              ? 'border-white bg-white text-[#0A0D14]'
                              : 'border-[rgba(10,13,20,0.2)]'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(10,13,20,0.08)] pt-5">
            <p className="text-xs text-[#6A7388] lg:text-[13.5px]">
              Previewing live channel layout · Real drops update daily on Discord
            </p>
            <a
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="studio-btn-primary inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-5 text-xs font-semibold lg:h-11 lg:px-6 lg:text-[14px]"
            >
              <span>Open in Discord</span>
              <ArrowUpRight className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
