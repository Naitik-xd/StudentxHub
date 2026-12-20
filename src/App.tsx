import { useCallback, useEffect, useState } from 'react';
import {
  DISCORD_INVITE_URL,
  NAV_ITEMS,
  type ViewId,
} from './data/hubData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CanvasBackground } from './components/CanvasBackground';
import { HomeView } from './views/HomeView';
import { ChannelsView } from './views/ChannelsView';
import { WhatWeShareView } from './views/WhatWeShareView';
import { SafetyView } from './views/SafetyView';

function resolveViewFromLocation(): ViewId {
  const hash = window.location.hash.replace(/^#/, '').toLowerCase();
  if (hash === 'channels') return 'channels';
  if (hash === 'what-we-share' || hash === 'share' || hash === 'categories') return 'share';
  if (hash === 'safety' || hash === 'faq') return 'safety';
  const clean = window.location.pathname.replace(/\/+$/, '') || '/';
  if (clean === '/channels') return 'channels';
  if (clean === '/what-we-share' || clean === '/categories') return 'share';
  if (clean === '/safety' || clean === '/faq') return 'safety';
  return 'home';
}

const SECTION_IDS: Record<ViewId, string> = {
  home: 'home',
  channels: 'channels',
  share: 'what-we-share',
  safety: 'safety',
};

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('sxh-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      /* ignore storage access errors */
    }
    return 'dark';
  });

  const [activeView, setActiveView] = useState<ViewId>(() => resolveViewFromLocation());
  const [selectedChannelId, setSelectedChannelId] = useState('unstop-and-quizzes');
  const [copiedInvite, setCopiedInvite] = useState(false);

  /* Synchronize Tailwind v4 .dark root class, localStorage, and theme-color meta */
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('sxh-theme', theme);
    } catch {
      /* ignore */
    }
    const metaTheme = document.getElementById('theme-color-meta');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#070B10' : '#F5F8FA');
    }
  }, [theme]);

  /* Scroll spy to highlight whichever section is currently in view */
  useEffect(() => {
    const ids = Object.values(SECTION_IDS);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          const topId = visible[0].target.id;
          const matched = (Object.entries(SECTION_IDS).find(
            ([, val]) => val === topId,
          )?.[0] || 'home') as ViewId;
          setActiveView(matched);
        }
      },
      {
        rootMargin: '-28% 0px -48% 0px',
        threshold: [0.05, 0.25, 0.5],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  /* Scroll directly to a section on initial deep link / hash load */
  useEffect(() => {
    const initial = resolveViewFromLocation();
    if (initial !== 'home') {
      const target = document.getElementById(SECTION_IDS[initial]);
      if (target) {
        window.setTimeout(() => {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
        }, 60);
      }
    }
  }, []);

  /* Sync canonical URL & primary SEO tags */
  useEffect(() => {
    const homeMeta = NAV_ITEMS[0];
    document.title = homeMeta.title;
    const canonicalLink = document.getElementById('canonical-link');
    if (canonicalLink) canonicalLink.setAttribute('href', `${window.location.origin}/`);
    const ogUrl = document.getElementById('og-url-meta');
    if (ogUrl) ogUrl.setAttribute('content', `${window.location.origin}/`);
  }, []);

  const navigate = useCallback((view: ViewId) => {
    setActiveView(view);
    const sectionId = SECTION_IDS[view];
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (view === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    const nextUrl = view === 'home' ? '/' : `/#${sectionId}`;
    if (`${window.location.pathname}${window.location.hash}` !== nextUrl) {
      window.history.replaceState({ view }, '', nextUrl);
    }
  }, []);

  const handleOpenChannel = useCallback(
    (channelId: string) => {
      setSelectedChannelId(channelId);
      navigate('channels');
    },
    [navigate],
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleCopyInvite = useCallback(() => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(DISCORD_INVITE_URL).catch(() => {});
    }
    setCopiedInvite(true);
    window.setTimeout(() => setCopiedInvite(false), 2000);
  }, []);

  return (
    <div className="relative min-h-screen text-[var(--fg)]">
      <CanvasBackground />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          activeView={activeView}
          theme={theme}
          onNavigate={navigate}
          onToggleTheme={handleToggleTheme}
        />

        <main className="flex-1">
        <div id={SECTION_IDS.home} className="scroll-mt-16">
          <HomeView
            theme={theme}
            copiedInvite={copiedInvite}
            onCopyInvite={handleCopyInvite}
            onNavigate={navigate}
            onOpenChannel={handleOpenChannel}
          />
        </div>

        <div
          id={SECTION_IDS.channels}
          className="mt-20 scroll-mt-16 border-t border-[var(--border)] sm:mt-24"
        >
          <ChannelsView
            initialChannelId={selectedChannelId}
            onSelectChannel={setSelectedChannelId}
          />
        </div>

        <div
          id={SECTION_IDS.share}
          className="scroll-mt-16 border-t border-[var(--border)]"
        >
          <WhatWeShareView />
        </div>

        <div
          id={SECTION_IDS.safety}
          className="scroll-mt-16 border-t border-[var(--border)]"
        >
          <SafetyView />
        </div>
      </main>

        <Footer onNavigate={navigate} />
      </div>
    </div>
  );
}

export default App;
