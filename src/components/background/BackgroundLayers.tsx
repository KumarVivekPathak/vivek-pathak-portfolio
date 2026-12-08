import ParticleBackground from "./ParticleBackground";
import CursorSpotlight from "./CursorSupport";

const GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/* Shared blob styles: centred on their left/top point via the `translate`
 * property, so the drift keyframes (which use `transform`) compose with it. */
const BLOB =
  "absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px] md:blur-[120px] motion-safe:will-change-transform";

const BackgroundLayers = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    {/* 1 — Base */}
    <div className="absolute inset-0 bg-background" />

    {/* 1b — Centre glow: 3 soft, off-centre blobs (aqua + deep teal + blue).
        Static markup (server component), so the blur is never re-rendered. */}
    <div className="absolute inset-0">
      {/* Aqua core, slightly up-left of centre */}
      <div
        className={`${BLOB} left-[46%] top-[44%] h-72 w-96 opacity-90 md:h-120 md:w-2xl motion-safe:animate-glow-a`}
        style={{ background: "color-mix(in srgb, var(--aqua) 13%, transparent)" }}
      />
      {/* Deep teal, down-right */}
      <div
        className={`${BLOB} left-[58%] top-[58%] h-64 w-80 opacity-80 md:h-104 md:w-136 motion-safe:animate-glow-b`}
        style={{ background: "color-mix(in srgb, var(--aqua-deep) 14%, transparent)" }}
      />
      {/* Cool blue, left — keeps the glow from looking flat */}
      <div
        className={`${BLOB} left-[38%] top-[60%] h-52 w-64 opacity-70 md:h-88 md:w-md motion-safe:animate-glow-c`}
        style={{ background: "color-mix(in srgb, var(--grp-be) 10%, transparent)" }}
      />
    </div>

    {/* 2 — Particle network */}
    <ParticleBackground />

    {/* 3 — Vignette */}
    <div
      className="absolute inset-0"
      style={{
        background: [
          "radial-gradient(ellipse 55% 50% at 50% 50%, color-mix(in srgb, var(--background) 60%, transparent) 0%, color-mix(in srgb, var(--background) 30%, transparent) 50%, transparent 80%)",
          "radial-gradient(ellipse 120% 100% at 50% 50%, transparent 60%, color-mix(in srgb, var(--background) 70%, transparent) 100%)",
        ].join(", "),
      }}
    />

    {/* 4 — Cursor glow */}
    <CursorSpotlight />

    {/* 5 — Film grain */}
    <div
      className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
      style={{ backgroundImage: GRAIN_SVG, backgroundSize: "160px 160px" }}
    />
  </div>
);

export default BackgroundLayers;
