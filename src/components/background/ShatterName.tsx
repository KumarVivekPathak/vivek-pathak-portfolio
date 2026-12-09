"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* ─────────────────────────────────────────────────────────────
 * ShatterName — the name breaks like a pane of glass as the hero scrolls away.
 *
 * Renders the name once as a real <h1> (SEO + screen readers) plus aria-hidden
 * copies, each clipped to one shard. Shards follow a real glass-break pattern:
 * spokes radiating from the impact point, crossed by wobbly concentric rings,
 * so pieces are small and sharp at the centre and large at the edges.
 *
 * Scroll progress (scrubbed — scroll back up and it re-forms):
 *   0.00–0.07  radial cracks race out from the impact point
 *   0.04–0.11  ring cracks join them
 *   0.08–0.18  impact flash
 *   0.11       heading swaps to the shards (looks identical)
 *   0.12–1.00  shards burst out in every direction, inner ring first,
 *              tumbling in 3D toward the viewer; glass dust sprays out
 * Scroll velocity adds an extra kick + motion blur on fast flicks.
 * ───────────────────────────────────────────────────────────── */

type Props = {
  children: ReactNode;
  className?: string;
  /** Inline styles for the heading; applied to the h1 and every shard copy. */
  style?: CSSProperties;
  triggerId?: string;
  /** Element for the real text: "h1" for the name, "p" for other lines. */
  as?: "h1" | "p";
  /** Changes the crack pattern, so two lines don't break identically. */
  seed?: number;
  /** Impact point as a fraction of the name box (0–1). */
  impact?: [number, number];
};

type Shard = {
  clip: string;
  ox: number; // transform-origin (%) = shard centroid
  oy: number;
  dx: number; // final offset (px)
  dy: number;
  dz: number;
  rot: number;
  rx: number;
  ry: number;
  delay: number; // inner rings break first → an outward wave
};

type Dust = { size: number; dx: number; dy: number; rot: number; delay: number; light: boolean };

/** Small seeded RNG so the pattern is stable between renders. */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type Pt = [number, number];

function buildGlass(w: number, h: number, impact: Pt, mobile: boolean, seed: number) {
  const rand = seeded(seed);
  const ix = w * impact[0];
  const iy = h * impact[1];
  const pct = ([x, y]: Pt) => `${((x / w) * 100).toFixed(2)}% ${((y / h) * 100).toFixed(2)}%`;

  // Far enough to reach every corner of the box.
  const R = Math.max(Math.hypot(ix, iy), Math.hypot(w - ix, iy), Math.hypot(ix, h - iy), Math.hypot(w - ix, h - iy)) * 1.05;

  // Spokes: evenly spread, jittered so it doesn't look mechanical.
  const spokes = mobile ? 11 : 17;
  const step = (Math.PI * 2) / spokes;
  const angles = Array.from({ length: spokes }, (_, i) => i * step + (rand() - 0.5) * step * 0.7);

  // Rings: tight near the impact, wider outside. Each spoke gets its own wobble,
  // shared by the neighbouring cells so the shards still tile perfectly.
  const ringFr = mobile ? [0, 0.1, 0.26, 0.5, 1] : [0, 0.07, 0.17, 0.32, 0.55, 1];
  const rings = ringFr.length - 1;
  const radius = ringFr.map((f, j) =>
    angles.map(() => (j === 0 || j === rings ? f * R : f * R * (0.86 + rand() * 0.28))),
  );
  const at = (i: number, j: number): Pt => {
    const k = i % spokes;
    return [ix + Math.cos(angles[k]) * radius[j][k], iy + Math.sin(angles[k]) * radius[j][k]];
  };

  const shards: Shard[] = [];
  const diagonals: string[] = [];

  const addShard = (poly: Pt[], ring: number) => {
    // Skip pieces that don't overlap the name box at all.
    const xs = poly.map((p) => p[0]);
    const ys = poly.map((p) => p[1]);
    if (Math.max(...xs) < 0 || Math.min(...xs) > w || Math.max(...ys) < 0 || Math.min(...ys) > h) return;

    const cx = xs.reduce((a, b) => a + b, 0) / poly.length;
    const cy = ys.reduce((a, b) => a + b, 0) / poly.length;
    const vx = cx - ix;
    const vy = cy - iy;
    const len = Math.hypot(vx, vy) || 1;
    const inner = 1 - ring / rings; // 1 at the centre, ~0 at the edge

    const dist = 160 + inner * 380 + rand() * 260;
    shards.push({
      clip: `polygon(${poly.map(pct).join(", ")})`,
      ox: (cx / w) * 100,
      oy: (cy / h) * 100,
      dx: (vx / len) * dist,
      dy: (vy / len) * dist * 0.8 + 40 + rand() * 160 * (1 - inner), // outer pieces drop more
      dz: 60 + inner * 320 + rand() * 120, // fly toward the viewer
      rot: (rand() - 0.5) * (70 + inner * 140),
      rx: (rand() - 0.5) * 220,
      ry: (rand() - 0.5) * 220,
      delay: (ring / rings) * 0.16 + rand() * 0.03,
    });
  };

  for (let j = 0; j < rings; j++) {
    for (let i = 0; i < spokes; i++) {
      const a = at(i, j);
      const b = at(i + 1, j);
      const c = at(i + 1, j + 1);
      const d = at(i, j + 1);

      if (j === 0) {
        addShard([a, c, d], j); // centre ring: sharp triangles meeting at the impact
      } else if (rand() < 0.5) {
        // Split some cells along a diagonal for more irregular pieces.
        const flip = rand() < 0.5;
        if (flip) {
          addShard([a, b, c], j);
          addShard([a, c, d], j);
          diagonals.push(`M${a[0]},${a[1]}L${c[0]},${c[1]}`);
        } else {
          addShard([a, b, d], j);
          addShard([b, c, d], j);
          diagonals.push(`M${b[0]},${b[1]}L${d[0]},${d[1]}`);
        }
      } else {
        addShard([a, b, c, d], j);
      }
    }
  }

  // Crack lines, split so they can draw in stages.
  const radial = Array.from({ length: spokes }, (_, i) =>
    Array.from({ length: rings + 1 }, (_, j) => at(i, j))
      .map(([x, y], k) => `${k ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`)
      .join(""),
  );
  const ringPaths = Array.from({ length: rings - 1 }, (_, j) =>
    Array.from({ length: spokes + 1 }, (_, i) => at(i, j + 1))
      .map(([x, y], k) => `${k ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`)
      .join(""),
  );

  // Glass dust: tiny flecks sprayed from the impact.
  const dust: Dust[] = Array.from({ length: mobile ? 16 : 30 }, () => {
    const a = rand() * Math.PI * 2;
    const r = 120 + rand() * 520;
    return {
      size: 3 + rand() * 7,
      dx: Math.cos(a) * r,
      dy: Math.sin(a) * r * 0.75 + rand() * 120,
      rot: (rand() - 0.5) * 720,
      delay: rand() * 0.08,
      light: rand() < 0.5,
    };
  });

  return { shards, radial, ringPaths, diagonals, dust, ix, iy };
}

