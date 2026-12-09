"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GAP, UNIT, type KeyDef } from "./keyLayout";
import type { KeyHeatController } from "./useKeyHeat";

/* ── Tuning ─────────────────────────────────────────────── */
export const GLASS = {
  // Deep-teal glass (default). Indigo alternative: color "#2A2470", attenuation "#2A2470", glow "#FF8A4C".
  color: "#0E3A40",
  attenuationColor: "#12B5A9",
  attenuationDistance: 0.8,
  thickness: 0.6,
  roughness: 0.12,
  ior: 1.45,
  glow: "#3EF0E0", // backlight + hot legend colour
};

export const KEY = {
  height: 0.42,
  radius: 0.09, // edge rounding
  taper: 0.07, // how much narrower the top is, per side
  dish: 0.03, // depth of the cylindrical dish on top
  pressDepth: 0.08,
  liftHeight: 0.035, // action keys on hover
  glowStrength: 4, // backlight brightness at heat 1 (above 1 → bloom)
};

const LEGEND_FONT = "/fonts/GeistMono-Medium.ttf";

/* ── Shared resources (one geometry per key width, one glass material) ── */
const geometryCache = new Map<number, THREE.BufferGeometry>();

/** Sculpted keycap: rounded edges, tapered sides, cylindrical dish on top. Bottom sits at y = 0. */
export function keycapGeometry(widthUnits: number) {
  const cached = geometryCache.get(widthUnits);
  if (cached) return cached;

  const W = widthUnits * UNIT - GAP;
  const D = UNIT - GAP;
  const { height: H, radius: r, taper, dish } = KEY;
  const box = new THREE.BoxGeometry(W, H, D, Math.max(10, Math.round(W * 14)), 6, 14);
  const pos = box.attributes.position;
  const v = new THREE.Vector3();
  const inner = new THREE.Vector3(W / 2 - r, H / 2 - r, D / 2 - r);

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    // Round the box: push points outside the inner box onto a sphere of radius r.
    const q = v.clone().clamp(inner.clone().negate(), inner);
    const n = v.clone().sub(q);
    if (n.lengthSq() > 0) v.copy(q.add(n.normalize().multiplyScalar(r)));

    // Taper: same absolute inset on every key width.
    const t = (v.y + H / 2) / H;
    v.x *= (W / 2 - taper * t) / (W / 2);
    v.z *= (D / 2 - taper * t) / (D / 2);

    // Dish: cylindrical scoop across the top, faded out towards the rounded edges.
    const top = THREE.MathUtils.clamp((v.y - (H / 2 - r)) / r, 0, 1);
    const nz = v.z / (D / 2 - taper);
    const edgeX = 1 - THREE.MathUtils.clamp((Math.abs(v.x) - (W / 2 - taper - r * 1.5)) / (r * 1.5), 0, 1);
    v.y -= dish * Math.max(0, 1 - nz * nz) * top * edgeX;

    v.y += H / 2;
    pos.setXYZ(i, v.x, v.y, v.z);
  }

  box.deleteAttribute("normal");
  box.deleteAttribute("uv");
  const geometry = mergeVertices(box, 1e-4);
  geometry.computeVertexNormals();
  box.dispose();
  geometryCache.set(widthUnits, geometry);
  return geometry;
}

let glassMaterial: THREE.MeshPhysicalMaterial | null = null;

export function sharedGlass() {
  glassMaterial ??= new THREE.MeshPhysicalMaterial({
    color: GLASS.color,
    transmission: 1,
    thickness: GLASS.thickness,
    roughness: GLASS.roughness,
    ior: GLASS.ior,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    attenuationColor: new THREE.Color(GLASS.attenuationColor),
    attenuationDistance: GLASS.attenuationDistance,
    metalness: 0,
    envMapIntensity: 1.4,
  });
  return glassMaterial;
}

const backlightGeometry = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

const REST_LEGEND = new THREE.Color("#E6F2F3").multiplyScalar(0.45); // faint off-white
const HOT_LEGEND = new THREE.Color("#F4FFFE").multiplyScalar(2.2); // near-white, blooms

type Props = {
  def: KeyDef;
  index: number;
  controller: KeyHeatController;
  /** Backlight colour (defaults to the glass glow colour). */
  tint?: string;
  /** Always-on glow, 0–1 (action keys). */
  baseGlow?: number;
  legendSize?: number;
  onPointerOver?: (e: ThreeEvent<PointerEvent>) => void;
  onPointerOut?: (e: ThreeEvent<PointerEvent>) => void;
  onPointerDown?: (e: ThreeEvent<PointerEvent>) => void;
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  children?: ReactNode;
};

/** One glass key. Heat (0–1) drives legend colour, backlight and press depth — mutated in useFrame. */
const Keycap = ({ def, index, controller, tint, baseGlow = 0, legendSize, onPointerOver, onPointerOut, onPointerDown, onClick, children }: Props) => {
  const group = useRef<THREE.Group>(null);
  const legend = useRef<THREE.Mesh & { color: THREE.Color }>(null);
  const light = useRef<THREE.MeshBasicMaterial>(null);

  const geometry = useMemo(() => keycapGeometry(def.w), [def.w]);
  const glow = useMemo(() => new THREE.Color(tint ?? GLASS.glow), [tint]);
  const legendColor = useMemo(() => new THREE.Color(), []);
  const W = def.w * UNIT - GAP;

  useFrame(() => {
    const heat = Math.max(controller.value(index), baseGlow);
    if (group.current) {
      group.current.position.y = controller.lift[index] * KEY.liftHeight - controller.press[index] * KEY.pressDepth;
    }
    if (light.current) {
      light.current.color.copy(glow).multiplyScalar(0.05 + heat * KEY.glowStrength);
    }
    if (legend.current) {
      // off-white → tint → near-white as heat rises
      if (heat < 0.6) legendColor.copy(REST_LEGEND).lerp(glow, heat / 0.6);
      else legendColor.copy(glow).lerp(HOT_LEGEND, (heat - 0.6) / 0.4);
      legend.current.color = legendColor;
    }
  });

  return (
    <group position={[def.x, 0, def.z]}>
      {/* Backlight under the key: seen through the glass, blooms when hot */}
      <mesh geometry={backlightGeometry} position={[0, 0.012, 0]} scale={[W * 0.82, 1, (UNIT - GAP) * 0.82]}>
        <meshBasicMaterial ref={light} toneMapped={false} />
      </mesh>

      <group ref={group}>
        <mesh
          geometry={geometry}
          material={sharedGlass()}
          onPointerOver={onPointerOver}
          onPointerOut={onPointerOut}
          onPointerDown={onPointerDown}
          onClick={onClick}
        />
        {def.label && (
          <Text
            ref={legend}
            font={LEGEND_FONT}
            fontSize={legendSize ?? (def.label.length > 2 ? 0.16 : def.label.length === 2 ? 0.2 : 0.26)}
            anchorX="center"
            anchorY="middle"
            position={[0, KEY.height - KEY.dish + 0.006, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            letterSpacing={0.04}
          >
            {def.label}
            <meshBasicMaterial toneMapped={false} />
          </Text>
        )}
        {children}
      </group>
    </group>
  );
};

export default Keycap;
