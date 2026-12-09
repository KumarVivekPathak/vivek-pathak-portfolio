import BackgroundLayers from "@/components/background/BackgroundLayers";
import ParallaxStage from "@/components/background/ParallaxStage";
import LiveClock from "@/components/LiveClock";
import ShatterName from "@/components/background/ShatterName";

/* Fade + slide up on load, staggered via delay-*. Off under reduced motion. */
const RISE =
  "animate-in fade-in slide-in-from-bottom-4 duration-700 ease-expo-out fill-mode-both motion-reduce:animate-none";

const Hero = () => {
  return (
    <section
      id="home"
      // relative + isolate: the particle background stays inside this section
      className="relative isolate flex min-h-screen scroll-mt-20 flex-col overflow-hidden"
    >
      <ParallaxStage className="relative flex min-h-screen w-full flex-1 flex-col justify-center">
        <BackgroundLayers />

        {/* Status pill: top-left, below the navbar (h-20), aligned with its padding */}
        <div className="absolute inset-x-0 top-24">
          <div className="mx-auto max-w-7xl px-6">
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-background/60 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase backdrop-blur-sm md:text-[11px]">
              <span aria-hidden className="relative flex size-1.5">
                <span className="absolute inset-0 rounded-full bg-aqua opacity-75 motion-safe:animate-ping" />
                <span className="relative size-1.5 rounded-full bg-aqua" />
              </span>
              <span>New Delhi</span>
              <span aria-hidden className="text-line">·</span>
              <LiveClock />
            </p>
          </div>
        </div>

        {/* Foreground: translates + tilts with the cursor */}
        <div className="parallax-fg w-full">
          <div className="mx-auto max-w-7xl px-6">
            <p
              className={`${RISE} flex items-center gap-3 font-mono text-xs tracking-[0.3em] text-muted-foreground uppercase md:text-sm`}
            >
              <span aria-hidden className="size-1.5 rounded-full bg-aqua" />
              Hi, I&apos;m
            </p>

            {/* Load animation sits on a wrapper so it isn't copied onto every shard */}
            <div className={`${RISE} mt-6 delay-100`}>
              <ShatterName
                className="font-bold text-white md:whitespace-nowrap"
                style={{
                  // next/font serves Space Grotesk under a generated name; the variable points to it
                  fontFamily: "var(--font-space-grotesk), 'Space Grotesk', sans-serif",
                  fontSize: "clamp(64px, 12vw, 132px)",
                  lineHeight: 0.9,
                  letterSpacing: "-0.035em",
                }}
              >
                Vivek{" "}
                <span style={{ WebkitTextStroke: "1.5px #00FFFF", color: "transparent" }}>
                  Pathak
                </span>
              </ShatterName>
            </div>

            <div className={`${RISE} mt-5 delay-200 md:mt-8`}>
              <ShatterName
                as="p"
                seed={29}
                impact={[0.35, 0.5]}
                className="text-[clamp(28px,4.2vw,52px)] leading-none"
              >
                <span className="font-sans font-medium text-white">A full stack</span>{" "}
                <span className="font-serif text-[1.18em] tracking-[-0.01em] text-aqua italic">
                  developer
                </span>
              </ShatterName>
            </div>
          </div>
        </div>
      </ParallaxStage>
    </section>
  );
};

export default Hero;
