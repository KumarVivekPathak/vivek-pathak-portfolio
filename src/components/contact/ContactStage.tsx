"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import TerminalBar from "./TerminalBar";
import Toast from "./Toast";
import MobileContactStage, { MobileActionRows } from "./MobileContactStage";
import { ACTIONS, CONTACT, DESKTOP_KEYS, MOBILE_KEYS, type ActionId } from "./keyLayout";
import { HEAT, useKeyHeat, type TypedKey } from "./useKeyHeat";
import { useOpenMail } from "./useOpenMail";
import { playClick } from "./clickSound";

gsap.registerPlugin(ScrollTrigger);

/** Longest message kept from the terminal (sent as the email body on Enter). */
const MAX_MESSAGE = 500;

/** Static stand-in until the 3D scene is near the viewport / loaded. */
const StageFallback = () => (
  <div aria-hidden className="absolute inset-0 grid place-items-center overflow-hidden perspective-distant">
    <div className="grid w-[120%] rotate-x-40 grid-cols-12 gap-2 opacity-40">
      {Array.from({ length: 48 }, (_, i) => (
        <span key={i} className="aspect-square rounded-lg border border-line bg-surface" />
      ))}
    </div>
  </div>
);

const GlassKeyboard = dynamic(() => import("./GlassKeyboard"), { ssr: false, loading: StageFallback });

/* ── Environment checks (client only; null on the server → render the fallback) ── */
type Mode = "desktop" | "mobile";

const hasWebGL = () => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
};

let webgl: boolean | undefined;
const subscribeWide = (cb: () => void) => {
  const mql = window.matchMedia("(min-width: 768px)");
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
};
const getWebGL = () => (webgl ??= hasWebGL());
const getMode = (): Mode => (window.matchMedia("(min-width: 768px)").matches && getWebGL() ? "desktop" : "mobile");
const subscribeNever = () => () => {};

const subscribeReduced = (cb: () => void) => {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
};
const getReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** near = within ~200px (mount the scene); visible = actually on screen (run loops, listen to keys). */
function useViewport(ref: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const nearObs = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "200px" });
    const visObs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    nearObs.observe(el);
    visObs.observe(el);
    return () => {
      nearObs.disconnect();
      visObs.disconnect();
    };
  }, [ref]);

  return { near, visible };
}

