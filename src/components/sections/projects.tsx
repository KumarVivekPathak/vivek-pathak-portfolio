"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { projects } from "@/data/projects";
import ProjectRow from "@/components/projects/ProjectRow";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const EXPO_OUT = "expo.out";

/** Section 03 — Selected work: one project per row, alternating sides, like engineering sheets. */
const ProjectsSection = () => {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Reduced motion: nothing is animated, so content simply shows.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const headTrigger = { trigger: root.current, start: "top 75%", once: true };
        gsap.from("[data-projects-label]", { opacity: 0, duration: 0.8, ease: EXPO_OUT, scrollTrigger: headTrigger });
        gsap.from("[data-projects-heading]", {
          opacity: 0,
          y: 24,
          duration: 1,
          ease: EXPO_OUT,
          delay: 0.1,
          scrollTrigger: headTrigger,
        });

        gsap.utils.toArray<HTMLElement>("[data-project-row]").forEach((row) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 80%", once: true } });
          tl.fromTo(
            row.querySelector("[data-project-media]"),
            { clipPath: "inset(0 0 100% 0)" },
            { clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: EXPO_OUT, clearProps: "clipPath" },
          ).from(
            row.querySelectorAll("[data-project-reveal]"),
            // clearProps hands transform/opacity back to CSS so the card's hover lift works.
            { opacity: 0, y: 20, duration: 0.8, ease: EXPO_OUT, stagger: 0.06, clearProps: "transform,opacity" },
            0.15,
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-20 bg-bg px-5 pt-24 pb-20 md:px-12 md:pt-28 md:pb-28"
    >
      <div className="mx-auto max-w-300">
        <h2
          id="projects-heading"
          data-projects-heading
          className="mb-12 font-display font-bold tracking-[-0.01em] text-fg uppercase md:mb-16"
          style={{ fontSize: "clamp(48px, 6.6vw, 100px)", lineHeight: 0.9, wordSpacing: "0.1em" }}
        >
          Selected{" "}
          <span className="pr-[0.08em] font-serif text-[1.05em] leading-[1.2] font-normal tracking-normal text-aqua normal-case italic">
            work
          </span>
        </h2>

        <div className="flex flex-col gap-16 md:gap-24">
          {projects.map((p, i) => (
            <ProjectRow key={p.id} project={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
