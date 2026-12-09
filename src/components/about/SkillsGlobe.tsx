"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SKILL_GROUPS, type Skill } from "@/data/skills";
import { GLOBE, clamp01, expoOut } from "./globeConfig";
import GlobeBody from "./GlobeBody";
import SkillMarker from "./SkillMarker";
import SkillArcs from "./SkillArcs";
import { fibonacciSphere } from "./lib/fibonacciSphere";
import { createChipTextures, monoFamily, type ChipTextures } from "./lib/chipTexture";
import type { SkillIconMap } from "./lib/skillIcons";

export type SkillsGlobeProps = {
  skills: Skill[];
  icons: SkillIconMap;
  relations: Map<string, string[]>;
  /** Highlighted skill (hover on a chip, ticker item or focused button). */
  hotId: string | null;
  selectedId: string | null;
  /** Section on screen → render loop runs; off-screen it stops entirely. */
  active: boolean;
  reduced: boolean;
  mobile: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
};

/** Mutable rotation state shared by the DOM drag handlers and the frame loop. */
type Rig = {
  q: THREE.Quaternion; // globe orientation (includes the axial tilt)
  velocity: THREE.Vector3; // world-space angular velocity: axis × rad/s
  dragging: boolean;
  moved: boolean;
  lastX: number;
  lastY: number;
  lastT: number;
  idleBlend: number; // 0..1, eases the idle spin back in
  sinceInteraction: number; // s
  slerp: { from: THREE.Quaternion; to: THREE.Quaternion; t: number } | null;
  pointer: { x: number; y: number; inside: boolean };
};

const createRig = (): Rig => ({
  q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(GLOBE.axialTiltDeg)),
  velocity: new THREE.Vector3(),
  dragging: false,
  moved: false,
  lastX: 0,
  lastY: 0,
  lastT: 0,
  idleBlend: 1,
  sinceInteraction: Infinity,
  slerp: null,
  pointer: { x: 0, y: 0, inside: false },
});

const TILT_AXIS = new THREE.Vector3(0, 1, 0).applyAxisAngle(
  new THREE.Vector3(0, 0, 1),
  THREE.MathUtils.degToRad(GLOBE.axialTiltDeg),
);
const FRONT = new THREE.Vector3(0, 0, 1);
const _q = new THREE.Quaternion();
const _v = new THREE.Vector3();

/** Frame loop: inertia, idle spin, selection slerp, pointer lean, intro clock. */
const Controller = ({
  rigRef,
  spinRef,
  leanRef,
  introRef,
  introTimeRef,
  reduced,
  paused,
}: {
  rigRef: React.RefObject<Rig>;
  spinRef: React.RefObject<THREE.Group | null>;
  leanRef: React.RefObject<THREE.Group | null>;
  introRef: React.RefObject<number>;
  introTimeRef: React.RefObject<number>;
  reduced: boolean;
  paused: boolean;
}) => {
  useFrame((_, rawDt) => {
    const rig = rigRef.current;
    const dt = Math.min(rawDt, 1 / 20); // the loop pauses off-screen; don't jump on resume

    // Intro clock.
    introTimeRef.current = reduced ? Infinity : introTimeRef.current + dt;
    introRef.current = reduced ? 1 : expoOut(clamp01(introTimeRef.current / GLOBE.introDots));

    rig.sinceInteraction += dt;

    if (rig.slerp) {
      const s = rig.slerp;
      s.t += dt / GLOBE.selectDuration;
      rig.q.slerpQuaternions(s.from, s.to, expoOut(clamp01(s.t)));
      if (s.t >= 1) rig.slerp = null;
    } else if (!rig.dragging) {
      // Inertia.
      const speed = rig.velocity.length();
      if (speed > 1e-4) {
        _q.setFromAxisAngle(_v.copy(rig.velocity).divideScalar(speed), speed * dt);
        rig.q.premultiply(_q);
        rig.velocity.multiplyScalar(Math.exp(-GLOBE.damping * dt));
      }
      // Idle spin around the tilted axis.
      const wantIdle = !reduced && !paused && rig.sinceInteraction > GLOBE.idleResumeDelay ? 1 : 0;
      rig.idleBlend = THREE.MathUtils.damp(rig.idleBlend, wantIdle, 1.5, dt);
      if (rig.idleBlend > 1e-3) rig.q.premultiply(_q.setFromAxisAngle(TILT_AXIS, GLOBE.idleSpeed * rig.idleBlend * dt));
    }
    rig.q.normalize();
    spinRef.current?.quaternion.copy(rig.q);

    // Lean toward the pointer (±hoverTiltDeg).
    const max = reduced ? 0 : THREE.MathUtils.degToRad(GLOBE.hoverTiltDeg);
    const tx = rig.pointer.inside ? -rig.pointer.y * max : 0;
    const ty = rig.pointer.inside ? rig.pointer.x * max : 0;
    const l = leanRef.current;
    if (l) {
      l.rotation.x = THREE.MathUtils.damp(l.rotation.x, tx, 4, dt);
      l.rotation.y = THREE.MathUtils.damp(l.rotation.y, ty, 4, dt);
    }
  });
  return null;
};

