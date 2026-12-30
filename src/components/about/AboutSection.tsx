"use client";

import {
  Fragment,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import GlobeStage from "./GlobeStage";
import SkillsTicker from "./SkillsTicker";
import type { SkillIconMap } from "./lib/skillIcons";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const ABOUT_COPY = {
  paragraphs: [
    "I'm a **Full Stack Developer** and **Team Lead** who builds **AI Agents** and turns ideas into production systems, owning the architecture, code, infrastructure and the team that ships it.",
    "I lead the development of **Occult Yogis**, a customer platform for Vastu Products, and **Unicore**, an internal operations suite, along with the teams behind them. I also run the **DevOps**: **Linux** servers, **Docker** deployments, and **AWS** and **DigitalOcean** infrastructure.",
    "My **AI Agents** and **intelligent automations** take over repetitive work, from a mail agent that handles email to complete business workflows built with **n8n** and related tools.",
    "Along the way I've shipped an agritech app for farmers, a canvas-based Vastu floor-plan tool and a platform serving **50K+ users**, using **React**, **Next.js**, **React Native**, **Laravel**, **Node.js** and **Go**. Have a hard problem? [Let's talk](#contact).",
  ],
};

declare global {
  interface Window {
    lenis?: {
      scrollTo: (
        target: string | HTMLElement,
        options?: Record<string, unknown>,
      ) => void;
    };
  }
}

/** Smooth-scroll with the global Lenis instance when there is one, else native smooth scroll. */
const scrollToHash = (e: MouseEvent<HTMLAnchorElement>, hash: string) => {
  const target = document.querySelector<HTMLElement>(hash);
  if (!target) return;
  e.preventDefault();
  if (window.lenis) window.lenis.scrollTo(target, { offset: -80 });
  else
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  history.replaceState(null, "", hash);
};

/** Tiny formatter for ABOUT_COPY: **bold** and [link](#hash). */
function renderCopy(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(#[^)]+\))/g).map((part, i) => {
    const bold = part.match(/^\*\*(.+)\*\*$/);
    if (bold)
      return (
        <strong key={i} className="font-normal text-fg">
          {bold[1]}
        </strong>
      );
    const link = part.match(/^\[(.+)\]\((#.+)\)$/);
    if (link)
      return (
        <a
          key={i}
          href={link[2]}
          onClick={(e) => scrollToHash(e, link[2])}
          className="text-aqua underline decoration-aqua/50 underline-offset-4 transition-colors hover:decoration-aqua"
        >
          {link[1]}
        </a>
      );
    return <Fragment key={i}>{part}</Fragment>;
  });
}

const EXPO_OUT = "expo.out";

/** Section 02 — About: copy on the left, the skills globe on the right, ticker underneath. */
const AboutSection = ({ icons }: { icons: SkillIconMap }) => {
  const root = useRef<HTMLElement>(null);
  const [tickerHoverId, setTickerHoverId] = useState<string | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = { trigger: root.current, start: "top 75%", once: true };

        SplitText.create("[data-about-heading]", {
          type: "lines, words, chars",
          mask: "lines",
          autoSplit: true,
          onSplit: (split) =>
            gsap.from(split.chars, {
              yPercent: 110,
              duration: 1.1,
              ease: EXPO_OUT,
              stagger: 0.035,
              scrollTrigger: trigger,
            }),
        });

        gsap.from("[data-about-copy]", {
          opacity: 0,
          y: 24,
          duration: 1,
          ease: EXPO_OUT,
          stagger: 0.08,
          delay: 0.2,
          scrollTrigger: trigger,
        });

        gsap.from("[data-about-stage]", {
          opacity: 0,
          scale: 0.96,
          duration: 0.8,
          ease: EXPO_OUT,
          scrollTrigger: {
            trigger: "[data-about-stage]",
            start: "top 85%",
            once: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-heading"
      className="relative isolate scroll-mt-20 overflow-hidden bg-bg pt-26 pb-16 md:pt-35 md:pb-25"
    >
      {/* Film grain (same as the hero) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-[0.035]"
      />

      <div className="mx-auto max-w-360 px-5 md:px-12">
        <div className="mt-12 grid items-center gap-12 md:mt-16 lg:grid-cols-[45fr_55fr] lg:gap-18">
          {/* Left: copy */}
          <div>
            <h2
              id="about-heading"
              data-about-heading
              className="font-display font-bold tracking-[-0.01em] text-fg uppercase"
              style={{
                fontSize: "clamp(48px, 6.4vw, 96px)",
                lineHeight: 0.9,
                wordSpacing: "0.1em",
              }}
            >
              About{" "}
              <span className="pr-[0.08em] font-serif text-[1.05em] leading-[1.2] font-normal tracking-normal text-aqua normal-case italic">
                me
              </span>
            </h2>

            <div className="mt-8 max-w-140 space-y-5 text-base leading-[1.65] text-muted-foreground md:mt-10 md:text-[17px]">
              {ABOUT_COPY.paragraphs.map((p, i) => (
                <p key={i} data-about-copy>
                  {renderCopy(p)}
                </p>
              ))}
            </div>
          </div>

          {/* Right: globe stage */}
          <div data-about-stage>
            <GlobeStage icons={icons} externalHoverId={tickerHoverId} />
          </div>
        </div>
      </div>

      {/* Ticker — full width */}
      <div className="mt-16 md:mt-24">
        <SkillsTicker onHover={setTickerHoverId} />
      </div>
    </section>
  );
};

export default AboutSection;
