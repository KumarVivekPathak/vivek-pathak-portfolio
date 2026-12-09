"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import ContactStage from "@/components/contact/ContactStage";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const EXPO_OUT = "expo.out";

/** Section 04 — Contact: heading + the glass keyboard stage (components/contact/). */
const Contact = () => {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Heading: characters rise out of a line mask.
        SplitText.create("[data-split]", {
          type: "lines, words, chars",
          mask: "lines",
          autoSplit: true,
          onSplit: (split) =>
            gsap.from(split.chars, {
              yPercent: 110,
              duration: 1,
              ease: EXPO_OUT,
              stagger: 0.03,
              scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
            }),
        });

        gsap.from("[data-reveal-stage]", {
          opacity: 0,
          scale: 0.96,
          duration: 0.8,
          ease: EXPO_OUT,
          scrollTrigger: { trigger: "[data-reveal-stage]", start: "top 85%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="contact"
      className="relative scroll-mt-20 px-5 pt-26 pb-10 md:px-12 md:pt-37.5 md:pb-12"
    >
      <div className="mx-auto max-w-360">
        {/* Heading. The italic word gets a taller line box (leading) and a little right
            padding so the reveal's line masks don't clip the "g" tail or the italic overhang. */}
        <h2
          data-split
          className="mt-10 font-display font-bold tracking-[-0.01em] text-fg uppercase md:mt-14"
          style={{ fontSize: "clamp(42px, 6.6vw, 100px)", lineHeight: 1, wordSpacing: "0.12em" }}
        >
          Let&apos;s build{" "}
          <span className="pr-[0.08em] font-serif text-[1em] leading-[1.35] font-normal tracking-normal text-aqua normal-case italic">
            something
          </span>
        </h2>

        {/* 3D stage */}
        <div data-reveal-stage className="mt-10 md:mt-14">
          <ContactStage />
        </div>
      </div>
    </section>
  );
};

export default Contact;
