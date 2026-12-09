/**
 * Skills globe — every tuning knob in one place.
 * World units: the globe radius is 1.6, the camera sits on +Z looking at the origin.
 */
export const GLOBE = {
  /* Size & framing */
  radius: 1.6, // dotted sphere radius
  markerRadius: 1.75, // where chips sit (pins sit on the surface, stems join the two)
  fov: 35,
  offsetY: 0.3, // lift the globe so the detail pill has room below it
  offsetYMobile: 0.42,
  cameraZ: 9.6, // bigger = smaller globe in the stage
  cameraZMobile: 9.9,

  /* Dots */
  dots: 1600,
  dotsMobile: 700,
  dotSize: 0.012, // world units
  dotOpacity: 0.35,

  /* Rotation */
  axialTiltDeg: 23.5,
  idleSpeed: 0.08, // rad/s around the tilted axis
  idleResumeDelay: 2, // s after the last drag before the idle spin eases back in
  dragSpeed: 1, // radians per stage-height of drag × π (1 = drag full height → 180°)
  damping: 3.2, // inertia decay per second (higher = stops sooner)
  maxSpin: 6, // rad/s cap on release velocity
  hoverTiltDeg: 4, // lean toward the pointer while it's over the stage
  selectDuration: 0.9, // s — slerp to bring a selected skill to the front

  /* Chips */
  chipHeight: 0.26, // world height of the pill (glow padding is added on top)
  chipScaleMobile: 0.85,
  chipHoverScale: 1.15,
  backOpacity: 0.15, // far-side chips
  backScale: 0.8,

  /* Intro */
  introDots: 1.2, // s — dots scale in from the centre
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
