import { ArrowUpRight, Heart } from 'lucide-react';
import {
  CREATOR_NAME,
  CREATOR_URL,
  DISCORD_INVITE_URL,
  NAV_ITEMS,
  type ViewId,
} from '../data/hubData';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigate: (view: ViewId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-24 border-t border-[var(--border)] bg-[var(--nav-bg)]">
      <div className="sxh-text-guard mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <div className="max-w-sm">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 text-left text-base font-bold tracking-tight text-[var(--fg)] font-display"
            >
              <BrandMark className="h-6 w-6" />
              <span>Student X Hub</span>
            </button>
            <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
              A student-led, zero-spam Discord community for Class 8–12 (13+) and
              college students across India. Partner or referral links are always
              labeled clearly with <code className="text-[var(--fg)]">#ad</code> or{' '}
              <code className="text-[var(--fg)]">#collab</code>.
            </p>
          </div>

          <div className="flex flex-wrap gap-10 sm:gap-16">
            <div>
              <p className="text-xs font-semibold text-[var(--fg)]">Explore</p>
              <ul className="mt-3 space-y-2">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.id)}
                      className="text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold text-[var(--fg)]">Community</p>
              <ul className="mt-3 space-y-2">
                <li>
                  <a
                    href={DISCORD_INVITE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--accent)]"
                  >
                    <span>Discord Invite</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
                <li>
                  <a
                    href={CREATOR_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--accent)]"
                  >
                    <span>Creator Portfolio</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--fg-soft)] sm:flex-row sm:items-center">
          <p className="inline-flex flex-wrap items-center gap-1.5">
            <span>Made with</span>
            <Heart
              className="inline h-3.5 w-3.5 text-[var(--accent)]"
              fill="currentColor"
              aria-label="love"
            />
            <span>by {CREATOR_NAME}</span>
            <span aria-hidden="true">·</span>
            <a
              href={CREATOR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[var(--fg-muted)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)]"
            >
              na1t1k.vercel.app
            </a>
          </p>
          <p className="font-mono">Free forever · 13+ per Discord ToS</p>
        </div>
      </div>
    </footer>
  );
}
