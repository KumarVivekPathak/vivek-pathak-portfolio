"use client";

import { useEffect, useMemo, useRef } from "react";
import { INTRO, type KeyDef } from "./keyLayout";

/* ── Tuning ─────────────────────────────────────────────── */
export const HEAT = {
  coolSeconds: 1.2, // heat 1 → 0 after the pointer leaves (length of the hover trail)
  neighbourWarm: 0.35, // heat given to keys next to the hovered one
  blinkEvery: [1.2, 2.5] as const, // idle blink: random interval (s)
  blinkPeak: 0.6, // idle blink: peak heat
  blinkDuration: 0.9, // idle blink: 0 → peak → 0 (s)
  tapHold: 0.14, // how long a tapped / typed key stays down (s)
  introStep: 0.12, // gap between intro key presses (s)
  maxTyped: 24, // characters shown in the terminal bar (the full message is kept for the email)
};

export type TypedKey = { type: "char"; char: string } | { type: "backspace" } | { type: "enter" };

/**
 * Renderer-agnostic key state. The 3D field and the mobile DOM grid both call
 * `step(dt)` once per frame and read `value(i)` / `press[i]` — no React state per frame.
 */
export class KeyHeatController {
  readonly keys: KeyDef[];
  readonly count: number;
  readonly heat: Float32Array; // decaying heat from hover / taps
  readonly pulse: Float32Array; // idle blink contribution
  readonly press: Float32Array; // spring position, 0 = up, 1 = fully down
  readonly lift: Float32Array; // action keys: hover lift, 0 → 1
  private readonly pressVel: Float32Array;
  private readonly holdUntil: Float64Array;
  private readonly neighbours: number[][];
  private readonly byChar = new Map<string, number[]>();
  private readonly byId = new Map<string, number>();
  private pulses: { i: number; t: number }[] = [];
  private nextBlink = 1.5;
  private listeners = new Set<() => void>();

  hovered = -1;
  pointerDown = -1;
  focused = -1; // highlighted from keyboard focus on the hidden controls
  reduced = false; // reduced motion: no blink, no pressing (highlight only)
  time = 0;

  constructor(keys: KeyDef[], neighbourDistance = 1.25) {
    this.keys = keys;
    this.count = keys.length;
    this.heat = new Float32Array(this.count);
    this.pulse = new Float32Array(this.count);
    this.press = new Float32Array(this.count);
    this.lift = new Float32Array(this.count);
    this.pressVel = new Float32Array(this.count);
    this.holdUntil = new Float64Array(this.count);

    keys.forEach((k, i) => {
      this.byId.set(k.id, i);
      for (const c of k.chars) this.byChar.set(c, [...(this.byChar.get(c) ?? []), i]);
    });

    // Neighbours: same or adjacent row, edges close together.
    this.neighbours = keys.map((a, i) =>
      keys.flatMap((b, j) => {
        if (i === j || Math.abs(a.z - b.z) > 1.01) return [];
        const edgeGap = Math.abs(a.x - b.x) - (a.w + b.w) / 2;
        return edgeGap < neighbourDistance - 1 ? [j] : [];
      }),
    );
  }

  setReduced(on: boolean) {
    this.reduced = on;
  }

  setPointerDown(i: number) {
    this.pointerDown = i;
  }

  /** Highlight a key from keyboard focus on the hidden controls (-1 = none). */
  setFocused(i: number) {
    this.focused = i;
  }

  indexOf(id: string) {
    return this.byId.get(id) ?? -1;
  }

  indicesForKey(key: string) {
    return this.byChar.get(key.toLowerCase()) ?? [];
  }

  /** Called on every press (sound hook). */
  onPress(fn: () => void) {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }

  private warm(i: number, amount: number) {
    this.heat[i] = Math.max(this.heat[i], amount);
    for (const n of this.neighbours[i]) this.heat[n] = Math.max(this.heat[n], amount * HEAT.neighbourWarm);
  }

  hover(i: number) {
    if (i === this.hovered) return;
    this.hovered = i;
    if (i >= 0) {
      this.warm(i, 1);
      if (!this.reduced && !this.keys[i].action) this.listeners.forEach((fn) => fn());
    }
  }

  /** Press a key briefly with a full glow (typing, intro, taps). */
  tap(i: number, strength = 1) {
    if (i < 0) return;
    this.warm(i, strength);
    this.holdUntil[i] = this.time + HEAT.tapHold;
    this.listeners.forEach((fn) => fn());
  }

