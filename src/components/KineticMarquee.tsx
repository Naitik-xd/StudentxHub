import { useEffect, useRef, type MutableRefObject } from 'react';

interface KineticMarqueeProps {
  scrollVelocityRef: MutableRefObject<number>;
}

const ITEMS = [
  'UNSTOP QUIZZES',
  'HACKATHONS',
  'OLYMPIADS',
  'FREE CERTIFICATES',
  'SWAG DROPS',
  'AI & DEV TRACKS',
  'ZERO SPAM',
  'FREE FOREVER',
];

export function KineticMarquee({ scrollVelocityRef }: KineticMarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reduced) return;

    let offset = 0;
    let direction = -1;
    let smoothSpeed = 42;
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const vel = scrollVelocityRef.current;
      if (Math.abs(vel) > 0.35) {
        direction = vel >= 0 ? -1 : 1;
      }

      const targetSpeed = 42 + Math.min(Math.abs(vel) * 26, 290);
      smoothSpeed += (targetSpeed - smoothSpeed) * (1 - Math.exp(-6 * dt));

      offset += direction * smoothSpeed * dt;

      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        if (offset <= -halfWidth) offset += halfWidth;
        if (offset > 0) offset -= halfWidth;
      }

      track.style.transform = `translate3d(${offset}px, 0, 0)`;
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [scrollVelocityRef]);

  return (
    <div
      aria-hidden="true"
      className="relative z-20 my-6 w-full overflow-hidden bg-[#0A0D14] py-4 text-[#F8FAFC] shadow-[0_24px_60px_-28px_rgba(10,13,20,0.45)] sm:py-5"
      style={{ transform: 'rotate(-1.15deg) scale(1.03)' }}
    >
      <div
        ref={trackRef}
        className="flex w-max items-center will-change-transform"
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {ITEMS.map((item, idx) => (
              <span
                key={`${copy}-${idx}`}
                className="inline-flex shrink-0 items-center whitespace-nowrap"
              >
                <span className="font-display text-xl font-extrabold tracking-[-0.025em] sm:text-3xl">
                  {item}
                </span>
                <span
                  className="mx-6 inline-block h-2 w-2 rounded-full bg-[#38BDF8] sm:mx-8"
                  aria-hidden="true"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
