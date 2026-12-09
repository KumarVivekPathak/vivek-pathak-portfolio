"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import type { Line2, LineMaterial } from "three-stdlib";
import { GLOBE } from "./globeConfig";

type Props = {
  /** Skill whose relations are drawn (hovered, else selected). */
  activeId: string | null;
  color: string;
  relations: Map<string, string[]>;
  normals: Map<string, THREE.Vector3>;
  reduced: boolean;
};

const SEGMENTS = 48;

/** Quadratic bezier between two surface points, lifted above the globe (more for longer arcs). */
function arcPoints(a: THREE.Vector3, b: THREE.Vector3) {
  const R = GLOBE.radius;
  const p0 = a.clone().multiplyScalar(R);
  const p2 = b.clone().multiplyScalar(R);
  const mid = a.clone().add(b);
  if (mid.lengthSq() < 1e-4) mid.copy(new THREE.Vector3(0, 1, 0).cross(a)); // antipodal: pick any perpendicular
  const dist = p0.distanceTo(p2) / (2 * R); // 0..1
  const ctrl = mid.normalize().multiplyScalar(R * (1.18 + dist * 0.55));
  return new THREE.QuadraticBezierCurve3(p0, ctrl, p2).getPoints(SEGMENTS);
}

const Arc = ({ points, color, reduced, delay }: { points: THREE.Vector3[]; color: string; reduced: boolean; delay: number }) => {
  const base = useRef<Line2>(null);
  const dash = useRef<Line2>(null);
  const age = useRef(reduced ? 10 : -delay);

  useFrame((_, dt) => {
    age.current += dt;
    const fade = THREE.MathUtils.clamp(age.current / 0.35, 0, 1);
    const b = base.current?.material as LineMaterial | undefined;
    const d = dash.current?.material as LineMaterial | undefined;
    if (b) b.opacity = 0.22 * fade;
    if (d) {
      d.opacity = 0.95 * fade;
      if (!reduced) d.dashOffset -= dt * 0.9;
    }
  });

  return (
    <>
      <Line ref={base} points={points} color={color} lineWidth={1} transparent opacity={0} depthWrite={false} toneMapped={false} />
      <Line
        ref={dash}
        points={points}
        color={color}
        lineWidth={2}
        dashed
        dashSize={0.18}
        gapSize={0.5}
        transparent
        opacity={0}
        depthWrite={false}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
      />
    </>
  );
};

const SkillArcs = ({ activeId, color, relations, normals, reduced }: Props) => {
  const arcs = useMemo(() => {
    if (!activeId) return [];
    const from = normals.get(activeId);
    if (!from) return [];
    return (relations.get(activeId) ?? [])
      .map((id) => normals.get(id))
      .filter((n): n is THREE.Vector3 => !!n)
      .map((to) => arcPoints(from, to));
  }, [activeId, relations, normals]);

  return (
    <group key={activeId ?? "none"}>
      {arcs.map((points, i) => (
        <Arc key={i} points={points} color={color} reduced={reduced} delay={i * 0.05} />
      ))}
    </group>
  );
};

export default SkillArcs;
