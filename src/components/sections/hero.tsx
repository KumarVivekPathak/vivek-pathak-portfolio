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

        {/* Foreground: translates + tilts with the cursor (ParallaxStage moves [data-parallax]) */}
        <div data-parallax className="w-full">
          <div className="mx-auto max-w-7xl px-6">
            <p
              className={`${RISE} flex items-center gap-3 font-mono text-xs tracking-[0.3em] text-muted-foreground uppercase md:text-sm`}
            >
              <span aria-hidden className="size-1.5 rounded-full bg-aqua" />
              Hi, I&apos;m
            </p>

            {/* Load animation sits on a wrapper so it isn't copied onto every shard */}
            <div className={`${RISE} mt-6 delay-100`}>
              <ShatterName className="font-grotesk text-[clamp(64px,12vw,132px)] leading-[0.9] font-bold tracking-[-0.035em] text-white md:whitespace-nowrap">
                Vivek{" "}
                <span className="text-transparent [-webkit-text-stroke:1.5px_#00ffff]">Pathak</span>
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
