import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Heart,
} from 'lucide-react';
import {
  CREATOR_NAME,
  CREATOR_URL,
  DISCORD_INVITE_URL,
  SAFETY_FAQS,
} from './data/hubData';
import { StudioWorld3D } from './components/StudioWorld3D';
import { StudioNavbar, type ChapterId } from './components/StudioNavbar';
import { ChapterRail } from './components/ChapterRail';
import { RevealBlock } from './components/RevealBlock';
import { StudioChannelDeck } from './components/StudioChannelDeck';
import {
  StudioPreloader,
  type LoadMilestones,
} from './components/StudioPreloader';
import { KineticMarquee } from './components/KineticMarquee';

const GALLERY_BEATS = [
  {
    num: '01',
    side: 'right' as const,
    channelId: 'unstop-and-quizzes',
    kicker: 'Unstop & Olympiads',
    title: 'Daily quizzes,',
    italic: 'curated clean.',
    copy: 'Free online quizzes, olympiads, and certificate challenges posted with direct official links and zero noise.',
    meta: '#unstop-and-quizzes · Updated daily',
  },
  {
    num: '02',
    side: 'left' as const,
    channelId: 'hackathons-and-events',
    kicker: 'Competitions & Teams',
    title: 'Hackathons worth',
    italic: 'building for.',
    copy: 'Student-friendly online and hybrid hackathons filtered for beginner tracks, real prizes, and instant team-ups.',
    meta: '#hackathons-and-events · Verified hosts',
  },
  {
    num: '03',
    side: 'right' as const,
    channelId: 'freebies-and-swag',
    kicker: 'Education & Credits',
    title: 'Verified perks',
    italic: 'and swag drops.',
    copy: 'Zero-cost developer packs, learning tracks, and legitimate student giveaways with zero sketchy redirects.',
    meta: '#freebies-and-swag · Free entry only',
  },
  {
    num: '04',
    side: 'left' as const,
    channelId: 'showcase',
    kicker: 'Peer Review & Q&A',
    title: 'A quiet corner',
    italic: 'for builders.',
    copy: 'Share weekend prototypes, ask AI and coding doubts in forum threads, and celebrate every certificate win.',
    meta: '#showcase · #help-and-doubts',
  },
];

const CHAPTER_ORDER: ChapterId[] = [
  'arrival',
  'signal',
  'gallery',
  'channels',
  'founder',
];