const DEFAULT_IMPACT: Pt = [0.5, 0.52];

const ShatterName = ({
  children,
  className,
  style,
  triggerId = "home",
  impact = DEFAULT_IMPACT,
  as: Tag = "h1",
  seed = 11,
}: Props) => {
  const [impactX, impactY] = impact;
  const root = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  // Measure the name box (re-runs when fonts load or the viewport changes).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((prev) =>
        prev && Math.abs(prev.w - width) < 1 && Math.abs(prev.h - height) < 1 ? prev : { w: width, h: height },
      );
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const data = useMemo(() => {
    if (!size || size.w === 0 || size.h === 0) return null;
    return buildGlass(size.w, size.h, [impactX, impactY], size.w < 640, seed);
  }, [size, impactX, impactY, seed]);

  useGSAP(
    () => {
      const el = root.current;
      if (!data || !el) return;

      // Resolve the section as an element: string selectors inside useGSAP are scoped to `root`.
      const section = document.getElementById(triggerId) ?? el;
      const q = gsap.utils.selector(el);
      const whole = q("[data-whole]");
      const shards = q("[data-shard]");
      const cracks = q("[data-cracks]");
      const radial = q("[data-crack-radial]");
      const ring = q("[data-crack-ring]");
      const flash = q("[data-flash]");
      const dust = q("[data-dust]");
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        /* Velocity "kick": 0 at rest → 1 on a fast flick, eased, decays when scrolling stops. */
        const kick = { v: 0 };
        const kickTo = gsap.quickTo(kick, "v", {
          duration: 0.45,
          ease: "power3.out",
          onUpdate: () => el.style.setProperty("--kick", kick.v.toFixed(3)),
        });
        let idle: ReturnType<typeof setTimeout> | undefined;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "center top", // fully shattered by the time half the hero has scrolled away
            scrub: 0.6,
            onUpdate: (self) => {
              kickTo(gsap.utils.clamp(0, 1, Math.abs(self.getVelocity()) / 3000));
              clearTimeout(idle);
              idle = setTimeout(() => kickTo(0), 120);
            },
          },
        });

        // 1. Cracks race out from the impact (stroke drawing via pathLength=1)
        tl.set(cracks, { opacity: 1 }, 0);
        tl.fromTo(radial, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.07, ease: "power2.out" }, 0);
        tl.fromTo(ring, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.07, ease: "power1.out" }, 0.04);

        // 2. Impact flash
        tl.fromTo(flash, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.03 }, 0.08);
        tl.to(flash, { opacity: 0, scale: 1.6, duration: 0.07 }, 0.11);

        // 3. Swap the real heading for the (identical) shards.
        //    opacity (not visibility) keeps the h1 readable by screen readers.
        tl.to(whole, { opacity: 0, duration: 0.001 }, 0.11);
        tl.fromTo(shards, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001 }, 0.11);
        tl.to(cracks, { opacity: 0, duration: 0.06 }, 0.13);

        // 4. Shards burst outward, inner ring first, tumbling toward the viewer
        shards.forEach((node, i) => {
          const s = data.shards[i];
          tl.to(
            node,
            {
              x: s.dx,
              y: s.dy,
              z: s.dz,
              rotation: s.rot,
              rotationX: s.rx,
              rotationY: s.ry,
              duration: 0.88 - s.delay,
              ease: "power3.out", // snap apart fast, then drift
            },
            0.12 + s.delay,
          );
          tl.to(node, { opacity: 0, duration: 0.28 }, 0.62 + s.delay);
        });

        // 5. Glass dust sprays out of the impact point
        dust.forEach((node, i) => {
          const d = data.dust[i];
          tl.fromTo(
            node,
            { x: 0, y: 0, scale: 0, opacity: 0 },
            { x: d.dx, y: d.dy, rotation: d.rot, scale: 1, opacity: 1, duration: 0.45, ease: "power3.out" },
            0.11 + d.delay,
          );
          tl.to(node, { opacity: 0, duration: 0.25 }, 0.4 + d.delay);
        });

        return () => clearTimeout(idle);
      });

      // Reduced motion: simple fade-out, no shattering.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.to(whole, {
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
        });
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [data, triggerId], revertOnUpdate: true },
  );

  return (
    // inline-block: the box hugs the text, so the impact point sits on the name itself
    <div ref={root} className="relative inline-block max-w-full" style={{ "--kick": 0 } as CSSProperties}>
      {/* The real heading: defines layout, readable by SEO and screen readers. */}
      <Tag data-whole className={className} style={style}>
        {children}
      </Tag>

      {data && size && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 perspective-[900px]"
          style={{ filter: "blur(calc(var(--kick) * 1.5px))" }}
        >
          {data.shards.map((s, i) => (
            <div
              key={i}
              data-shard
              className="invisible absolute inset-0 will-change-transform"
              style={{ clipPath: s.clip, transformOrigin: `${s.ox}% ${s.oy}%` }}
            >
              {/* Inner wrapper: extra push from scroll speed */}
              <div
                style={{
                  transform: `translate3d(calc(${(s.dx * 0.35).toFixed(1)}px * var(--kick)), calc(${(s.dy * 0.35).toFixed(1)}px * var(--kick)), 0)`,
                }}
              >
                <div className={className} style={style}>
                  {children}
                </div>
              </div>
            </div>
          ))}

          {/* Crack lines: radial spokes, then rings + diagonals */}
          <svg
            data-cracks
            className="absolute inset-0 h-full w-full overflow-visible opacity-0"
            viewBox={`0 0 ${size.w} ${size.h}`}
            preserveAspectRatio="none"
            style={{ filter: "drop-shadow(0 0 3px var(--aqua))" }}
          >
            <g fill="none" stroke="var(--aqua)" strokeLinecap="round" strokeLinejoin="round">
              {data.radial.map((d, i) => (
                <path key={`r${i}`} data-crack-radial d={d} pathLength={1} strokeDasharray="1 1" strokeWidth={1.2} />
              ))}
              {[...data.ringPaths, ...data.diagonals].map((d, i) => (
                <path
                  key={`g${i}`}
                  data-crack-ring
                  d={d}
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeWidth={0.8}
                  strokeOpacity={0.8}
                />
              ))}
            </g>
          </svg>

          {/* Impact flash */}
          <div
            data-flash
            className="absolute size-56 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
            style={{
              left: data.ix,
              top: data.iy,
              background:
                "radial-gradient(circle, rgb(255 255 255 / 0.9) 0%, color-mix(in srgb, var(--aqua) 45%, transparent) 25%, transparent 65%)",
            }}
          />

          {/* Glass dust */}
          {data.dust.map((d, i) => (
            <span
              key={`d${i}`}
              data-dust
              className="absolute opacity-0"
              style={{
                left: data.ix,
                top: data.iy,
                width: d.size,
                height: d.size,
                clipPath: "polygon(50% 0%, 100% 100%, 0% 70%)",
                background: d.light ? "rgb(255 255 255 / 0.85)" : "var(--aqua)",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ShatterName;
