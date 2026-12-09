/* Soft synthesized key click (no audio files). Created lazily on first use. */

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let lastAt = 0;

export function playClick() {
  if (typeof window === "undefined") return;
  const now = performance.now();
  if (now - lastAt < 35) return; // don't machine-gun during fast hover trails
  lastAt = now;

  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();

  if (!noise) {
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  }

  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = 0.9 + Math.random() * 0.25;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 2600 + Math.random() * 900;
  filter.Q.value = 1.4;

  const gain = ctx.createGain();
  gain.gain.value = 0.18;

  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
}
