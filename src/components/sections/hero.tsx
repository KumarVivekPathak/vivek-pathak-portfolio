import BackgroundLayers from "@/components/background/BackgroundLayers";

const Hero = () => {
  return (
    <section
      id="home"
      // relative + isolate: the particle background stays inside this section
      className="relative isolate flex min-h-screen scroll-mt-20 flex-col items-center justify-center overflow-hidden px-5 md:px-12"
    >
      <BackgroundLayers />
      Profile Page
    </section>
  );
};

export default Hero;
