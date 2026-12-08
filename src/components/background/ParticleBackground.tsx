"use client";
import { memo, useMemo, useSyncExternalStore } from "react";
import Particles, { ParticlesProvider } from "@tsparticles/react";
import type { Engine, ISourceOptions } from "@tsparticles/engine";
const TUNING = {
  speed: { desktop: 3, mobile: 2 },
  size: { min: 2, max: 4 },
  hoverSize: 10, // radius particles grow to under the cursor
  hoverOpacity: 2, // their brightness there (0–1)
  hoverLinkOpacity: 0.7, // brightness of links near the cursor (0–1)
} as const;


export const HOVER_RADIUS = 150;

const initEngine = async (engine: Engine): Promise<void> => {
  const { loadSlim } = await import("@tsparticles/slim");
  await loadSlim(engine);
};

const useMediaQuery = (query: string): boolean =>
  useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );

const useThemeAqua = (): string =>
  useSyncExternalStore(
    () => () => {},
    () =>
      getComputedStyle(document.documentElement).getPropertyValue("--aqua").trim() ||
      "#3ef0e0",
    () => "#3ef0e0",
  );

type ProfileInput = { aqua: string; mobile: boolean; reducedMotion: boolean };

const buildOptions = ({ aqua, mobile, reducedMotion }: ProfileInput): ISourceOptions => {
  const animate = !reducedMotion;
  const interactive = animate && !mobile;

  return {
    fullScreen: { enable: false },
    background: { color: "transparent" },
    fpsLimit: mobile ? 40 : 60,
    detectRetina: true,
    pauseOnBlur: true,
    pauseOnOutsideViewport: true,

    particles: {
      number: { value: mobile ? 60 : 160, density: { enable: false } },
      paint: { color: { value: aqua } },
      shape: { type: "circle" },

      size: { value: { min: TUNING.size.min, max: TUNING.size.max } },
      opacity: {
        value: { min: 0.25, max: 0.8 },
        animation: {
          enable: animate,
          speed: 0.35,
          sync: false,
          startValue: "random",
        },
      },

      links: {
        enable: true,
        color: aqua,
        distance: mobile ? 100 : 130,
        opacity: mobile ? 0.16 : 0.22,
        width: 0.8,
        frequency: 1,
        triangles: { enable: false },
      },

      move: {
        enable: animate,
        speed: mobile ? TUNING.speed.mobile : TUNING.speed.desktop,
        direction: "none",
        random: true,
        straight: false,
        outModes: { default: "out" },
      },
    },

    interactivity: {
      // The canvas sits under pointer-events: none, so listen on window.
      detectsOn: "window",
      events: {
        // bubble = grow + brighten particles near the cursor (they stay put).
        // grab   = brighten the links around the cursor.
        onHover: { enable: interactive, mode: ["bubble", "grab"] },
        onClick: { enable: false },
      },
      modes: {
        bubble: {
          distance: HOVER_RADIUS,
          size: TUNING.hoverSize,
          opacity: TUNING.hoverOpacity,
          color: aqua, // stay aqua (no white flash)
          duration: 0.4,
        },
        grab: {
          distance: HOVER_RADIUS,
          links: { opacity: TUNING.hoverLinkOpacity, color: aqua },
        },
      },
    },
  };
};

const ParticleCanvas = memo(function ParticleCanvas() {
  const mobile = useMediaQuery("(max-width: 767px), (pointer: coarse)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const aqua = useThemeAqua();

  const options = useMemo(
    () => buildOptions({ aqua, mobile, reducedMotion }),
    [aqua, mobile, reducedMotion],
  );

  return <Particles id="bg-particles" options={options} className="absolute inset-0" />;
});

/** Full-viewport aqua particle network. Renders nothing until the engine is ready. */
const ParticleBackground = () => (
  <ParticlesProvider init={initEngine}>
    <ParticleCanvas />
  </ParticlesProvider>
);

export default ParticleBackground;