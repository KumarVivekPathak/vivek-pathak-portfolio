"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLOBE } from "./globeConfig";
import { fibonacciSphere } from "./lib/fibonacciSphere";

const AQUA = new THREE.Color("#3EF0E0");

/* Dots: one BufferGeometry. Brighter toward the rim, dimmed on the far side. */
const dotVertex = /* glsl */ `
  uniform float uSize;
  uniform float uScale;
  varying float vFacing;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * position);
    vFacing = dot(n, normalize(-mv.xyz));
    gl_PointSize = uSize * uScale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const dotFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vFacing;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.2, d);
    float rim = 1.0 - abs(vFacing);
    float front = smoothstep(-0.15, 0.15, vFacing);
    float a = uOpacity * mix(0.3, 0.8 + 1.2 * rim * rim, front);
    gl_FragColor = vec4(uColor * (1.0 + rim * 0.6), a * soft);
  }
`;

/* Atmosphere: back-faces of a larger sphere, fresnel falloff → soft aqua rim. */
const atmoVertex = /* glsl */ `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const atmoFragment = /* glsl */ `
  uniform vec3 uColor;
  varying vec3 vNormal;
  void main() {
    // Back faces: d = 0 at the outer silhouette, ≈ -0.48 where the globe edge sits (scale 1.14).
    float d = dot(vNormal, vec3(0.0, 0.0, 1.0));
    float outer = pow(clamp(-d / 0.48, 0.0, 1.0), 3.0); // brightest at the globe's rim
    float inner = smoothstep(-0.9, -0.5, d);              // fade out behind the globe
    gl_FragColor = vec4(uColor, outer * inner * 0.32);
  }
`;

/** 6 latitude rings + 8 meridians as one LineSegments geometry. */
function wireframeGeometry(r: number) {
  const pts: number[] = [];
  const seg = 96;
  for (let i = 1; i <= 6; i++) {
    const lat = -Math.PI / 2 + (i * Math.PI) / 7;
    const y = Math.sin(lat) * r;
    const rr = Math.cos(lat) * r;
    for (let s = 0; s < seg; s++) {
      const a0 = (s / seg) * Math.PI * 2;
      const a1 = ((s + 1) / seg) * Math.PI * 2;
      pts.push(Math.cos(a0) * rr, y, Math.sin(a0) * rr, Math.cos(a1) * rr, y, Math.sin(a1) * rr);
    }
  }
  for (let m = 0; m < 8; m++) {
    const lon = (m / 8) * Math.PI * 2;
    for (let s = 0; s < seg / 2; s++) {
      const t0 = -Math.PI / 2 + (s / (seg / 2)) * Math.PI;
      const t1 = -Math.PI / 2 + ((s + 1) / (seg / 2)) * Math.PI;
      pts.push(
        Math.cos(t0) * Math.cos(lon) * r, Math.sin(t0) * r, Math.cos(t0) * Math.sin(lon) * r,
        Math.cos(t1) * Math.cos(lon) * r, Math.sin(t1) * r, Math.cos(t1) * Math.sin(lon) * r,
      );
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

type Props = {
  dotCount: number;
  /** 0 → 1 intro progress, written by the controller each frame. */
  introRef: React.RefObject<number>;
};

const GlobeBody = ({ dotCount, introRef }: Props) => {
  const group = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>>(null);
  const R = GLOBE.radius;

  const dots = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(fibonacciSphere(dotCount, R), 3));
    return g;
  }, [dotCount, R]);

  const dotMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: dotVertex,
        fragmentShader: dotFragment,
        uniforms: {
          uColor: { value: AQUA },
          uOpacity: { value: GLOBE.dotOpacity },
          uSize: { value: GLOBE.dotSize },
          uScale: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  const atmoMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmoVertex,
        fragmentShader: atmoFragment,
        uniforms: { uColor: { value: AQUA } },
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  const wire = useMemo(() => wireframeGeometry(R * 1.001), [R]);

  useFrame((state) => {
    // Point size in px: world size × (drawing-buffer height / (2·tan(fov/2))) / depth.
    const cam = state.camera as THREE.PerspectiveCamera;
    const h = state.size.height * state.viewport.dpr;
    const mat = pointsRef.current?.material;
    if (mat) mat.uniforms.uScale.value = h / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));
    const s = Math.max(0.0001, introRef.current);
    group.current?.scale.setScalar(s);
  });

  return (
    <group ref={group}>
      {/* Inner dark sphere: makes the globe read as solid and darkens what's behind it */}
      <mesh renderOrder={0}>
        <sphereGeometry args={[R * 0.99, 48, 48]} />
        <meshBasicMaterial color="#050809" transparent opacity={0.72} depthWrite={false} />
      </mesh>

      <lineSegments geometry={wire} renderOrder={1}>
        <lineBasicMaterial color={AQUA} transparent opacity={0.08} depthWrite={false} />
      </lineSegments>

      <points ref={pointsRef} geometry={dots} material={dotMaterial} renderOrder={2} />

      <mesh material={atmoMaterial} renderOrder={-1} scale={1.14}>
        <sphereGeometry args={[R, 48, 48]} />
      </mesh>
    </group>
  );
};

export default GlobeBody;
