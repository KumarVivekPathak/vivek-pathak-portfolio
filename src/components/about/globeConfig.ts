/**
 * Skills globe — every tuning knob in one place.
 * World units: the globe radius is RADIUS, the camera sits on +Z looking at the origin.
 */
const RADIUS = 2.5; // dotted sphere radius — change only this; pins & chips follow

export const GLOBE = {
  /* Size & framing */
  radius: RADIUS,
  markerRadius: RADIUS * 1.09, // where chips sit, just off the surface (pins sit on it, stems join the two)
  pinSize: RADIUS * 0.014, // radius of the dot where each stem meets the globe
  fov: 40,
  offsetY: 0.2, // vertical shift of the globe in the stage
  offsetYMobile: 0.42,
  cameraZ: 10, // bigger = smaller globe in the stage
  cameraZMobile: 10,

  /* Dots */
  dots: 1600,
  dotsMobile: 700,
  dotSize: 0.03, // world units
  dotOpacity: 0.4,

  /* Rotation */
  axialTiltDeg: 23.5,
  idleSpeed: 0.4, // rad/s around the tilted axis (only while the pointer is outside the stage)
  idleResumeDelay: 2, // s after the last drag before the idle spin eases back in
  followSpeed: 1.2, // rad/s when the pointer is at the stage edge — the globe turns toward it
  followDeadZone: 0.12, // pointer distance from centre (0..1) where the globe stays still
  followEase: 3, // how quickly the spin catches up with the pointer (higher = snappier)
  dragSpeed: 1, // radians per stage-height of drag × π (1 = drag full height → 180°)
  damping: 3.2, // inertia decay per second (higher = stops sooner)
  maxSpin: 6, // rad/s cap on release velocity
  selectDuration: 0.9, // s — slerp to bring a selected skill to the front

  /* Chips */
  chipHeight: 0.4, // world height of the pill (glow padding is added on top)
  chipScaleMobile: 0.85,
  chipHoverScale: 1.15,
  backOpacity: 0.15, // far-side chips
  backScale: 0.8,

  /* Intro */
  introDots: 2, // s — dots scale in from the centre
  introChipsDelay: 0.6, // s — chips start popping out
  introChipStagger: 0.02, // s between chips
  introChipDuration: 0.5,
} as const;

export const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const backOut = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
