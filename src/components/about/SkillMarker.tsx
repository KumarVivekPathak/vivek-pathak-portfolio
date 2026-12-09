"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import * as THREE from "three";
import { SKILL_GROUPS, type Skill } from "@/data/skills";
import { GLOBE, backOut, clamp01 } from "./globeConfig";
import { CHIP_HEIGHT_RATIO, type ChipTextures } from "./lib/chipTexture";

/* Shared across every marker. */
const PLANE = new THREE.PlaneGeometry(1, 1);
const PIN = new THREE.SphereGeometry(0.022, 12, 12);
const HALO_TEX = (() => {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();

const tmp = new THREE.Vector3();
const camDir = new THREE.Vector3();

type Props = {
  skill: Skill;
  index: number;
  /** Unit vector from the globe centre. */
  normal: THREE.Vector3;
  textures: ChipTextures;
  hot: boolean;
  selected: boolean;
  chipScale: number;
  /** Seconds since the intro started (∞ when skipped). */
  introTimeRef: React.RefObject<number>;
  /** True while the pointer is dragging the globe: no hover changes. */
  draggingRef: React.RefObject<boolean>;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
};

const SkillMarker = ({ skill, index, normal, textures, hot, selected, chipScale, introTimeRef, draggingRef, onHover, onSelect }: Props) => {
  const color = SKILL_GROUPS[skill.group].color;
  const chip = useRef<THREE.Group>(null);
  const chipMesh = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>>(null);
  const pin = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>>(null);
  const stemRef = useRef<THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>>(null);
  const halo = useRef<THREE.Sprite>(null);
  const facing = useRef(1);
  const hoverAmt = useRef(0);

  const R = GLOBE.radius;
  const pinPos = useMemo(() => normal.clone().multiplyScalar(R), [normal, R]);
  const chipPos = useMemo(() => normal.clone().multiplyScalar(GLOBE.markerRadius + GLOBE.chipHeight * 0.55), [normal]);

  const chipMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: textures.idle,
        transparent: true,
        depthTest: false, // far-side chips stay faintly visible through the globe
        depthWrite: false,
        toneMapped: false,
      }),
    [textures],
  );
  const pinMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color, transparent: true, toneMapped: false }), [color]);
  const haloMaterial = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: HALO_TEX,
        color,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [color],
  );
  const stem = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints([
      normal.clone().multiplyScalar(R),
      normal.clone().multiplyScalar(GLOBE.markerRadius),
    ]);
    const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.5, depthWrite: false });
    return new THREE.Line(g, m);
  }, [normal, R, color]);

  const active = hot || selected;
  const hoveredHere = useRef(false);

  useFrame((state, dt) => {
    const chipMat = chipMesh.current?.material;
    const map = active ? textures.hot : textures.idle;
    if (chipMat && chipMat.map !== map) chipMat.map = map;

    // Facing: +1 toward the camera, −1 on the far side.
    chip.current?.getWorldPosition(tmp);
    camDir.copy(state.camera.position).normalize();
    const f = tmp.normalize().dot(camDir);
    facing.current = f;
    if (hoveredHere.current && f < 0.05) {
      // Rotated away while hovered: release (a one-off state change, not per frame).
      hoveredHere.current = false;
      onHover(null);
    }
    const depth = THREE.MathUtils.smoothstep(f, -0.2, 0.35);

    // Intro pop (staggered).
    const t = introTimeRef.current - GLOBE.introChipsDelay - index * GLOBE.introChipStagger;
    const pop = backOut(clamp01(t / GLOBE.introChipDuration));

    hoverAmt.current = THREE.MathUtils.damp(hoverAmt.current, active ? 1 : 0, 14, dt);
    const h = hoverAmt.current;

    const s = pop * chipScale * THREE.MathUtils.lerp(GLOBE.backScale, 1, depth) * (1 + (GLOBE.chipHoverScale - 1) * h);
    const height = GLOBE.chipHeight * CHIP_HEIGHT_RATIO;
    chipMesh.current?.scale.set(height * textures.aspect * s, height * s, 1);
    // Push the chip out along the normal as it pops from the surface.
    chip.current?.position.copy(normal).multiplyScalar(R + (chipPos.length() - R) * pop);

    const opacity = THREE.MathUtils.lerp(GLOBE.backOpacity, 1, depth) * clamp01(pop * 1.5);
    if (chipMat) chipMat.opacity = opacity;
    if (pin.current) pin.current.material.opacity = Math.min(1, opacity + 0.15);
    if (stemRef.current) stemRef.current.material.opacity = 0.5 * opacity * clamp01(pop);
    pin.current?.scale.setScalar((1 + h * 0.8) * clamp01(pop * 2));
    if (halo.current) halo.current.material.opacity = h * 0.9 * depth;
    halo.current?.scale.setScalar(0.12 + h * 0.1);
  });

  const isFront = () => facing.current > 0.1;

  const over = (e: ThreeEvent<PointerEvent>) => {
    if (draggingRef.current || !isFront()) return;
    e.stopPropagation();
    if (e.nativeEvent.pointerType !== "mouse") return;
    hoveredHere.current = true;
    onHover(skill.id);
  };
  const out = () => {
    if (!hoveredHere.current) return;
    hoveredHere.current = false;
    onHover(null);
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (draggingRef.current || !isFront()) return;
    e.stopPropagation();
    onSelect(skill.id);
  };

  return (
    <group>
      <mesh ref={pin} position={pinPos} geometry={PIN} material={pinMaterial} />
      <sprite ref={halo} position={pinPos} material={haloMaterial} />
      <primitive ref={stemRef} object={stem} />
      <group ref={chip} position={chipPos}>
        <Billboard>
          <mesh
            ref={chipMesh}
            geometry={PLANE}
            material={chipMaterial}
            renderOrder={10}
            onPointerOver={over}
            onPointerOut={out}
            onClick={click}
          />
        </Billboard>
      </group>
    </group>
  );
};

export default SkillMarker;