/** Chip textures need the Geist Mono webfont, so they're drawn once fonts are ready. */
function useChipTextures(skills: Skill[], icons: SkillIconMap) {
  const [textures, setTextures] = useState<Map<string, ChipTextures> | null>(null);
  useEffect(() => {
    let cancelled = false;
    let made: Map<string, ChipTextures> | null = null;
    const family = monoFamily();
    document.fonts
      .load(`500 13px ${family}`)
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        made = new Map(skills.map((s) => [s.id, createChipTextures(s, icons[s.id] ?? null, family)]));
        setTextures(made);
      });
    return () => {
      cancelled = true;
      made?.forEach((t) => {
        t.idle.dispose();
        t.hot.dispose();
      });
    };
  }, [skills, icons]);
  return textures;
}

const SkillsGlobe = ({
  skills,
  icons,
  relations,
  hotId,
  selectedId,
  active,
  reduced,
  mobile,
  onHover,
  onSelect,
}: SkillsGlobeProps) => {
  const wrapper = useRef<HTMLDivElement>(null);
  const spinRef = useRef<THREE.Group>(null);
  const leanRef = useRef<THREE.Group>(null);
  const introRef = useRef(0);
  const introTimeRef = useRef(0);
  const draggingRef = useRef(false);
  const rigRef = useRef<Rig>(createRig());

  const textures = useChipTextures(skills, icons);


  const normals = useMemo(() => {
    const pts = fibonacciSphere(skills.length, 1);
    return new Map(skills.map((s, i) => [s.id, new THREE.Vector3(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2])]));
  }, [skills]);

  // Bring the selected skill to the front-centre.
  useEffect(() => {
    if (!selectedId) return;
    const n = normals.get(selectedId);
    if (!n) return;
    const rig = rigRef.current;
    const worldDir = n.clone().applyQuaternion(rig.q);
    const to = new THREE.Quaternion().setFromUnitVectors(worldDir, FRONT).multiply(rig.q).normalize();
    rig.velocity.set(0, 0, 0);
    if (reduced) {
      rig.q.copy(to);
      rig.slerp = null;
    } else {
      rig.slerp = { from: rig.q.clone(), to, t: 0 };
    }
  }, [selectedId, normals, reduced]);

  /* ── Drag: trackball rotation around the axis perpendicular to the drag ── */
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const rig = rigRef.current;
    rig.dragging = true;
    rig.moved = false;
    rig.lastX = e.clientX;
    rig.lastY = e.clientY;
    rig.lastT = performance.now();
    rig.velocity.set(0, 0, 0);
    rig.slerp = null;
    rig.sinceInteraction = 0;
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rig = rigRef.current;
    const box = wrapper.current?.getBoundingClientRect();
    if (box) {
      rig.pointer.x = ((e.clientX - box.left) / box.width) * 2 - 1;
      rig.pointer.y = -(((e.clientY - box.top) / box.height) * 2 - 1);
      rig.pointer.inside = true;
    }
    if (!rig.dragging || !box) return;

    const dx = e.clientX - rig.lastX;
    const dy = e.clientY - rig.lastY;
    if (!rig.moved && Math.hypot(dx, dy) < 4) return; // still a click
    if (!rig.moved) {
      rig.moved = true;
      draggingRef.current = true;
      wrapper.current?.setPointerCapture(e.pointerId);
      onHover(null);
    }

    const now = performance.now();
    const dtMs = Math.max(1, now - rig.lastT);
    rig.lastX = e.clientX;
    rig.lastY = e.clientY;
    rig.lastT = now;

    const dist = Math.hypot(dx, dy);
    if (dist === 0) return;
    const angle = (dist / box.height) * Math.PI * GLOBE.dragSpeed;
    _v.set(dy / dist, dx / dist, 0); // screen drag → world axis (camera looks down −Z)
    rig.q.premultiply(_q.setFromAxisAngle(_v, angle));

    if (!reduced) {
      // Smoothed release velocity (rad/s), capped.
      const target = _v.clone().multiplyScalar(Math.min(GLOBE.maxSpin, angle / (dtMs / 1000)));
      rig.velocity.lerp(target, 0.5);
    }
    rig.sinceInteraction = 0;
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rig = rigRef.current;
    if (!rig.dragging) return;
    rig.dragging = false;
    // Released after holding still → no fling.
    if (performance.now() - rig.lastT > 80 || reduced) rig.velocity.set(0, 0, 0);
    if (wrapper.current?.hasPointerCapture(e.pointerId)) wrapper.current.releasePointerCapture(e.pointerId);
    rig.sinceInteraction = 0;
    // Let this pointerup's click see `dragging` before clearing it.
    requestAnimationFrame(() => (draggingRef.current = false));
  };

  const hotColor = (id: string | null) => {
    const s = id ? skills.find((k) => k.id === id) : undefined;
    return s ? SKILL_GROUPS[s.group].color : "#3EF0E0";
  };
  const arcId = hotId ?? selectedId;
  const chipScale = mobile ? GLOBE.chipScaleMobile : 1;

  return (
    <div
      ref={wrapper}
      aria-hidden
      className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={() => (rigRef.current.pointer.inside = false)}
    >
      <Canvas
        dpr={[1, 2]}
        frameloop={active ? "always" : "never"}
        camera={{ fov: GLOBE.fov, position: [0, 0, mobile ? GLOBE.cameraZMobile : GLOBE.cameraZ], near: 0.1, far: 50 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        style={{ touchAction: "pan-y" }}
        onPointerMissed={() => {
          if (!draggingRef.current && !rigRef.current.moved) onSelect(null);
        }}
      >
        <Controller
          rigRef={rigRef}
          spinRef={spinRef}
          leanRef={leanRef}
          introRef={introRef}
          introTimeRef={introTimeRef}
          reduced={reduced}
          paused={!!selectedId}
        />
        <group position={[0, mobile ? GLOBE.offsetYMobile : GLOBE.offsetY, 0]}>
        <group ref={leanRef}>
          <group ref={spinRef}>
            <GlobeBody dotCount={mobile ? GLOBE.dotsMobile : GLOBE.dots} introRef={introRef} />
            <SkillArcs activeId={arcId} color={hotColor(arcId)} relations={relations} normals={normals} reduced={reduced} />
            {textures &&
              skills.map((s, i) => {
                const t = textures.get(s.id);
                const n = normals.get(s.id);
                if (!t || !n) return null;
                return (
                  <SkillMarker
                    key={s.id}
                    skill={s}
                    index={i}
                    normal={n}
                    textures={t}
                    hot={hotId === s.id}
                    selected={selectedId === s.id}
                    chipScale={chipScale}
                    introTimeRef={introTimeRef}
                    draggingRef={draggingRef}
                    onHover={onHover}
                    onSelect={(id) => onSelect(id)}
                  />
                );
              })}
          </group>
        </group>
        </group>
      </Canvas>
    </div>
  );
};

export default SkillsGlobe;
