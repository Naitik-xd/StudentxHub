import { useCallback, useEffect, useState } from 'react';
import {
  DISCORD_INVITE_URL,
  NAV_ITEMS,
  type ViewId,
} from './data/hubData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './views/HomeView';
import { ChannelsView } from './views/ChannelsView';
import { WhatWeShareView } from './views/WhatWeShareView';
import { SafetyView } from './views/SafetyView';

function resolveViewFromPath(pathname: string): ViewId {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/channels') return 'channels';
  if (clean === '/what-we-share' || clean === '/categories') return 'share';
  if (clean === '/safety' || clean === '/faq') return 'safety';
  return 'home';
}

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

  const [activeView, setActiveView] = useState<ViewId>(() =>
    resolveViewFromPath(window.location.pathname),
  );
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

  /* Sync dynamic SEO metadata per active SPA view */
  useEffect(() => {
    const current = NAV_ITEMS.find((item) => item.id === activeView) || NAV_ITEMS[0];
    document.title = current.title;

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', current.description);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', current.title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', current.description);

    const canonicalUrl = `${window.location.origin}${current.path}`;
    const canonicalLink = document.getElementById('canonical-link');
    if (canonicalLink) canonicalLink.setAttribute('href', canonicalUrl);

    const ogUrl = document.getElementById('og-url-meta');
    if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);
  }, [activeView]);

  /* Handle browser back / forward */
  useEffect(() => {
    const handlePop = () => {
      setActiveView(resolveViewFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const navigate = useCallback((view: ViewId) => {
    setActiveView(view);
    const target = NAV_ITEMS.find((item) => item.id === view);
    if (target && window.location.pathname !== target.path) {
      window.history.pushState({ view }, '', target.path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)]">
      <Navbar
        activeView={activeView}
        theme={theme}
        onNavigate={navigate}
        onToggleTheme={handleToggleTheme}
      />

      <main key={activeView} className="sxh-view-enter flex-1">
        {activeView === 'home' && (
          <HomeView
            theme={theme}
            copiedInvite={copiedInvite}
            onCopyInvite={handleCopyInvite}
            onNavigate={navigate}
            onOpenChannel={handleOpenChannel}
          />
        )}
        {activeView === 'channels' && (
          <ChannelsView
            initialChannelId={selectedChannelId}
            onSelectChannel={setSelectedChannelId}
          />
        )}
        {activeView === 'share' && <WhatWeShareView />}
        {activeView === 'safety' && <SafetyView />}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}

export default App;
