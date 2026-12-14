"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";
import Keycap, { GLASS } from "./Keycap";
import ActionKey from "./ActionKey";
import type { ActionId, KeyDef } from "./keyLayout";
import type { KeyHeatController } from "./useKeyHeat";

/* ── Tuning ─────────────────────────────────────────────── */
export const SCENE = {
  camera: [0, 4.6, 6.6] as const, // low and close, ~35° down
  lookAt: [0, 0, -0.55] as const,
  fov: 33,
  parallaxDeg: 2, // camera follows the mouse by ± this many degrees
  bloom: { intensity: 1.2, threshold: 1.05, radius: 0.7 }, // only hot keys pass the threshold
};

type Props = {
  keys: KeyDef[];
  controller: KeyHeatController;
  /** Section on screen: run the render loop. Off-screen the loop stops entirely. */
  active: boolean;
  reduced: boolean;
  onAction: (action: ActionId) => void;
  onActionHover: (action: ActionId | null) => void;
  /** Phones: a key was tapped (by index). Without it, keys warm on hover instead. */
  onTap?: (index: number) => void;
};

/** Advances key heat every frame and eases the camera after the mouse. */
const Rig = ({ controller, reduced }: { controller: KeyHeatController; reduced: boolean }) => {
  const camera = useThree((s) => s.camera);
  const target = useMemo(() => new THREE.Vector3(...SCENE.lookAt), []);
  const base = useMemo(() => new THREE.Vector3(...SCENE.camera).sub(target), [target]);
  const offset = useMemo(() => new THREE.Vector3(), []);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, "YXZ"), []);
  const look = useRef({ x: 0, y: 0 });

  useFrame((state, dt) => {
    controller.step(dt, true);

    const max = THREE.MathUtils.degToRad(reduced ? 0 : SCENE.parallaxDeg);
    const ease = 1 - Math.exp(-dt * 2.5);
    const l = look.current;
    l.x += (state.pointer.x * max - l.x) * ease;
    l.y += (state.pointer.y * max - l.y) * ease;

    euler.set(l.y * 0.8, -l.x, 0);
    offset.copy(base).applyEuler(euler);
    camera.position.copy(target).add(offset);
    camera.lookAt(target);
  });

  return null;
};

const KeyField = ({ keys, controller, onAction, onActionHover, onTap }: Omit<Props, "active" | "reduced">) => {
  const over = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    controller.hover(i);
  };
  const out = (i: number) => () => {
    if (controller.hovered === i) controller.hover(-1);
  };
  // Touch: there is no hover, so a tap presses and types the key.
  const down = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onTap?.(i);
  };

  return (
    <group>
      {/* Keyboard deck */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]}>
        <planeGeometry args={[40, 20]} />
        <meshStandardMaterial color="#030607" roughness={0.9} metalness={0} envMapIntensity={0.04} />
      </mesh>

      {keys.map((def, i) =>
        def.action ? (
          <ActionKey
            key={def.id}
            def={{ ...def, action: def.action }}
            index={i}
            controller={controller}
            onAction={onAction}
            onHoverChange={onActionHover}
          />
        ) : onTap ? (
          <Keycap key={def.id} def={def} index={i} controller={controller} onPointerDown={down(i)} />
        ) : (
          <Keycap key={def.id} def={def} index={i} controller={controller} onPointerOver={over(i)} onPointerOut={out(i)} />
        ),
      )}
    </group>
  );
};

/** Lightformer studio: no HDR download; long strips give the glass crisp edge highlights. */
const Studio = () => (
  <Environment resolution={256} frames={1}>
    <Lightformer form="rect" intensity={0.9} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[14, 3, 1]} />
    <Lightformer form="rect" intensity={0.9} position={[-6, 2, 3]} rotation-y={Math.PI / 2} scale={[8, 0.6, 1]} />
    <Lightformer form="rect" intensity={0.9} position={[6, 2, 3]} rotation-y={-Math.PI / 2} scale={[8, 0.6, 1]} />
    <Lightformer form="rect" intensity={1.1} color={GLASS.glow} position={[0, 1.5, -6]} scale={[16, 0.5, 1]} />
    <Lightformer form="ring" intensity={0.6} position={[3, 4, 6]} scale={2} />
  </Environment>
);

const GlassKeyboard = ({ keys, controller, active, reduced, onAction, onActionHover, onTap }: Props) => {
  // Release a pressed action key wherever the pointer goes up.
  useEffect(() => {
    const up = () => controller.setPointerDown(-1);
    window.addEventListener("pointerup", up);
    return () => window.removeEventListener("pointerup", up);
  }, [controller]);

  return (
    <Canvas
      aria-hidden
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [...SCENE.camera], fov: SCENE.fov, near: 0.1, far: 40 }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      // Touch: page scroll still works over the stage; no double-tap zoom while typing.
      style={onTap ? { touchAction: "manipulation" } : undefined}
      onPointerMissed={() => controller.hover(-1)}
    >
      <color attach="background" args={["#050809"]} />
      <fog attach="fog" args={["#050809", 8, 15]} />

      <Rig controller={controller} reduced={reduced} />
      <Studio />
      <ambientLight intensity={0.08} />
      {/* Aqua rim light from behind the field. Kept soft: its mirror highlight runs down the centre column
          and would otherwise bloom like a "hot" key. */}
      <directionalLight position={[0, 2, -8]} intensity={0.3} color={GLASS.glow} />

      <KeyField keys={keys} controller={controller} onAction={onAction} onActionHover={onActionHover} onTap={onTap} />

      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          intensity={SCENE.bloom.intensity}
          luminanceThreshold={SCENE.bloom.threshold}
          radius={SCENE.bloom.radius}
        />
      </EffectComposer>
    </Canvas>
  );
};

export default GlassKeyboard;
