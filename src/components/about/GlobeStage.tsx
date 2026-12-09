"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from "react";
import dynamic from "next/dynamic";
import { DEFAULT_SKILL_ID, SKILL_GROUPS, skills, type SkillGroup } from "@/data/skills";
import { cn } from "@/lib/utils";
import SkillDetailPill from "./SkillDetailPill";
import { buildSkillRelations } from "./lib/skillRelations";
import type { SkillIconMap } from "./lib/skillIcons";

/* ── Static placeholder (until near the viewport / while the 3D chunk loads) ── */
const GlobePlaceholder = () => (
  <div aria-hidden className="absolute inset-0 grid place-items-center">
    <div className="relative aspect-square w-[52%] max-w-[380px] rounded-full border border-aqua/15 bg-[radial-gradient(circle_at_50%_45%,rgb(62_240_224/0.10),transparent_65%)]">
      <div className="absolute inset-[12%] rounded-full border border-aqua/10" />
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-aqua/10" />
      <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-aqua/10" />
    </div>
  </div>
);

const SkillsGlobe = dynamic(() => import("./SkillsGlobe"), { ssr: false, loading: GlobePlaceholder });

/* ── Environment (client only; null on the server) ─────────────────────────── */
type Mode = "desktop" | "mobile" | "static";

let webgl: boolean | undefined;
const hasWebGL = () => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
};
const subscribeMode = (cb: () => void) => {
  const mql = window.matchMedia("(min-width: 768px)");
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
};
const getMode = (): Mode => {
  webgl ??= hasWebGL();
  if (!webgl) return "static";
  if (window.matchMedia("(min-width: 768px)").matches) return "desktop";
  const lowPower =
    (navigator.hardwareConcurrency ?? 8) <= 4 || window.matchMedia("(prefers-reduced-data: reduce)").matches;
  return lowPower ? "static" : "mobile";
};
const subscribeReduced = (cb: () => void) => {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
};
const getReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** near = within ~200px (mount the globe); visible = on screen (run the render loop). */
function useViewport(ref: React.RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const nearObs = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "200px" });
    const visObs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    nearObs.observe(el);
    visObs.observe(el);
    return () => {
      nearObs.disconnect();
      visObs.disconnect();
    };
  }, [ref]);
  return { near, visible };
}

const GROUP_ORDER = Object.keys(SKILL_GROUPS) as SkillGroup[];

const Legend = ({ className }: { className?: string }) => {
  const counts = useMemo(() => {
    const c = Object.fromEntries(GROUP_ORDER.map((g) => [g, 0])) as Record<SkillGroup, number>;
    for (const s of skills) c[s.group]++;
    return c;
  }, []);
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase", className)}>
      {GROUP_ORDER.filter((g) => counts[g] > 0).map((g) => (
        <li key={g} className="flex items-center gap-1.5">
          <span aria-hidden className="size-1.5 rounded-full" style={{ background: SKILL_GROUPS[g].color }} />
          {SKILL_GROUPS[g].label}
          <span className="text-fg">{counts[g]}</span>
        </li>
      ))}
    </ul>
  );
};

/** Low-power / no-WebGL fallback: the same skills as a static wrap of chips. */
const StaticChips = ({ onPick, activeId }: { onPick: (id: string) => void; activeId: string | null }) => (
  <div className="absolute inset-0 flex items-center justify-center overflow-y-auto px-6 pt-14 pb-36">
    <ul className="flex flex-wrap justify-center gap-2">
      {skills.map((s) => {
        const color = SKILL_GROUPS[s.group].color;
        return (
          <li key={s.id}>
            <button
              type="button"
              aria-pressed={activeId === s.id}
              onClick={() => onPick(s.id)}
              className="rounded-full border bg-surface/85 px-3 py-1.5 font-mono text-[11px] text-fg transition-colors"
              style={{ borderColor: activeId === s.id ? color : `${color}66` }}
            >
              {s.label}
            </button>
          </li>
        );
      })}
    </ul>
  </div>
);

type Props = {
  icons: SkillIconMap;
  /** Skill hovered in the ticker (highlights it on the globe). */
  externalHoverId: string | null;
};

