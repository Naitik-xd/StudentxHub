import { useEffect, useState } from 'react';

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

/**
 * Lightweight, snappy fade preloader — zero rAF loops, zero layout thrash,
 * clears quickly once fonts + first frame are ready (max 950ms safety cap).
 */
export function StudioPreloader({
  milestones,
  onRevealStart,
}: StudioPreloaderProps) {
  const [phase, setPhase] = useState<'show' | 'fade' | 'done'>('show');

  const ready = milestones.fonts && milestones.frame;
  const pct =
    (milestones.fonts ? 30 : 12) +
    (milestones.env ? 20 : 0) +
    (milestones.compiled ? 20 : 0) +
    (milestones.frame ? 30 : 0);

  useEffect(() => {
    if (phase !== 'show') return;

    const triggerExit = () => {
      onRevealStart();
      setPhase('fade');
    };

    if (ready) {
      const t = window.setTimeout(triggerExit, 180);
      return () => clearTimeout(t);
    }

    // Hard cap so the site ALWAYS opens quickly
    const fallback = window.setTimeout(triggerExit, 950);
    return () => clearTimeout(fallback);
  }, [ready, phase, onRevealStart]);

  useEffect(() => {
    if (phase !== 'fade') return;
    const t = window.setTimeout(() => setPhase('done'), 360);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Student X Hub"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F4F5F8] px-6 transition-opacity duration-350"
      style={{
        opacity: phase === 'fade' ? 0 : 1,
        pointerEvents: phase === 'fade' ? 'none' : 'auto',
      }}
    >
      <p className="font-display text-2xl font-extrabold tracking-[-0.035em] text-[#05070B] sm:text-3xl">
        Student X Hub
      </p>
      <div className="mt-5 h-[2px] w-44 overflow-hidden rounded-full bg-[rgba(10,13,20,0.1)]">
        <div
          className="h-full origin-left bg-[#1D4ED8] transition-transform duration-300"
          style={{ transform: `scaleX(${Math.min(1, pct / 100)})` }}
        />
      </div>
      <span className="font-mono-index mt-3 text-xs font-medium text-[#475569] tabular-nums">
        {Math.min(100, pct)}%
      </span>
    </div>
  );
}
