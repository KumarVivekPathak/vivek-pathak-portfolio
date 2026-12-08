import ParticleBackground from "./ParticleBackground";
import CursorSpotlight from "./CursorSupport";

const GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const BackgroundLayers = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    
    <div className="absolute inset-0 bg-background" />

   
    <ParticleBackground />

    <div
      className="absolute inset-0"
      style={{
        background: [
          "radial-gradient(ellipse 55% 50% at 50% 50%, color-mix(in srgb, var(--background) 60%, transparent) 0%, color-mix(in srgb, var(--background) 30%, transparent) 50%, transparent 80%)",
          "radial-gradient(ellipse 120% 100% at 50% 50%, transparent 60%, color-mix(in srgb, var(--background) 70%, transparent) 100%)",
        ].join(", "),
      }}
    />

    <CursorSpotlight />

    <div
      className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
      style={{ backgroundImage: GRAIN_SVG, backgroundSize: "160px 160px" }}
    />
  </div>
);

export default BackgroundLayers;