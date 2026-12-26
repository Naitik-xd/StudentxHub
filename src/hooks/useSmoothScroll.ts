import { useEffect } from 'react';

/**
 * Lightweight zero-dependency inertia wheel smoothing for fine-pointer desktop devices.
 * Leaves touch/mobile scrolling 100% native and honors prefers-reduced-motion.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const isFine = window.matchMedia?.('(pointer: fine)').matches;
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (!isFine || reduced) return;

    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let animating = false;
    let raf = 0;

    const maxScroll = () =>
      Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        0,
      );

    const step = () => {
      const diff = targetY - currentY;
      currentY += diff * 0.115;

      if (Math.abs(diff) < 0.6) {
        currentY = targetY;
        window.scrollTo(0, currentY);
        animating = false;
        return;
      }

      window.scrollTo(0, currentY);
      raf = requestAnimationFrame(step);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return; // allow pinch/zoom

      // Allow native scroll inside nested scrollable elements if any
      const target = e.target as HTMLElement | null;
      if (target) {
        let node: HTMLElement | null = target;
        while (node && node !== document.body) {
          const style = getComputedStyle(node);
          const overflowY = style.overflowY;
          if (
            (overflowY === 'auto' || overflowY === 'scroll') &&
            node.scrollHeight > node.clientHeight
          ) {
            return;
          }
          node = node.parentElement;
        }
      }

      e.preventDefault();
      if (!animating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      targetY = Math.min(Math.max(targetY + e.deltaY * 1.05, 0), maxScroll());
      if (!animating) {
        animating = true;
        raf = requestAnimationFrame(step);
      }
    };

    // Keep internal targets synced if user drags scrollbar or clicks anchor links
    const onScroll = () => {
      if (!animating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
}
