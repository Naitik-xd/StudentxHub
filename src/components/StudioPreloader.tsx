import { useEffect, useRef, useState } from 'react';

export interface LoadMilestones {
  fonts: boolean;
  images: boolean;
  env: boolean;
  compiled: boolean;
  frame: boolean;
}

interface StudioPreloaderProps {
  milestones: LoadMilestones;
  onRevealStart: () => void;
}

const RING_RADIUS = 56;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function StudioPreloader({
  milestones,
  onRevealStart,
}: StudioPreloaderProps) {
  const [phase, setPhase] = useState<'loading' | 'closing' | 'splitting' | 'done'>(
    'loading',
  );

  // Direct DOM refs eliminate 60fps React re-renders while WebGL initializes
  const wrapperRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const seamFillRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const lineARef = useRef<SVGLineElement>(null);
  const lineBRef = useRef<SVGLineElement>(null);
  const polyRef = useRef<SVGPolylineElement>(null);
  const stageLabelRef = useRef<HTMLParagraphElement>(null);

  const targetRef = useRef(12);
  const shownRef = useRef(0);
  const revealedRef = useRef(false);
  const milestonesRef = useRef(milestones);
  const revealCbRef = useRef(onRevealStart);
  milestonesRef.current = milestones;
  revealCbRef.current = onRevealStart;

  // Compute genuine milestone percentage (never goes backward)
  useEffect(() => {
    let score = 12; // DOM & bundle ready
    if (milestones.fonts) score += 20;
    if (milestones.images) score += 18;
    if (milestones.env) score += 15;
    if (milestones.compiled) score += 15;
    if (milestones.frame) score += 20;
    if (score > targetRef.current) {
      targetRef.current = Math.min(score, 100);
    }
  }, [milestones]);

  // Lock body scroll during preloader, then cleanly release
  useEffect(() => {
    if (phase === 'done') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [phase]);

  // Main smooth progress & split-curtain choreography (zero React state churn per frame!)
  useEffect(() => {
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reduced) {
      revealCbRef.current();
      setPhase('done');
      return;
    }

    const startTime = performance.now();
    let raf = 0;
    let closeTimer = 0;
    let splitTimer = 0;
    let doneTimer = 0;
    let lastRounded = -1;
    let lastLabel = '';

    // Safety fallback so slow connections never trap the user (max 3.2s)
    const fallbackTimer = window.setTimeout(() => {
      targetRef.current = 100;
    }, 3200);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const maxPaced = Math.min(100, (elapsed / 950) * 100);
      const effectiveTarget = Math.min(targetRef.current, Math.max(maxPaced, 18));

      const diff = effectiveTarget - shownRef.current;
      shownRef.current += diff * 0.14 + (diff > 0.4 ? 0.25 : 0);
      if (shownRef.current > 100) shownRef.current = 100;

      const ratio = shownRef.current / 100;
      const strokeDraw = Math.max(0, 1 - ratio * 1.12);

      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - ratio)}`;
      }
      if (seamFillRef.current) {
        seamFillRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (lineARef.current) {
        lineARef.current.style.strokeDashoffset = `${strokeDraw * 50}`;
      }
      if (lineBRef.current) {
        lineBRef.current.style.strokeDashoffset = `${strokeDraw * 50}`;
      }
      if (polyRef.current) {
        polyRef.current.style.strokeDashoffset = `${strokeDraw * 32}`;
      }

      const rounded = Math.round(shownRef.current);
      if (rounded !== lastRounded) {
        lastRounded = rounded;
        if (counterRef.current) {
          counterRef.current.textContent = String(rounded).padStart(2, '0');
        }
        if (wrapperRef.current) {
          wrapperRef.current.setAttribute(
            'aria-label',
            `Loading Student X Hub ${rounded}%`,
          );
        }

        const m = milestonesRef.current;
        let nextLabel = 'Preparing typography';
        if (rounded >= 99) nextLabel = 'Ready';
        else if (m.compiled) nextLabel = 'Rendering first frame';
        else if (m.env) nextLabel = 'Compiling 3D gallery';
        else if (m.fonts) nextLabel = 'Baking studio reflections';

        if (nextLabel !== lastLabel && stageLabelRef.current) {
          lastLabel = nextLabel;
          stageLabelRef.current.textContent = nextLabel;
        }
      }

      if (rounded >= 100 && targetRef.current >= 100 && !revealedRef.current) {
        revealedRef.current = true;
        closeTimer = window.setTimeout(() => {
          setPhase('closing');
          revealCbRef.current();
          splitTimer = window.setTimeout(() => {
            setPhase('splitting');
            doneTimer = window.setTimeout(() => {
              setPhase('done');
            }, 820);
          }, 160);
        }, 160);
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(fallbackTimer);
      clearTimeout(closeTimer);
      clearTimeout(splitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'done') return null;

  const isSplitting = phase === 'splitting';
  const isClosing = phase === 'closing' || isSplitting;

  return (
    <div
      ref={wrapperRef}
      role="status"
      aria-live="polite"
      aria-label="Loading Student X Hub 0%"
      className="fixed inset-0 z-[100] overflow-hidden"
      style={{ pointerEvents: isSplitting ? 'none' : 'auto' }}
    >
      {/* Top Split Curtain */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 bg-[#F4F5F8] transition-transform duration-[780ms] will-change-transform"
        style={{
          transform: isSplitting
            ? 'translate3d(0, -100%, 0)'
            : 'translate3d(0, 0, 0)',
          transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)',
          borderBottom: isSplitting
            ? '1px solid rgba(10,13,20,0.08)'
            : '1px solid rgba(10,13,20,0)',
        }}
      />

      {/* Bottom Split Curtain */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#F4F5F8] transition-transform duration-[780ms] will-change-transform"
        style={{
          transform: isSplitting
            ? 'translate3d(0, 100%, 0)'
            : 'translate3d(0, 0, 0)',
          transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)',
          borderTop: isSplitting
            ? '1px solid rgba(10,13,20,0.08)'
            : '1px solid rgba(10,13,20,0)',
        }}
      />

      {/* Subtle architectural hairline progress seam across the split horizon */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-1/2 z-10 h-[1.5px] -translate-y-1/2 bg-[rgba(10,13,20,0.07)] transition-opacity duration-300"
        style={{ opacity: isClosing ? 0 : 1 }}
      >
        <div
          ref={seamFillRef}
          className="h-full origin-center bg-[#1D4ED8] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Foreground Centerpiece Stage */}
      <div
        className="relative z-20 flex h-full w-full flex-col justify-between px-6 py-8 transition-[opacity,transform] duration-[420ms] sm:px-12 sm:py-10"
        style={{
          opacity: isClosing ? 0 : 1,
          transform: isClosing ? 'scale(0.94)' : 'scale(1)',
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Top Metadata Row */}
        <div className="flex items-center justify-between">
          <span className="font-display text-base font-extrabold tracking-[-0.03em] text-[#05070B] lg:text-xl">
            Student X Hub
          </span>
          <span className="font-mono-index text-[11px] text-[#64748B] lg:text-xs">
            India · Class 8–12 &amp; College
          </span>
        </div>

        {/* Center Drawn SVG Emblem + Progress Ring */}
        <div className="my-auto flex flex-col items-center justify-center">
          <div className="relative flex h-36 w-36 items-center justify-center sm:h-40 sm:w-40 lg:h-44 lg:w-44">
            <svg
              viewBox="0 0 128 128"
              className="h-full w-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="64"
                cy="64"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(10,13,20,0.08)"
                strokeWidth="2"
              />
              <circle
                ref={ringRef}
                cx="64"
                cy="64"
                r={RING_RADIUS}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={RING_CIRCUMFERENCE}
              />
            </svg>

            {/* Precision Student X Hub monogram strokes drawing in sync with load */}
            <svg
              viewBox="0 0 64 64"
              className="absolute h-16 w-16 sm:h-[70px] sm:w-[70px] lg:h-[76px] lg:w-[76px]"
              aria-hidden="true"
            >
              <line
                ref={lineARef}
                x1="15"
                y1="15"
                x2="49"
                y2="49"
                stroke="#05070B"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeDasharray="50"
                strokeDashoffset="50"
              />
              <line
                ref={lineBRef}
                x1="15"
                y1="49"
                x2="47"
                y2="17"
                stroke="#1D4ED8"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeDasharray="50"
                strokeDashoffset="50"
              />
              <polyline
                ref={polyRef}
                points="34,15 49,15 49,30"
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="32"
                strokeDashoffset="32"
              />
            </svg>
          </div>

          <p
            ref={stageLabelRef}
            className="mt-6 font-mono-index text-[11.5px] font-medium tracking-[0.04em] text-[#475569] lg:text-[13px]"
          >
            Preparing typography
          </p>
        </div>

        {/* Bottom Oversized Tabular Counter Row */}
        <div className="flex items-end justify-between gap-4">
          <div className="hidden sm:block">
            <p className="font-display text-sm font-semibold text-[#05070B] lg:text-base">
              Preparing your experience
            </p>
            <p className="mt-0.5 text-xs text-[#64748B] lg:text-sm">
              Fonts, reflections &amp; 3D gallery cached before entry
            </p>
          </div>

          <div className="ml-auto flex items-baseline gap-1">
            <span
              ref={counterRef}
              className="font-display text-[clamp(3.6rem,10vw,6.8rem)] leading-[0.88] font-extrabold tracking-[-0.055em] text-[#05070B] tabular-nums"
            >
              00
            </span>
            <span className="font-display text-xl font-bold text-[#1D4ED8] sm:text-2xl lg:text-3xl">
              %
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
