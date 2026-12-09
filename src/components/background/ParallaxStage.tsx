"use client";

import { useEffect, useRef, type ReactNode } from "react";

const LERP = 0.06;
const SETTLE = 0.0005; // stop the loop once we're this close to the target

type Props = { children: ReactNode; className?: string };

/**
 * Tracks the cursor as normalised values (-1 … 1), smooths them with a lerp in
 * a rAF loop and writes them to `--mx` / `--my` on this element. Children read
 * those variables in CSS (see `.parallax-*` in globals.css).
 */
const ParallaxStage = ({ children, className }: Props) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let frame = 0;
    let visible = true;

    const tick = () => {
      x += (targetX - x) * LERP;
      y += (targetY - y) * LERP;
      el.style.setProperty("--mx", x.toFixed(4));
      el.style.setProperty("--my", y.toFixed(4));

      const settled = Math.abs(targetX - x) < SETTLE && Math.abs(targetY - y) < SETTLE;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const start = () => {
      if (!frame && visible) frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth) * 2 - 1;
      targetY = (e.clientY / window.innerHeight) * 2 - 1;
      start();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      start();
    };

    // Don't animate while the hero is scrolled out of view.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    observer.observe(el);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className={className} style={{ perspective: "1400px" }}>
      {children}
    </div>
  );
};

export default ParallaxStage;
