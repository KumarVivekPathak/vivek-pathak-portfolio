"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ACTIONS, CONTACT, type ActionId } from "./keyLayout";
import type { KeyHeatController } from "./useKeyHeat";

type Props = {
  controller: KeyHeatController;
  active: boolean;
  /** A KeyboardEvent.key-style value: a character, "backspace" or "enter". */
  onTap: (key: string) => void;
};

/** Phones: no WebGL — a 4×6 grid of CSS glass keycaps driven by the same heat controller. */
const MobileContactStage = ({ controller, active, onTap }: Props) => {
  const keyEls = useRef<(HTMLSpanElement | null)[]>([]);

  // One rAF loop writes --heat / --press on each key (no React state per frame).
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      controller.step((now - last) / 1000, true);
      last = now;
      keyEls.current.forEach((el, i) => {
        if (!el) return;
        el.style.setProperty("--heat", controller.value(i).toFixed(3));
        el.style.setProperty("--press", controller.press[i].toFixed(3));
      });
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [active, controller]);

  const tap = (i: number) => {
    controller.tap(i);
    const [physical] = controller.keys[i].chars;
    if (physical) onTap(physical);
  };

  return (
    <div aria-hidden className="grid h-full grid-cols-6 content-center gap-2 px-4 pt-14 pb-6">
      {controller.keys.map((key, i) => (
        <span
          key={key.id}
          ref={(el) => {
            keyEls.current[i] = el;
          }}
          onPointerDown={() => tap(i)}
          className="glass-key aspect-square touch-manipulation select-none"
        >
          {key.label}
        </span>
      ))}
    </div>
  );
};

/** Phones: the three action keys as real controls, full-width rows (≥ 44px), under the grid. */
export const MobileActionRows = ({ onAction }: { onAction: (action: ActionId) => void }) => (
  <div className="mt-3 flex flex-col gap-2">
    {(Object.keys(ACTIONS) as ActionId[]).map((id) => {
      const meta = ACTIONS[id];
      const className =
        "glass-key glass-key--action flex min-h-12 w-full items-center justify-between px-4 font-mono text-xs tracking-[0.12em]";
      const style = { "--tint": meta.color } as CSSProperties;
      const content = (
        <>
          <span>{meta.label}</span>
          <span className="text-[10px] text-dim">{meta.tip.replace("CLICK", "TAP")}</span>
        </>
      );
      return id === "mail" ? (
        <button key={id} type="button" onClick={() => onAction(id)} className={className} style={style} aria-label={meta.srLabel}>
          {content}
        </button>
      ) : (
        <a key={id} href={CONTACT[id]} target="_blank" rel="noopener noreferrer" className={className} style={style} aria-label={meta.srLabel}>
          {content}
        </a>
      );
    })}
  </div>
);

export default MobileContactStage;
