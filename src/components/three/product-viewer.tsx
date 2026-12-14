"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, OrbitControls } from "@react-three/drei";
import type { Group } from "three";
import { CopperStudio } from "./studio";
import { ProductModel } from "./product-models";

/** On touch screens the model turns with page scroll instead of dragging. */
function ScrollSpin({ children, enabled }: { children: React.ReactNode; enabled: boolean }) {
  const g = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!g.current || !enabled) return;
    const target = window.scrollY * 0.004;
    g.current.rotation.y += (target - g.current.rotation.y) * Math.min(1, delta * 4);
  });
  return <group ref={g}>{children}</group>;
}

/** Rotatable 3D view of a product: drag on desktop, scroll-driven on touch. */
export default function ProductViewer({ slug, label }: { slug: string; label: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [env] = useState(() => ({
    touch: window.matchMedia("(pointer: coarse)").matches,
    still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  }));

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={wrap}
      role="img"
      aria-label={`Interactive 3D illustration of ${label}`}
      data-cursor={env.touch ? undefined : "Drag"}
      className="absolute inset-0"
    >
      <Canvas
        dpr={env.touch ? [1, 1.5] : [1, 2]}
        frameloop={env.still ? "demand" : visible ? "always" : "never"}
        camera={{ position: [0, 0.6, 5.2], fov: 35 }}
      >
        <CopperStudio />
        <ScrollSpin enabled={env.touch && !env.still}>
          <Float enabled={!env.still} speed={1.2} rotationIntensity={0.2} floatIntensity={0.6}>
            <ProductModel slug={slug} />
          </Float>
        </ScrollSpin>
        <ContactShadows
          position={[0, -1.45, 0]}
          opacity={0.55}
          scale={8}
          blur={2.4}
          far={3}
          color="#000"
        />
        {!env.touch && (
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={!env.still}
            autoRotateSpeed={0.8}
            minPolarAngle={0.6}
            maxPolarAngle={2.2}
          />
        )}
      </Canvas>
    </div>
  );
}
