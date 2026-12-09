"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const LERP = 0.06;
const SETTLE = 0.0005; // stop the loop once we're this close to the target

/* How far [data-parallax] children move with the cursor (at the screen edge). */
const MOVE_X = 10; // px
const MOVE_Y = 7; // px
const TILT_X = 1.2; // deg (rotateX, from vertical mouse position)
const TILT_Y = 1.5; // deg (rotateY, from horizontal mouse position)

type Props = { children: ReactNode; className?: string };

/**
 * Tracks the cursor as normalised values (-1 … 1), smooths them with a lerp in
 * a rAF loop, and translates + tilts every `[data-parallax]` child.
 * The transform is written straight onto those elements (no inherited CSS
 * variables), so a frame costs a composite, not a style recalc of the hero.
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
      const transform = `translate3d(${(x * MOVE_X).toFixed(2)}px, ${(y * MOVE_Y).toFixed(2)}px, 0) rotateX(${(-y * TILT_X).toFixed(3)}deg) rotateY(${(x * TILT_Y).toFixed(3)}deg)`;
      for (const t of targets) t.style.transform = transform;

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
    <div ref={ref} className={cn("perspective-[1400px]", className)}>
      {children}
    </div>
  );
};

export default ParallaxStage;
