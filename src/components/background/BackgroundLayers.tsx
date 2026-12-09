import ParticleBackground from "./ParticleBackground";
import CursorSpotlight from "./CursorSupport";

const BackgroundLayers = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    {/* 1 — Base */}
    <div className="absolute inset-0 bg-background" />

    {/* 2 — Particle network */}
    <ParticleBackground />

    {/* 3 — Cursor glow */}
    <CursorSpotlight />

    {/* 4 — Film grain (static; see bg-grain in globals.css) */}
    <div className="absolute inset-0 bg-grain opacity-[0.035]" />
  </div>
);

export default BackgroundLayers;