const GlobeStage = ({ icons, externalHoverId }: Props) => {
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const mode = useSyncExternalStore<Mode | null>(subscribeMode, getMode, () => null);
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, () => false);
  const { near, visible } = useViewport(stage);

  const [hoveredId, setHoveredId] = useState<string | null>(null); // chip under the mouse
  const [focusId, setFocusId] = useState<string | null>(null); // focused a11y button
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const relations = useMemo(() => buildSkillRelations(skills), []);
  const hotId = hoveredId ?? focusId ?? externalHoverId;
  const shownId = hotId ?? selectedId ?? DEFAULT_SKILL_ID;
  const shown = skills.find((s) => s.id === shownId) ?? skills[0];

  const select = useCallback((id: string | null) => setSelectedId(id), []);
  const toggle = (id: string) => setSelectedId((cur) => (cur === id ? null : id));

  // Esc deselects.
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelectedId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  // 44px ring cursor over chips.
  const moveRing = (e: ReactPointerEvent) => {
    const box = stage.current?.getBoundingClientRect();
    if (!ring.current || !box) return;
    ring.current.style.transform = `translate3d(${e.clientX - box.left - 22}px, ${e.clientY - box.top - 22}px, 0)`;
  };
  const ringColor = hoveredId ? SKILL_GROUPS[skills.find((s) => s.id === hoveredId)?.group ?? "frontend"].color : "transparent";

  const isGlobe = mode === "desktop" || mode === "mobile";

  if (!skills.length) return null;

  return (
    <div>
      <div
        ref={stage}
        onPointerMove={mode === "desktop" ? moveRing : undefined}
        className={cn(
          "about-stage relative h-[360px] overflow-hidden rounded-3xl border border-line md:h-auto md:aspect-[1.15/1] md:min-h-[520px]",
          hoveredId && "cursor-none",
        )}
        style={{ background: "radial-gradient(ellipse at 50% 45%, #0E1A1E 0%, #060A0B 75%)" }}
      >
        {/* Faint grid */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgb(255 255 255 / 0.04) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.04) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            backgroundPosition: "center",
          }}
        />
        {/* Brighter perspective floor, fading upward */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[20%] overflow-hidden perspective-[400px]">
          <div
            className="absolute inset-x-[-40%] bottom-0 h-[220%] origin-bottom rotate-x-[62deg]"
            style={{
              backgroundImage:
                "linear-gradient(rgb(62 240 224 / 0.12) 1px, transparent 1px), linear-gradient(90deg, rgb(62 240 224 / 0.12) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
              maskImage: "linear-gradient(to top, black, transparent)",
            }}
          />
        </div>
        {/* Glow disc under the globe */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-[9%] left-1/2 h-[14%] w-[46%] -translate-x-1/2 rounded-[50%] bg-aqua/15 blur-2xl"
        />

        {/* Globe / placeholder / static chips */}
        {!mode || (isGlobe && !near) ? (
          <GlobePlaceholder />
        ) : isGlobe ? (
          <SkillsGlobe
            skills={skills}
            icons={icons}
            relations={relations}
            hotId={hotId}
            selectedId={selectedId}
            active={visible}
            reduced={reduced}
            mobile={mode === "mobile"}
            onHover={setHoveredId}
            onSelect={select}
          />
        ) : (
          <StaticChips onPick={toggle} activeId={selectedId} />
        )}

        {/* Corner brackets */}
        {(
          [
            "top-4 left-4 border-t-[1.5px] border-l-[1.5px]",
            "top-4 right-4 border-t-[1.5px] border-r-[1.5px]",
            "bottom-4 left-4 border-b-[1.5px] border-l-[1.5px]",
            "bottom-4 right-4 border-b-[1.5px] border-r-[1.5px]",
          ] as const
        ).map((pos) => (
          <span key={pos} aria-hidden className={cn("pointer-events-none absolute size-[22px] border-0 border-[#8BA0A5]/60", pos)} />
        ))}

        {/* Hints */}
        <p className="pointer-events-none absolute top-[22px] left-12 font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
          {isGlobe ? (mode === "mobile" ? "Drag · tap a skill" : "Drag to rotate") : "Tap a skill"}
        </p>
        <p className="pointer-events-none absolute top-[22px] right-12 font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
          <span className="text-aqua">{skills.length}</span> Skills
        </p>

        {/* Legend (desktop: inside the stage) */}
        <Legend className="pointer-events-none absolute right-12 bottom-[22px] left-12 hidden md:flex" />

        {/* Detail pill */}
        <SkillDetailPill
          skill={shown}
          className="pointer-events-none absolute inset-x-3 bottom-3 md:inset-x-auto md:bottom-14 md:left-1/2 md:w-max md:max-w-[min(400px,78%)] md:-translate-x-1/2"
        />

        {/* Ring cursor */}
        <div
          ref={ring}
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-0 left-0 z-10 size-11 rounded-full border-[1.5px] transition-opacity duration-200",
            mode === "desktop" && hoveredId ? "opacity-100" : "opacity-0",
          )}
          style={{ borderColor: ringColor, boxShadow: hoveredId ? `0 0 18px ${ringColor}55` : undefined }}
        />

        {/* Keyboard / screen-reader controls: hidden until one is focused */}
        {isGlobe && (
          <div className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:inset-x-12 focus-within:top-14 focus-within:z-20">
            <p className="sr-only">Select a skill to show it on the globe</p>
            <ul className="flex flex-wrap gap-1.5">
              {skills.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    aria-pressed={selectedId === s.id}
                    onClick={() => toggle(s.id)}
                    onFocus={() => setFocusId(s.id)}
                    onBlur={() => setFocusId(null)}
                    className="rounded-full border border-line bg-surface/90 px-2.5 py-1 font-mono text-[11px] text-fg aria-pressed:border-aqua aria-pressed:text-aqua"
                  >
                    {s.label}
                    <span className="sr-only"> — {SKILL_GROUPS[s.group].label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Legend (mobile: under the stage) */}
      <Legend className="mt-4 md:hidden" />
    </div>
  );
};

export default GlobeStage;