export function App() {
  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [activeChapter, setActiveChapter] = useState<ChapterId>('arrival');
  const [scrolled, setScrolled] = useState(false);
  const [openFaqIds, setOpenFaqIds] = useState<string[]>([SAFETY_FAQS[0].id]);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [deckChannelId, setDeckChannelId] = useState('unstop-and-quizzes');
  const [milestones, setMilestones] = useState<LoadMilestones>({
    fonts: false,
    images: false,
    env: false,
    compiled: false,
    frame: false,
  });

  const handleRevealStart = useCallback(() => {
    // hook kept for clean preloader transition symmetry
  }, []);

  const handleReadyStage = useCallback(
    (stage: 'env' | 'compiled' | 'frame' | 'fallback') => {
      setMilestones((prev) => {
        if (stage === 'fallback') {
          return { ...prev, env: true, compiled: true, frame: true };
        }
        if (prev[stage]) return prev;
        return { ...prev, [stage]: true };
      });
    },
    [],
  );

  // Load webfonts quickly without blocking entry
  useEffect(() => {
    let active = true;
    const loadFonts = async () => {
      try {
        if (document.fonts?.ready) {
          await document.fonts.ready;
        }
      } catch {
        /* ignore */
      }
      if (active) {
        setMilestones((prev) => ({ ...prev, fonts: true, images: true }));
      }
    };
    loadFonts();
    return () => {
      active = false;
    };
  }, []);

  // Sync canonical metadata cleanly on load
  useEffect(() => {
    const canonicalLink = document.getElementById('canonical-link');
    if (canonicalLink) {
      canonicalLink.setAttribute('href', `${window.location.origin}/`);
    }
    const ogUrl = document.getElementById('og-url-meta');
    if (ogUrl) {
      ogUrl.setAttribute('content', `${window.location.origin}/`);
    }
  }, []);

  // Native compositor scroll listener feeding progress + velocity refs to 3D ring tunnel (zero lag!)
  useEffect(() => {
    let chapterOffsets: { id: ChapterId; top: number }[] = [];
    let maxScroll = 1;
    let lastScrolled = false;
    let lastChapter: ChapterId = 'arrival';
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let decayTimer = 0;
    let ticking = false;

    const measureLayout = () => {
      maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      chapterOffsets = CHAPTER_ORDER.map((id) => {
        const el = document.getElementById(id);
        return { id, top: el ? el.offsetTop : 0 };
      });
    };

    const update = () => {
      ticking = false;
      const now = performance.now();
      const y = window.scrollY;
      const progress = Math.min(Math.max(y / maxScroll, 0), 1);
      const dt = Math.max((now - lastTime) / 1000, 0.008);
      const rawVel = (y - lastScrollY) / dt / 170;
      const clampedVel = Math.max(Math.min(rawVel, 38), -38);

      scrollProgressRef.current = progress;
      scrollVelocityRef.current = clampedVel;
      lastScrollY = y;
      lastTime = now;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.02, progress)})`;
      }

      const nextScrolled = y > 24;
      if (nextScrolled !== lastScrolled) {
        lastScrolled = nextScrolled;
        setScrolled(nextScrolled);
      }

      const probeY = y + window.innerHeight * 0.42;
      let current: ChapterId = 'arrival';
      for (const ch of chapterOffsets) {
        if (ch.top <= probeY) current = ch.id;
      }
      if (current !== lastChapter) {
        lastChapter = current;
        setActiveChapter(current);
      }

      window.clearTimeout(decayTimer);
      decayTimer = window.setTimeout(() => {
        scrollVelocityRef.current = 0;
      }, 95);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    const onResize = () => {
      measureLayout();
      update();
    };

    measureLayout();
    update();
    const remeasure = window.setTimeout(measureLayout, 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.clearTimeout(decayTimer);
      window.clearTimeout(remeasure);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const handleJump = useCallback((chapter: ChapterId) => {
    const el = document.getElementById(chapter);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (chapter === 'arrival') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    const nextUrl = chapter === 'arrival' ? '/' : `/#${chapter}`;
    if (`${window.location.pathname}${window.location.hash}` !== nextUrl) {
      window.history.replaceState({ chapter }, '', nextUrl);
    }
  }, []);

  const handleInspectChannel = useCallback(
    (channelId: string) => {
      setDeckChannelId(channelId);
      handleJump('channels');
    },
    [handleJump],
  );

  const handleCopyInvite = useCallback(() => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(DISCORD_INVITE_URL).catch(() => {});
    }
    setCopiedInvite(true);
    window.setTimeout(() => setCopiedInvite(false), 2000);
  }, []);

  const toggleFaq = useCallback((id: string) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  return (
    <div className="relative min-h-screen text-[#0A0D14]">
      {/* Fast, zero-lag fade preloader */}
      <StudioPreloader
        milestones={milestones}
        onRevealStart={handleRevealStart}
      />

      {/* Silky-smooth 3D fly-through portal ring tunnel */}
      <StudioWorld3D
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
        onReadyStage={handleReadyStage}
      />

      <StudioNavbar
        activeChapter={activeChapter}
        scrolled={scrolled}
        onJump={handleJump}
      />

      <ChapterRail
        activeChapter={activeChapter}
        progressBarRef={progressBarRef}
        onJump={handleJump}
      />

      <main className="relative z-10">
        {/* CHAPTER 01: HERO ARRIVAL */}
        <section
          id="arrival"
          className="relative flex min-h-[100svh] flex-col items-center justify-between px-6 pt-20 pb-16 text-center sm:px-10 lg:pt-24 lg:pb-16"
        >
          <span aria-hidden="true" className="h-1" />

          <div className="studio-veil-center mx-auto my-auto flex max-w-4xl flex-col items-center py-4 lg:max-w-5xl lg:py-5">
            <p className="mb-4 rounded-full border border-[rgba(10,13,20,0.08)] bg-[rgba(244,245,248,0.92)] px-4 py-1.5 text-[11.5px] font-medium tracking-[0.015em] text-[#334155] sm:text-[13px] lg:mb-5 lg:text-sm">
              Indian student community
              <span className="mx-2 text-[#6A7388]" aria-hidden="true">
                ·
              </span>
              Class 8–12 &amp; College
              <span className="mx-2 text-[#6A7388]" aria-hidden="true">
                ·
              </span>
              Free forever
            </p>

            <h1 className="font-display text-[clamp(2.45rem,6.6vw,5.25rem)] leading-[0.96] font-extrabold tracking-[-0.045em] text-[#05070B]">
              Grow{' '}
              <span className="font-modern-accent">together.</span>
              <span className="mt-1 block">Never hunt alone.</span>
            </h1>

            <p className="mt-4 max-w-lg text-[15px] leading-relaxed font-medium text-[#1F2737] sm:text-[17px] lg:mt-5 lg:max-w-xl lg:text-[18.5px]">
              Your free school &amp; college students opportunity finder in India —
              daily Unstop quizzes, hackathons, olympiads, and verified perks with
              zero spam.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5 lg:mt-7 lg:gap-4">
              <a
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn-primary inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-6 text-sm font-semibold lg:h-12 lg:px-7 lg:text-[15px]"
              >
                <span>Join Free on Discord</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
              </a>

              <button
                type="button"
                onClick={() => handleJump('signal')}
                className="studio-btn-ghost inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-5 text-sm font-semibold lg:h-12 lg:px-6 lg:text-[15px]"
              >
                <span>Scroll to explore</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="hidden flex-col items-center gap-2 sm:flex">
            <div className="relative h-6 w-[1.5px] overflow-hidden bg-[rgba(10,13,20,0.14)]">
              <div className="studio-cue-runner absolute inset-x-0 top-0 h-4 bg-[#0A0D14]" />
            </div>
          </div>
        </section>

        {/* CHAPTER 02: PORTAL FLY-THROUGH */}
        <section
          id="signal"
          className="flex min-h-[115svh] items-center justify-center px-6 py-24 text-center sm:px-10"
        >
          <RevealBlock className="studio-veil-center mx-auto max-w-4xl lg:max-w-5xl">
            <p className="font-mono-index text-xs font-medium text-[#1D4ED8] lg:text-[14px]">
              02 / The signal
            </p>
            <h2 className="font-display mt-4 text-[clamp(2.3rem,6.2vw,5.6rem)] leading-[1.0] font-extrabold tracking-[-0.042em] text-[#05070B]">
              One quiet feed.
              <span className="font-modern-accent mt-1 block">
                Not ten noisy groups.
              </span>
            </h2>
            <p className="mx-auto mt-6 max-w-md text-[15.5px] leading-relaxed font-medium text-[#1F2737] sm:text-base lg:mt-8 lg:max-w-xl lg:text-[20px]">
              Active opportunities land inside read-only lanes so nothing worth
              winning gets buried under chat.
            </p>
            <p className="mt-7 text-xs font-semibold text-[#334155] lg:mt-8 lg:text-[15px]">
              Official links only
              <span className="mx-2 text-[#64748B]" aria-hidden="true">
                ·
              </span>
              AutoMod protected
              <span className="mx-2 text-[#64748B]" aria-hidden="true">
                ·
              </span>
              Transparent #ad / #collab tags
            </p>
          </RevealBlock>
        </section>

        {/* Pure CSS GPU marquee (never bleeds behind solid navbar) */}
        <KineticMarquee />

        {/* CHAPTER 03: FLOATING SCROLL BEATS FRAMED INSIDE THE RING TUNNEL */}
        <section id="gallery" className="px-6 py-10 sm:px-10">
          {GALLERY_BEATS.map((beat) => (
            <div
              key={beat.num}
              className={`mx-auto flex min-h-[78svh] max-w-6xl items-center py-14 xl:max-w-7xl ${
                beat.side === 'right'
                  ? 'justify-center md:justify-end'
                  : 'justify-center md:justify-start'
              }`}
            >
              <RevealBlock
                className={`studio-veil-side w-full max-w-md text-center lg:max-w-xl ${
                  beat.side === 'right' ? 'md:text-right' : 'md:text-left'
                }`}
              >
                <p className="font-mono-index text-xs font-medium text-[#1D4ED8] lg:text-[14px]">
                  {beat.num} / {beat.kicker}
                </p>
                <h2 className="font-display mt-3 text-[clamp(2.05rem,4.5vw,4.1rem)] leading-[1.02] font-extrabold tracking-[-0.04em] text-[#05070B]">
                  {beat.title}{' '}
                  <span className="font-modern-accent block">
                    {beat.italic}
                  </span>
                </h2>
                <p className="mt-4 text-[15.5px] leading-relaxed font-medium text-[#1F2737] lg:mt-5 lg:text-[19px]">
                  {beat.copy}
                </p>
                <div
                  className={`mt-5 flex flex-wrap items-center justify-center gap-3 lg:mt-6 ${
                    beat.side === 'right' ? 'md:justify-end' : 'md:justify-start'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleInspectChannel(beat.channelId)}
                    className="font-mono-index text-[12px] font-semibold text-[#1D4ED8] underline decoration-[rgba(29,78,216,0.3)] underline-offset-4 transition-colors hover:text-[#05070B] hover:decoration-[#05070B] lg:text-[14px]"
                  >
                    Preview room
                  </button>
                  <span className="text-[#94A3B8]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono-index text-[11.5px] font-medium text-[#475569] lg:text-[14px]">
                    {beat.meta}
                  </span>
                </div>
              </RevealBlock>
            </div>
          ))}
        </section>

        {/* CHAPTER 04: INTERACTIVE STUDIO DECK */}
        <section
          id="channels"
          className="flex min-h-[100svh] flex-col justify-center px-6 py-24 sm:px-10"
        >
          <RevealBlock className="studio-veil-center mx-auto mb-10 max-w-2xl text-center lg:mb-12 lg:max-w-3xl">
            <p className="font-mono-index text-xs font-medium text-[#1D4ED8] lg:text-[14px]">
              04 / Inside the server
            </p>
            <h2 className="font-display mt-3 text-[clamp(2rem,4.6vw,4.1rem)] leading-[1.04] font-extrabold tracking-[-0.04em] text-[#05070B]">
              Walk the rooms{' '}
              <span className="font-modern-accent">before you join.</span>
            </h2>
          </RevealBlock>

          <RevealBlock delayMs={60}>
            <StudioChannelDeck
              channelId={deckChannelId}
              onChannelChange={setDeckChannelId}
            />
          </RevealBlock>
        </section>

        {/* CHAPTER 05: TRUST, FAQ, FOUNDER & GRAND FINALE */}
        <section id="founder" className="px-6 pt-24 pb-32 sm:px-10">
          <div className="mx-auto max-w-5xl space-y-24 lg:max-w-6xl xl:max-w-[1220px]">
            {/* Minimal hairline FAQ (verbatim sync with FAQPage JSON-LD) */}
            <RevealBlock>
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="studio-veil-side lg:col-span-4">
                  <p className="font-mono-index text-xs font-medium text-[#1D4ED8] lg:text-[14px]">
                    05 / Clarity &amp; safety
                  </p>
                  <h2 className="font-display mt-3 text-3xl font-extrabold tracking-[-0.035em] text-[#05070B] sm:text-4xl lg:text-5xl">
                    Straight{' '}
                    <span className="font-modern-accent">answers.</span>
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed font-medium text-[#334155] lg:mt-4 lg:text-[17px]">
                    No hidden tiers, no surprise DMs, and every referral link
                    openly labeled.
                  </p>
                </div>

                <div className="divide-y divide-[rgba(10,13,20,0.1)] border-y border-[rgba(10,13,20,0.1)] bg-[rgba(255,255,255,0.92)] px-5 sm:px-7 lg:col-span-8 lg:px-8">
                  {SAFETY_FAQS.map((faq) => {
                    const isOpen = openFaqIds.includes(faq.id);
                    return (
                      <div key={faq.id}>
                        <button
                          type="button"
                          onClick={() => toggleFaq(faq.id)}
                          aria-expanded={isOpen}
                          aria-controls={`faq-${faq.id}`}
                          className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[#1D4ED8] lg:py-6"
                        >
                          <span className="text-[15.5px] font-semibold tracking-[-0.015em] text-[#05070B] lg:text-[18.5px]">
                            {faq.question}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-[#464E62] transition-transform duration-200 lg:h-5 lg:w-5 ${
                              isOpen ? 'rotate-180 text-[#1D4ED8]' : ''
                            }`}
                          />
                        </button>

                        <div
                          id={`faq-${faq.id}`}
                          className="studio-accordion"
                          data-open={isOpen}
                        >
                          <div className="studio-accordion-inner">
                            <p className="pb-5 text-sm leading-relaxed text-[#334155] lg:pb-6 lg:text-[16.5px]">
                              {faq.answer}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </RevealBlock>

            {/* Unboxed Editorial Founder Feature */}
            <RevealBlock>
              <div className="studio-veil-center flex flex-col items-start gap-7 border-t border-[rgba(10,13,20,0.1)] pt-12 sm:flex-row sm:items-center sm:gap-10 lg:gap-12 lg:pt-14">
                <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border border-[rgba(10,13,20,0.12)] bg-[#E8EDF4] sm:h-32 sm:w-32 lg:h-36 lg:w-36">
                  <picture>
                    <source srcSet="/founder-naitik.webp" type="image/webp" />
                    <img
                      src="/founder-naitik.png"
                      alt="Naitik Agarwal — Founder of Student X Hub"
                      width={144}
                      height={144}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-[50%_40%]"
                    />
                  </picture>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#334155] lg:text-[14px]">
                    Founded &amp; maintained by
                  </p>
                  <h3 className="font-display mt-1.5 text-2xl font-extrabold tracking-[-0.03em] text-[#05070B] sm:text-3xl lg:text-4xl">
                    {CREATOR_NAME}
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed font-medium text-[#334155] sm:text-[15px] lg:mt-3 lg:max-w-2xl lg:text-[18px]">
                    An independent Indian student developer building a calm,
                    zero-spam Indian student community for school and college
                    learners across the country.
                  </p>
                  <a
                    href={CREATOR_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A0D14] underline decoration-[rgba(10,13,20,0.3)] underline-offset-4 transition-colors hover:text-[#1D4ED8] hover:decoration-[#1D4ED8] lg:text-[16px]"
                  >
                    <span>na1t1k.vercel.app</span>
                    <ArrowUpRight className="h-4 w-4 lg:h-[18px] lg:w-[18px]" />
                  </a>
                </div>
              </div>

              {/* Official Community Partner — Btecky */}
              <div className="studio-veil-center mt-10 flex flex-col items-start gap-7 border-t border-[rgba(10,13,20,0.08)] pt-10 sm:flex-row sm:items-center sm:gap-10 lg:mt-12 lg:gap-12 lg:pt-12">
                <a
                  href="https://btecky.tech"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit Btecky website"
                  className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-[rgba(10,13,20,0.14)] bg-[#171717] p-1.5 transition-opacity hover:opacity-90 sm:h-32 sm:w-32 lg:h-36 lg:w-36"
                >
                  <img
                    src="/assets/aistudio/IMG_318bae86-9830-407e-957f-5d0dce716554_256a4672.jpg"
                    alt="Btecky — Official Community Partner of Student X Hub"
                    width={144}
                    height={144}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </a>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#334155] lg:text-[14px]">
                    Official Community Partner
                  </p>
                  <h3 className="font-display mt-1.5 text-2xl font-extrabold tracking-[-0.03em] text-[#05070B] sm:text-3xl lg:text-4xl">
                    Btecky
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed font-medium text-[#334155] sm:text-[15px] lg:mt-3 lg:max-w-2xl lg:text-[18px]">
                    Student opportunities YouTube channel &amp; website —
                    partnering with Student X Hub on community events including
                    AI Pulse 2026.
                  </p>
                  <a
                    href="https://btecky.tech"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A0D14] underline decoration-[rgba(10,13,20,0.3)] underline-offset-4 transition-colors hover:text-[#1D4ED8] hover:decoration-[#1D4ED8] lg:text-[16px]"
                  >
                    <span>btecky.tech</span>
                    <ArrowUpRight className="h-4 w-4 lg:h-[18px] lg:w-[18px]" />
                  </a>
                </div>
              </div>
            </RevealBlock>

            {/* Grand Finale CTA */}
            <RevealBlock className="studio-veil-center flex flex-col items-center pt-10 text-center">
              <h2 className="font-display text-[clamp(2.7rem,7vw,6.2rem)] leading-[0.96] font-extrabold tracking-[-0.045em] text-[#05070B]">
                Ready to{' '}
                <span className="font-modern-accent">begin?</span>
              </h2>
              <p className="mt-5 max-w-md text-[15.5px] font-medium text-[#1F2737] lg:mt-6 lg:max-w-lg lg:text-[20px]">
                Free for Class 8–12 (13+) and college students across India.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:mt-10">
                <a
                  href={DISCORD_INVITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="studio-btn-primary inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-8 text-sm font-semibold lg:h-14 lg:px-10 lg:text-[16px]"
                >
                  <span>Join Student X Hub</span>
                  <ArrowUpRight className="h-4 w-4 lg:h-[18px] lg:w-[18px]" strokeWidth={2.2} />
                </a>

                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="studio-btn-ghost inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-6 text-sm font-semibold lg:h-14 lg:px-8 lg:text-[16px]"
                >
                  {copiedInvite ? (
                    <>
                      <Check className="h-4 w-4 text-[#1D4ED8] lg:h-[18px] lg:w-[18px]" />
                      <span>Invite copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 lg:h-[18px] lg:w-[18px]" />
                      <span>Copy invite link</span>
                    </>
                  )}
                </button>
              </div>
            </RevealBlock>
          </div>
        </section>
      </main>

      {/* Quiet minimal footer */}
      <footer className="relative z-10 border-t border-[rgba(10,13,20,0.08)] bg-[rgba(246,243,236,0.95)] px-6 py-8 pb-24 sm:px-10 sm:pb-24">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 text-xs text-[#464E62] sm:flex-row sm:items-center lg:text-[14.5px] xl:max-w-[1380px]">
          <p className="inline-flex flex-wrap items-center gap-1.5">
            <span>Made with</span>
            <Heart
              className="inline h-3.5 w-3.5 text-[#1D4ED8] lg:h-4 lg:w-4"
              fill="currentColor"
              aria-label="love"
            />
            <span>by {CREATOR_NAME}</span>
            <span aria-hidden="true">·</span>
            <a
              href={CREATOR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-index underline decoration-[rgba(10,13,20,0.28)] underline-offset-4 transition-colors hover:text-[#1D4ED8]"
            >
              na1t1k.vercel.app
            </a>
          </p>
          <p className="font-mono-index text-[#6A7388]">
            Free forever · 13+ per Discord ToS
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
