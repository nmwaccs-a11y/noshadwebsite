"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Procedural studio lighting for metal. Copper is all reflections, so it
 * needs an environment, but this one is built from light panels, with no
 * HDR download, keeping the scene light and offline-safe.
 */
export function CopperStudio({ intensity = 1 }: { intensity?: number }) {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#0d0a08"]} />
      <Lightformer
        form="rect"
        intensity={3 * intensity}
        color="#fff1e6"
        position={[0, 5, -2]}
        scale={[10, 2, 1]}
      />
      <Lightformer
        form="rect"
        intensity={2.2 * intensity}
        color="#ffb27a"
        position={[-5, 1, 1]}
        rotation-y={Math.PI / 2}
        scale={[8, 1.4, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.6 * intensity}
        color="#9fd6c6"
        position={[5, -1, 1]}
        rotation-y={-Math.PI / 2}
        scale={[6, 0.8, 1]}
      />
      <Lightformer
        form="ring"
        intensity={4 * intensity}
        color="#ff9a52"
        position={[0, -3, 3]}
        scale={2}
      />
    </Environment>
  );
}

/** Shared physically based copper. */
export const copperProps = {
  color: "#c97a45",
  metalness: 1,
  roughness: 0.24,
  clearcoat: 0.35,
  clearcoatRoughness: 0.25,
} as const;
