"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CopperStudio, copperProps } from "./studio";

/** A helix of wire: `turns` loops around the Y axis, centred on the origin. */
class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(
    private radius: number,
    private height: number,
    private turns: number,
    private phase = 0,
  ) {
    super();
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const a = t * this.turns * Math.PI * 2 + this.phase;
    return target.set(
      Math.cos(a) * this.radius,
      (t - 0.5) * this.height,
      Math.sin(a) * this.radius,
    );
  }
}

type Quality = { segments: number; radial: number };

function Coil({ quality, still }: { quality: Quality; still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const heat = useRef<THREE.PointLight>(null);
  const { viewport } = useThree();
  const last = useRef(new THREE.Vector2());
  const energy = useRef(0);

  // Two interleaved strands, like a double-wound coil.
  const geos = useMemo(() => {
    const turns = 9;
    return [0, Math.PI].map(
      (phase, i) =>
        new THREE.TubeGeometry(
          new Helix(1.25 - i * 0.04, 3.4, turns, phase),
          turns * quality.segments,
          i ? 0.06 : 0.095,
          quality.radial,
          false,
        ),
    );
  }, [quality]);
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos]);

  useFrame(({ pointer, clock }, delta) => {
    const g = group.current;
    if (!g) return;
    // Scroll progress through the hero (0 → 1) draws the coil out.
    const p = Math.min(1, window.scrollY / window.innerHeight);
    const k = Math.min(1, delta * 3);
    const t = clock.elapsedTime;

    g.rotation.y += (still ? 0 : delta * 0.25) + p * delta * 1.5;
    g.rotation.x += (-pointer.y * 0.35 + 0.35 - g.rotation.x) * k;
    g.rotation.z += (pointer.x * 0.25 - g.rotation.z) * k;
    g.scale.y += (1 + p * 1.6 - g.scale.y) * k; // stretch = "drawn" wire
    g.position.y += (p * 1.2 - g.position.y) * k;
    if (!still) g.position.y += Math.sin(t * 0.8) * 0.002;

    // Cursor "heats" the metal: a hot light follows the pointer, brighter when moving fast.
    const speed = last.current.distanceTo(pointer) / Math.max(delta, 0.001);
    last.current.copy(pointer);
    energy.current += (Math.min(speed * 0.6, 6) - energy.current) * Math.min(1, delta * 4);
    if (heat.current) {
      heat.current.position.set(
        (pointer.x * viewport.width) / 2,
        (pointer.y * viewport.height) / 2,
        1.6,
      );
      heat.current.intensity = 6 + energy.current * 10;
    }
  });

  return (
    <>
      <pointLight ref={heat} color="#ff8a3d" distance={5} decay={1.6} />
      <group ref={group} rotation={[0.35, 0, 0]}>
        <mesh geometry={geos[0]}>
          <meshPhysicalMaterial {...copperProps} />
        </mesh>
        <mesh geometry={geos[1]}>
          <meshPhysicalMaterial {...copperProps} color="#e0955c" roughness={0.18} />
        </mesh>
      </group>
    </>
  );
}

/**
 * Hero WebGL: an interactive copper coil. Lighter geometry on phones, a still
 * frame for reduced motion, and rendering pauses when off-screen.
 */
export default function CopperCoilCanvas() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [env] = useState(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    return {
      still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      quality: coarse ? { segments: 40, radial: 8 } : { segments: 90, radial: 14 },
      dpr: (coarse ? [1, 1.5] : [1, 2]) as [number, number],
    };
  });

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={env.dpr}
        frameloop={env.still ? "demand" : visible ? "always" : "never"}
        camera={{ position: [0, 0, 8.4], fov: 34 }}
        gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      >
        <CopperStudio />
        <ambientLight intensity={0.15} />
        <Coil quality={env.quality} still={env.still} />
      </Canvas>
    </div>
  );
}
