"use client";

import { Float, MeshDistortMaterial, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { Group, Mesh } from "three";

const ACCENT = "#5b4fe8";
const ACCENT_MID = "#7b5fe8";
const COPPER = "#c4864a";
const COPPER_MID = "#d4a574";

/** Gently rotates the whole scene toward the cursor (canvas is pointer-events-none). */
function Rig({ children }: { children: React.ReactNode }) {
  const group = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    function onMove(event: MouseEvent) {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    }
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useFrame(() => {
    if (!group.current) return;
    group.current.rotation.y += (pointer.current.x * 0.12 - group.current.rotation.y) * 0.03;
    group.current.rotation.x += (pointer.current.y * 0.06 - group.current.rotation.x) * 0.03;
  });

  return <group ref={group}>{children}</group>;
}

function Blob({
  position,
  scale = 1,
  color = ACCENT,
  speed = 1.6,
  distort = 0.42,
}: {
  position: [number, number, number];
  scale?: number;
  color?: string;
  speed?: number;
  distort?: number;
}) {
  return (
    <Float speed={1.1} rotationIntensity={0.25} floatIntensity={0.7}>
      <mesh position={position} scale={scale}>
        <icosahedronGeometry args={[1, 32]} />
        <MeshDistortMaterial
          color={color}
          speed={speed}
          distort={distort}
          roughness={0.55}
          metalness={0.12}
          emissive={color}
          emissiveIntensity={0.03}
          transparent
          opacity={0.72}
        />
      </mesh>
    </Float>
  );
}

/** A floating rounded slab — abstract "link card". */
function LinkCard({
  position,
  rotation = [0, 0, 0],
  color,
  scale = 1,
  floatSpeed = 1.6,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  scale?: number;
  floatSpeed?: number;
}) {
  return (
    <Float speed={floatSpeed * 0.75} rotationIntensity={0.3} floatIntensity={0.8}>
      <RoundedBox
        args={[1.9, 0.55, 0.14]}
        radius={0.07}
        smoothness={4}
        position={position}
        rotation={rotation}
        scale={scale}
      >
        <meshStandardMaterial
          color={color}
          roughness={0.55}
          metalness={0.15}
          emissive={color}
          emissiveIntensity={0.02}
          transparent
          opacity={0.68}
        />
      </RoundedBox>
    </Float>
  );
}

function Ring({
  position,
  rotation,
  color,
  scale = 1,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  scale?: number;
}) {
  const mesh = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.z += delta * 0.25;
  });

  return (
    <Float speed={0.9} rotationIntensity={0.2} floatIntensity={0.5}>
      <mesh ref={mesh} position={position} rotation={rotation} scale={scale}>
        <torusGeometry args={[1.35, 0.04, 16, 64]} />
        <meshStandardMaterial
          color={color}
          roughness={0.5}
          metalness={0.2}
          emissive={color}
          emissiveIntensity={0.04}
          transparent
          opacity={0.55}
        />
      </mesh>
    </Float>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 11.5], fov: 34 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      className="!pointer-events-none"
      aria-hidden
    >
      <ambientLight intensity={0.82} />
      <directionalLight position={[4, 6, 6]} intensity={0.65} />
      <pointLight position={[-6, -2, 4]} intensity={12} color={ACCENT_MID} />
      <pointLight position={[6, 3, 2]} intensity={10} color={COPPER_MID} />

      <Rig>
        {/* left cluster */}
        <Blob position={[-5.2, 0.6, -2]} scale={0.72} color={ACCENT} />
        <Ring
          position={[-5.2, 0.6, -2]}
          rotation={[1.1, 0.4, 0]}
          color={COPPER}
          scale={0.9}
        />
        <LinkCard
          position={[-4.4, -1.8, -0.5]}
          rotation={[0.15, 0.5, -0.12]}
          color={COPPER}
          scale={0.55}
          floatSpeed={1.4}
        />

        {/* right cluster */}
        <Blob
          position={[5.4, -0.9, -2]}
          scale={0.62}
          color={COPPER}
          speed={1.6}
          distort={0.28}
        />
        <LinkCard
          position={[4.5, 1.1, -0.8]}
          rotation={[-0.1, -0.55, 0.14]}
          color={ACCENT}
          scale={0.7}
          floatSpeed={1.1}
        />
        <LinkCard
          position={[5.5, 0.2, -0.2]}
          rotation={[0.2, -0.35, -0.2]}
          color={ACCENT_MID}
          scale={0.42}
          floatSpeed={1.6}
        />

        {/* distant accents */}
        <Blob
          position={[2.2, 3.1, -4.5]}
          scale={0.28}
          color={ACCENT_MID}
          speed={1.8}
          distort={0.35}
        />
        <Blob
          position={[-2.4, -3.2, -4]}
          scale={0.24}
          color={COPPER_MID}
          speed={1.6}
          distort={0.35}
        />
      </Rig>
    </Canvas>
  );
}