  isDown(i: number) {
    if (this.reduced) return false;
    const hoverPress = i === this.hovered && !this.keys[i].action; // action keys lift on hover, press on click
    return hoverPress || i === this.pointerDown || this.holdUntil[i] > this.time;
  }

  /** 0…1 glow for key i. */
  value(i: number) {
    return Math.min(1, Math.max(this.heat[i], this.pulse[i], i === this.focused ? 1 : 0));
  }

  step(rawDt: number, idleBlink: boolean) {
    const dt = Math.min(rawDt, 0.05);
    this.time += dt;

    // Cool down (hovered key stays hot → leaves a fading trail behind the pointer).
    for (let i = 0; i < this.count; i++) {
      if (i !== this.hovered) this.heat[i] = Math.max(0, this.heat[i] - dt / HEAT.coolSeconds);
    }

    // Idle blink: a random key softly pulses every 1.2–2.5 s.
    if (idleBlink && !this.reduced && this.time >= this.nextBlink) {
      const i = Math.floor(Math.random() * this.count);
      if (i !== this.hovered) this.pulses.push({ i, t: 0 });
      const [min, max] = HEAT.blinkEvery;
      this.nextBlink = this.time + min + Math.random() * (max - min);
    }
    this.pulse.fill(0);
    this.pulses = this.pulses.filter((p) => {
      p.t += dt / HEAT.blinkDuration;
      if (p.t >= 1) return false;
      this.pulse[p.i] = Math.max(this.pulse[p.i], HEAT.blinkPeak * Math.sin(Math.PI * p.t));
      return true;
    });

    // Springy press (slightly under-damped) + eased hover lift for action keys.
    const k = 520;
    const c = 2 * Math.sqrt(k) * 0.5;
    const liftEase = 1 - Math.exp(-dt * 14);
    for (let i = 0; i < this.count; i++) {
      const target = this.isDown(i) ? 1 : 0;
      this.pressVel[i] += (k * (target - this.press[i]) - c * this.pressVel[i]) * dt;
      this.press[i] += this.pressVel[i] * dt;

      const liftTarget = this.keys[i].action && (i === this.hovered || i === this.focused) && !this.isDown(i) ? 1 : 0;
      this.lift[i] += (liftTarget - this.lift[i]) * liftEase;
    }
  }
}

type Options = {
  keys: KeyDef[];
  /** Section is on screen: listen to the physical keyboard. */
  active: boolean;
  reduced: boolean;
  onKey: (key: TypedKey) => void;
};

const isEditable = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || !!el.closest("input, textarea, select"));

/**
 * Owns a KeyHeatController and wires the physical keyboard to it.
 * Returns the controller plus `playIntro`, which presses L-E-T-'-S-␣-T-A-L-K in sequence.
 */
export function useKeyHeat({ keys, active, reduced, onKey }: Options) {
  const controller = useMemo(() => new KeyHeatController(keys), [keys]);
  const onKeyRef = useRef(onKey);

  useEffect(() => {
    onKeyRef.current = onKey;
  }, [onKey]);

  useEffect(() => {
    controller.setReduced(reduced);
  }, [controller, reduced]);

  // Real keyboard → 3D keys + terminal.
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isEditable(e.target)) return;
      const key = e.key.toLowerCase();
      controller.indicesForKey(key).forEach((i) => controller.tap(i));

      // Let Enter / Space still activate a focused button or link.
      const onControl = e.target instanceof HTMLElement && !!e.target.closest("a, button");

      if (key === "backspace") onKeyRef.current({ type: "backspace" });
      else if (key === "enter" && !onControl) onKeyRef.current({ type: "enter" });
      else if (e.key.length === 1 && !(key === " " && onControl)) {
        if (key === " ") e.preventDefault(); // don't scroll the page while typing
        onKeyRef.current({ type: "char", char: e.key });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, controller]);

  /** Presses the intro keys one by one; `onStep` gets the text typed so far. Returns a cancel fn. */
  const playIntro = useMemo(
    () => (onStep: (typed: string) => void) => {
      const timers = INTRO.map((char, n) =>
        setTimeout(
          () => {
            controller.indicesForKey(char).forEach((i) => controller.tap(i));
            onStep(INTRO.slice(0, n + 1).join(""));
          },
          n * HEAT.introStep * 1000,
        ),
      );
      return () => timers.forEach(clearTimeout);
    },
    [controller],
  );

  return { controller, playIntro };
}
