import { useEffect, useRef, useState } from 'react';

interface MagneticCursorProps {
  externalLabel: string | null;
}

export function MagneticCursor({ externalLabel }: MagneticCursorProps) {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [domLabel, setDomLabel] = useState<string | null>(null);
  const [isPressed, setIsPressed] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);

  useEffect(() => {
    const isFine = window.matchMedia?.('(pointer: fine)').matches;
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (!isFine || reduced) return;
    setEnabled(true);

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let visible = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      visible = true;

      const target = e.target as HTMLElement | null;
      const el = target?.closest('a, button, [data-cursor]') as HTMLElement | null;
      if (el) {
        setIsInteractive(true);
        const explicit = el.getAttribute('data-cursor');
        if (explicit) setDomLabel(explicit);
        else if (el.tagName === 'A') setDomLabel('OPEN');
        else setDomLabel(null);
      } else {
        setIsInteractive(false);
        setDomLabel(null);
      }
    };

    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);
    const onLeave = () => {
      visible = false;
    };

    const tick = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.opacity = visible ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = visible ? '1' : '0';
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!enabled) return null;

  const activeLabel = externalLabel || domLabel;
  const expanded = isInteractive || Boolean(activeLabel);

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[90] h-1.5 w-1.5 rounded-full bg-[#0A0D14] opacity-0 transition-opacity duration-200"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[89] flex items-center justify-center rounded-full border opacity-0 transition-[width,height,background-color,border-color,opacity] duration-200"
        style={{
          width: activeLabel ? 76 : expanded ? 50 : 34,
          height: activeLabel ? 76 : expanded ? 50 : 34,
          borderColor: activeLabel
            ? 'rgba(29, 78, 216, 0.9)'
            : expanded
              ? 'rgba(29, 78, 216, 0.55)'
              : 'rgba(10, 13, 20, 0.28)',
          backgroundColor: activeLabel
            ? 'rgba(29, 78, 216, 0.92)'
            : expanded
              ? 'rgba(29, 78, 216, 0.08)'
              : 'transparent',
          scale: isPressed ? '0.84' : '1',
        }}
      >
        {activeLabel && (
          <span className="font-mono-index text-[9.5px] font-semibold tracking-[0.12em] text-white">
            {activeLabel}
          </span>
        )}
      </div>
    </>
  );
}
