"use client";

import { useEffect, useRef, type ReactNode } from "react";

const LERP = 0.06;
const SETTLE = 0.0005; // stop the loop once we're this close to the target

/* How far [data-parallax] children move with the cursor (at the screen edge). */
const MOVE_X = 10; // px
const MOVE_Y = 7; // px

type Props = { children: ReactNode; className?: string };

/**
 * Tracks the cursor as normalised values (-1 … 1), smooths them with a lerp in
 * a rAF loop, and translates every `[data-parallax]` child.
 * 2D only, and snapped to whole pixels once it settles: a 3D tilt (rotateX/Y) or a
 * resting sub-pixel offset makes the browser render the hero text blurry.
 */
const ParallaxStage = ({ children, className }: Props) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const targets = [...el.querySelectorAll<HTMLElement>("[data-parallax]")];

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
      const settled = Math.abs(targetX - x) < SETTLE && Math.abs(targetY - y) < SETTLE;
      const px = x * MOVE_X;
      const py = y * MOVE_Y;
      const transform = settled
        ? `translate(${Math.round(px)}px, ${Math.round(py)}px)`
        : `translate(${px.toFixed(2)}px, ${py.toFixed(2)}px)`;
      for (const t of targets) t.style.transform = transform;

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
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

export default ParallaxStage;
