"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshDistortMaterial, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { copperProps } from "./studio";

/**
 * Procedural models of each product line — no photos needed. They are
 * stylised, not engineering-accurate; swap for GLB scans (e.g. exported from
 * Blender) when the client supplies them.
 */

function useDispose<T extends { dispose: () => void }>(items: T[]) {
  useEffect(() => () => items.forEach((i) => i.dispose()), [items]);
}

class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(
    private r: number,
    private h: number,
    private turns: number,
  ) {
    super();
  }
  getPoint(t: number, v = new THREE.Vector3()) {
    const a = t * this.turns * Math.PI * 2;
    return v.set(Math.cos(a) * this.r, (t - 0.5) * this.h, Math.sin(a) * this.r);
  }
}

function BusBars() {
  const holes = [-1.2, -0.4, 0.4, 1.2];
  return (
    <group rotation={[0.2, -0.5, 0.1]}>
      {[0, 1, 2].map((i) => (
        <group key={i} position={[i * 0.18 - 0.18, i * 0.62 - 0.62, -i * 0.25]}>
          <RoundedBox args={[3.2, 0.5, 0.12]} radius={0.03} smoothness={3}>
            <meshPhysicalMaterial {...copperProps} roughness={0.3 + i * 0.05} />
          </RoundedBox>
          {holes.map((x) => (
            <mesh key={x} position={[x, 0, 0.061]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.01, 24]} />
              <meshStandardMaterial color="#120d0a" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function EnameledSpool() {
  const wire = useMemo(
    () => new THREE.TubeGeometry(new Helix(0.78, 1.15, 34), 34 * 24, 0.034, 8),
    [],
  );
  useDispose([wire]);
  return (
    <group rotation={[0.35, 0, 0.15]}>
      {[0.62, -0.62].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[1.15, 1.15, 0.07, 64]} />
          <meshStandardMaterial color="#2a201a" roughness={0.6} />
        </mesh>
      ))}
      <mesh>
        <cylinderGeometry args={[0.42, 0.42, 1.2, 32]} />
        <meshStandardMaterial color="#1c1612" roughness={0.7} />
      </mesh>
      {/* Several wound layers; the enamel gives a glossy amber-red coat */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} geometry={wire} scale={[1 - i * 0.14, 1, 1 - i * 0.14]} rotation-y={i}>
          <meshPhysicalMaterial
            color="#b8582c"
            metalness={0.85}
            roughness={0.2}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>
      ))}
    </group>
  );
}

function StripCoil() {
  const rings = [0.45, 0.58, 0.71, 0.84, 0.97, 1.1, 1.23];
  return (
    <group rotation={[1.05, 0, 0.25]}>
      {rings.map((r, i) => (
        <mesh key={r}>
          <cylinderGeometry args={[r, r, 0.55, 96, 1, true]} />
          <meshPhysicalMaterial
            {...copperProps}
            side={THREE.DoubleSide}
            roughness={0.22 + (i % 2) * 0.08}
          />
        </mesh>
      ))}
      {/* the free end of the strip peeling off the coil */}
      <mesh position={[1.23, 0, 0.6]} rotation={[0, -0.25, 0]}>
        <boxGeometry args={[0.012, 0.55, 1.2]} />
        <meshPhysicalMaterial {...copperProps} />
      </mesh>
    </group>
  );
}

function WireCoil() {
  const loops = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        y: (i - 17) * 0.028,
        rx: Math.PI / 2 + Math.sin(i * 1.7) * 0.05,
        ry: Math.cos(i * 2.3) * 0.05,
        r: 1 + Math.sin(i * 0.9) * 0.04,
      })),
    [],
  );
  return (
    <group rotation={[0.5, 0, 0.2]}>
      {loops.map((l, i) => (
        <mesh key={i} position={[0, l.y, 0]} rotation={[l.rx, l.ry, 0]}>
          <torusGeometry args={[l.r, 0.022, 8, 96]} />
          <meshPhysicalMaterial {...copperProps} roughness={0.2 + (i % 3) * 0.04} />
        </mesh>
      ))}
    </group>
  );
}

function IngotStack() {
  const geo = useMemo(() => {
    // Trapezoid prism: a 4-sided cylinder, rotated so faces are flat.
    const g = new THREE.CylinderGeometry(0.3, 0.4, 0.28, 4, 1);
    g.rotateY(Math.PI / 4);
    g.scale(2.2, 1, 1);
    return g;
  }, []);
  useDispose([geo]);
  const layout = [
    [-0.95, 0, 0],
    [0, 0, 0],
    [0.95, 0, 0],
    [-0.48, 0.3, 0.05],
    [0.48, 0.3, 0.05],
    [0, 0.6, 0.1],
  ] as const;
  return (
    <group rotation={[0.35, -0.5, 0]} position={[0, -0.3, 0]}>
      {layout.map(([x, y, z], i) => (
        <mesh key={i} geometry={geo} position={[x, y, z]} rotation-y={i % 2 ? 0.04 : -0.03}>
          <meshPhysicalMaterial {...copperProps} color="#9a5330" roughness={0.5} clearcoat={0} />
        </mesh>
      ))}
    </group>
  );
}

function Furnace() {
  const light = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    if (light.current)
      light.current.intensity =
        14 + Math.sin(clock.elapsedTime * 7) * 2 + Math.sin(clock.elapsedTime * 13) * 1.5;
  });
  const shell = useMemo(() => {
    const pts = [
      [0.0, -0.8],
      [1.0, -0.8],
      [1.15, -0.6],
      [1.2, 0.6],
      [1.05, 0.62],
      [0.98, -0.55],
      [0.0, -0.55],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 64);
  }, []);
  useDispose([shell]);
  return (
    <group rotation={[0.55, 0, 0]}>
      <mesh geometry={shell}>
        <meshStandardMaterial color="#2b2320" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.99, 64]} />
        <MeshDistortMaterial
          color="#ff7a1a"
          emissive="#ff5a00"
          emissiveIntensity={2.4}
          distort={0.25}
          speed={2}
          roughness={0.4}
        />
      </mesh>
      <pointLight ref={light} position={[0, 1.2, 0]} color="#ff7a2a" distance={6} />
    </group>
  );
}

const models: Record<string, () => React.JSX.Element> = {
  "copper-bus-bar": BusBars,
  "enameled-copper-wire": EnameledSpool,
  "copper-strip": StripCoil,
  "copper-wire": WireCoil,
  "copper-ingot": IngotStack,
  "copper-furnace": Furnace,
};

export function ProductModel({ slug }: { slug: string }) {
  const Model = models[slug] ?? WireCoil;
  return <Model />;
}
