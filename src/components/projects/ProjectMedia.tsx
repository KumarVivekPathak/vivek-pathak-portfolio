"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import type { Project, ProjectImageSrc } from "@/data/projects";
import { cn } from "@/lib/utils";

/* ─────────────────────────────────────────────────────────────
 * Capsule collage: three pill-shaped windows of different heights
 * (short · tall · short) over soft circles and faint wave lines.
 *
 * Images:
 * - 3+ images (image + 2 screens) → each pill shows its own image
 *   (middle = main image, sides = screens[0] / screens[1]).
 * - fewer → the main image is shown THROUGH all three pills as one
 *   continuous picture (each pill is a window onto the same image).
 * ───────────────────────────────────────────────────────────── */

/** Pill boxes in % of the 4:3 container: left (short), middle (tall), right (short). */
type Box = { l: number; t: number; w: number; h: number };
const PILLS: Box[] = [
  { l: 3, t: 20, w: 29.5, h: 60 },
  { l: 34, t: 5, w: 32, h: 90 },
  { l: 67.5, t: 18, w: 29.5, h: 60 },
];

/** Hover: middle pill rises, side pills sink a little (desktop pointers only). */
const PILL_HOVER = [
  "pointer-fine:group-hover/row:translate-y-1.5",
  "pointer-fine:group-hover/row:-translate-y-2",
  "pointer-fine:group-hover/row:translate-y-1.5",
];

const FULL_SIZES = "(max-width: 768px) 100vw, 55vw"; // continuous image spans the whole collage
const PILL_SIZES = "(max-width: 768px) 40vw, 20vw"; // one image per pill

/** Screenshot zoom on row hover (desktop pointers only). */
const ZOOM = "transition-transform duration-600 ease-expo-out pointer-fine:group-hover/row:scale-103";

const GRID_BG: CSSProperties = {
  backgroundColor: "#0D1518",
  backgroundImage: "linear-gradient(#152024 1px, transparent 1px), linear-gradient(90deg, #152024 1px, transparent 1px)",
  backgroundSize: "20px 20px",
  backgroundPosition: "center",
};

/** Positions a full-collage-sized layer inside a pill so the image lines up across all pills. */
const sliceStyle = (b: Box): CSSProperties => ({
  position: "absolute",
  width: `${(100 / b.w) * 100}%`,
  height: `${(100 / b.h) * 100}%`,
  left: `${(-b.l / b.w) * 100}%`,
  top: `${(-b.t / b.h) * 100}%`,
});

/**
 * Flags an image that fails to load. The ref check also catches images that errored
 * before React hydrated (their onError already fired and won't fire again).
 */
const keyOf = (src: ProjectImageSrc) => (typeof src === "string" ? src : src.src);

function useFailedImages() {
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set());
  const markFailed = (key: string) => setFailed((cur) => (cur.has(key) ? cur : new Set(cur).add(key)));
  const isFailed = (src: ProjectImageSrc) => failed.has(keyOf(src));
  const props = (src: ProjectImageSrc) => ({
    onError: () => markFailed(keyOf(src)),
    ref: (img: HTMLImageElement | null) => {
      if (img?.complete && img.naturalWidth === 0) markFailed(keyOf(src));
    },
  });
  return { isFailed, props };
}

type Props = { project: Project; eager: boolean };

const ProjectMedia = ({ project, eager }: Props) => {
  const { isFailed, props } = useFailedImages();
  const loading = eager ? "eager" : "lazy";
  const main = project.image;

  const screens = (project.screens ?? []).slice(0, 2);
  const individual = screens.length >= 2; // main + 2 screens → one image per pill
  // Order across pills: left, middle (main), right.
  const pillSources = individual ? [screens[0], main.src, screens[1]] : [main.src, main.src, main.src];
  const mainFailed = isFailed(main.src);

  return (
    <div data-project-media className="relative aspect-4/3 w-full">
      {/* Decorative backdrop: wave lines + circles */}
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
        viewBox="0 0 400 300"
        preserveAspectRatio="none"
        fill="none"
      >
        <path d="M-40 90 C 60 40, 160 140, 260 90 S 420 60, 460 110" stroke="#3EF0E0" strokeOpacity="0.14" vectorEffect="non-scaling-stroke" />
        <path d="M-40 170 C 80 120, 180 230, 290 170 S 420 140, 460 190" stroke="#3EF0E0" strokeOpacity="0.1" vectorEffect="non-scaling-stroke" />
        <path d="M-40 240 C 70 200, 200 290, 300 235 S 430 215, 460 250" stroke="#4FB6F0" strokeOpacity="0.08" vectorEffect="non-scaling-stroke" />
      </svg>
      <span aria-hidden className="absolute top-[-1%] left-[52%] aspect-square w-[25%] rounded-full bg-[#12B5A9]/70" />
      <span aria-hidden className="absolute top-[20%] left-[-3%] aspect-square w-[23%] rounded-full border border-aqua/15 bg-aqua/8" />
      <span aria-hidden className="absolute top-[66%] left-[63%] aspect-square w-[22%] rounded-full border border-aqua/15 bg-aqua/8" />

      {/* The three capsules */}
      {PILLS.map((box, i) => {
        const src = pillSources[i];
        const isMain = src === main.src;
        const showImage = !isFailed(src);
        // Only the middle pill carries alt text; the others repeat or extend it.
        const alt = i === 1 ? main.alt : individual ? `${project.title} screen ${i === 0 ? 2 : 3}` : "";

        let image: ReactNode = null;
        if (showImage) {
          image = individual ? (
            <div className={cn("absolute inset-0", ZOOM)}>
              <Image src={src} alt={alt} fill sizes={PILL_SIZES} loading={loading} className="object-cover" {...props(src)} />
            </div>
          ) : (
            <div style={sliceStyle(box)}>
              <div className={cn("relative size-full", ZOOM)}>
                <Image
                  src={src}
                  alt={alt}
                  fill
                  sizes={FULL_SIZES}
                  loading={loading}
                  className="object-cover"
                  {...props(src)}
                />
              </div>
            </div>
          );
        }

        return (
          <div
            key={i}
            data-project-pill
            className={cn(
              "absolute overflow-hidden rounded-full border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.55)]",
              "transition-transform duration-600 ease-expo-out",
              PILL_HOVER[i],
              i === 1 && "z-10",
            )}
            style={{ left: `${box.l}%`, top: `${box.t}%`, width: `${box.w}%`, height: `${box.h}%`, ...GRID_BG }}
            aria-hidden={!isMain && !individual ? true : undefined}
          >
            {image}
          </div>
        );
      })}

      {/* Missing main image: keep the capsules (grid inside) and label them */}
      {mainFailed && (
        <div className="absolute inset-0 z-20 grid place-content-center gap-2 px-6 text-center font-mono">
          <span className="rounded-md bg-bg/80 px-3 py-1 text-sm text-dim">{project.title}</span>
          <span className="text-[11px] tracking-[0.2em] text-dim/70">IMAGE COMING SOON</span>
        </div>
      )}
    </div>
  );
};

export default ProjectMedia;