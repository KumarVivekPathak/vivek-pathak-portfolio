"use client";

import { useEffect, useRef } from "react";
import { HOVER_RADIUS } from "./ParticleBackground";

const CursorSpotlight = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    let frame = 0;
    let clientX = -9999;
    let clientY = -9999;

    const apply = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;

      el.style.setProperty("--spot-x", `${x}px`);
      el.style.setProperty("--spot-y", `${y}px`);
      el.style.opacity = inside ? "1" : "0";
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onMove = (e: PointerEvent) => {
      clientX = e.clientX;
      clientY = e.clientY;
      schedule();
    };

    const onLeave = () => {
      el.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true }); // keep glow under cursor while scrolling
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", schedule);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-500"
      style={{
        background: `radial-gradient(circle ${HOVER_RADIUS}px at var(--spot-x, -999px) var(--spot-y, -999px),
          color-mix(in srgb, var(--aqua) 7%, transparent) 0%,
          color-mix(in srgb, var(--aqua) 2%, transparent) 50%,
          transparent 100%)`,
      }}
    />
  );
};

export default CursorSpotlight;