const ContactStage = () => {
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const mode = useSyncExternalStore<Mode | null>(subscribeWide, getMode, () => null);
  const gl = useSyncExternalStore(subscribeNever, getWebGL, () => false);
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, () => false);
  const { near, visible } = useViewport(stage);

  // Terminal text. `intro` = it's the "let's talk" the intro typed (replaced as soon as the visitor types).
  const [term, setTerm] = useState({ text: "", intro: false });
  const termRef = useRef(term);
  const [hoverAction, setHoverAction] = useState<ActionId | null>(null);
  const { toast, visible: toastVisible, openMail } = useOpenMail();

  useEffect(() => {
    termRef.current = term;
  }, [term]);

  /** What the visitor typed (not the intro text), ready to use as an email body. */
  const typedMessage = () => (termRef.current.intro ? "" : termRef.current.text.trim());

  const onKey = useCallback(
    (key: TypedKey) => {
      if (key.type === "enter") {
        // Enter sends the typed text to the visitor's mail app as the email body.
        const message = typedMessage();
        if (message) openMail(message);
        setTerm({ text: "", intro: false });
        return;
      }
      setTerm((t) => {
        if (key.type === "backspace") return { text: t.intro ? "" : t.text.slice(0, -1), intro: false };
        return { text: t.intro ? key.char : (t.text + key.char).slice(0, MAX_MESSAGE), intro: false };
      });
    },
    [openMail],
  );

  const { controller, playIntro } = useKeyHeat({
    keys: mode === "mobile" && !gl ? MOBILE_KEYS : DESKTOP_KEYS,
    active: visible,
    reduced,
    onKey,
  });

  /** Phones: a tapped key presses and types its character. */
  const tapKey = (i: number) => {
    controller.tap(i);
    const [physical] = controller.keys[i].chars;
    if (physical) onKey(toTyped(physical));
  };

  // Soft click sound on every key press.
  useEffect(() => controller.onPress(playClick), [controller]);

  // Intro: L-E-T-'-S-␣-T-A-L-K when the section reaches "top 60%".
  useEffect(() => {
    const el = stage.current?.closest("section");
    if (!el || !mode) return;
    let cancel: (() => void) | undefined;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 60%",
      once: true,
      onEnter: () => {
        if (reduced) setTerm({ text: "let's talk", intro: true });
        else cancel = playIntro((text) => setTerm({ text, intro: true }));
      },
    });
    return () => {
      st.kill();
      cancel?.();
    };
  }, [mode, reduced, playIntro]);

  const onAction = useCallback(
    (action: ActionId) => {
      if (action === "mail") openMail(typedMessage() || undefined); // include anything already typed
      else window.open(CONTACT[action], "_blank", "noopener,noreferrer");
    },
    [openMail],
  );

  // 44px ring cursor over the action keys.
  const moveRing = (e: ReactPointerEvent) => {
    const el = ring.current;
    const box = stage.current?.getBoundingClientRect();
    if (!el || !box) return;
    el.style.transform = `translate3d(${e.clientX - box.left - 22}px, ${e.clientY - box.top - 22}px, 0)`;
  };

  // Hidden, focusable controls highlight the matching 3D key.
  const focusKey = (action: ActionId | null) => {
    controller.setFocused(action ? controller.indexOf(action) : -1);
  };

  const desktop = mode === "desktop";

  return (
    <div>
      <div
        ref={stage}
        onPointerMove={desktop ? moveRing : undefined}
        onPointerLeave={() => controller.hover(-1)}
        className={cn(
          "contact-stage relative h-95 overflow-hidden rounded-[28px] border border-line bg-bg md:h-150",
          desktop && hoverAction && "cursor-none",
        )}
      >
        {!mode || !near ? (
          <StageFallback />
        ) : desktop || gl ? (
          <div className="absolute inset-0">
            {/* Phones get the same keyboard and camera; the narrow stage just crops it to the centre. Tap to type. */}
            <GlassKeyboard
              keys={DESKTOP_KEYS}
              controller={controller}
              active={visible}
              reduced={reduced}
              onAction={onAction}
              onActionHover={setHoverAction}
              onTap={desktop ? undefined : tapKey}
            />
          </div>
        ) : (
          <MobileContactStage controller={controller} active={visible} onTap={tapKey} />
        )}

        {/* Overlay: terminal bar */}
        <div className="pointer-events-none absolute top-4 left-4 z-10 md:top-6 md:left-6">
          <TerminalBar
            text={term.text.length > HEAT.maxTyped ? `…${term.text.slice(-(HEAT.maxTyped - 1))}` : term.text}
          />
        </div>

        {/* Ring cursor */}
        <div
          ref={ring}
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-0 left-0 z-10 size-11 rounded-full border-[1.5px] transition-opacity duration-200",
            desktop && hoverAction ? "opacity-100" : "opacity-0",
          )}
          style={{ borderColor: hoverAction ? ACTIONS[hoverAction].color : "transparent" }}
        />

        <Toast toast={toast} visible={toastVisible} />

        {/* Real controls for keyboard / screen-reader users (desktop; mobile shows visible rows) */}
        {desktop && (
          <div className="sr-only">
            <button type="button" onClick={() => onAction("mail")} onFocus={() => focusKey("mail")} onBlur={() => focusKey(null)}>
              {ACTIONS.mail.srLabel}
            </button>
            {(["linkedin", "github"] as const).map((id) => (
              <a
                key={id}
                href={CONTACT[id]}
                target="_blank"
                rel="noopener noreferrer"
                onFocus={() => focusKey(id)}
                onBlur={() => focusKey(null)}
              >
                {ACTIONS[id].srLabel}
              </a>
            ))}
          </div>
        )}
      </div>

      {mode === "mobile" && <MobileActionRows onAction={onAction} />}
    </div>
  );
};

const toTyped = (key: string): TypedKey =>
  key === "backspace" ? { type: "backspace" } : key === "enter" ? { type: "enter" } : { type: "char", char: key };

export default ContactStage;
