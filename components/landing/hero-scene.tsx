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
    group.current.rotation.y += (pointer.current.x * 0.22 - group.current.rotation.y) * 0.04;
    group.current.rotation.x += (pointer.current.y * 0.12 - group.current.rotation.x) * 0.04;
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
    <Float speed={1.4} rotationIntensity={0.5} floatIntensity={1.4}>
      <mesh position={position} scale={scale}>
        <icosahedronGeometry args={[1, 48]} />
        <MeshDistortMaterial
          color={color}
          speed={speed}
          distort={distort}
          roughness={0.18}
          metalness={0.35}
          emissive={color}
          emissiveIntensity={0.08}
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
    <Float speed={floatSpeed} rotationIntensity={0.7} floatIntensity={1.8}>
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
          roughness={0.25}
          metalness={0.45}
          emissive={color}
          emissiveIntensity={0.06}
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
    <Float speed={1.2} rotationIntensity={0.4} floatIntensity={1}>
      <mesh ref={mesh} position={position} rotation={rotation} scale={scale}>
        <torusGeometry args={[1.35, 0.05, 24, 96]} />
        <meshStandardMaterial
          color={color}
          roughness={0.3}
          metalness={0.6}
          emissive={color}
          emissiveIntensity={0.12}
        />
      </mesh>
    </Float>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 9], fov: 38 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      className="!pointer-events-none"
      aria-hidden
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 6]} intensity={1.1} />
      <pointLight position={[-6, -2, 4]} intensity={28} color={ACCENT_MID} />
      <pointLight position={[6, 3, 2]} intensity={20} color={COPPER_MID} />

      <Rig>
        {/* left cluster */}
        <Blob position={[-4.3, 0.9, -1]} scale={1.15} color={ACCENT} />
        <Ring
          position={[-4.3, 0.9, -1]}
          rotation={[1.1, 0.4, 0]}
          color={COPPER}
          scale={1.25}
        />
        <LinkCard
          position={[-3.4, -1.5, 0.5]}
          rotation={[0.15, 0.5, -0.12]}
          color={COPPER}
          scale={0.85}
          floatSpeed={2}
        />

        {/* right cluster */}
        <Blob
          position={[4.5, -0.7, -1.2]}
          scale={0.95}
          color={COPPER}
          speed={2}
          distort={0.35}
        />
        <LinkCard
          position={[3.6, 1.3, 0.4]}
          rotation={[-0.1, -0.55, 0.14]}
          color={ACCENT}
          floatSpeed={1.4}
        />
        <LinkCard
          position={[4.6, 0.4, 1]}
          rotation={[0.2, -0.35, -0.2]}
          color={ACCENT_MID}
          scale={0.6}
          floatSpeed={2.4}
        />

        {/* distant accents */}
        <Blob
          position={[1.6, 2.6, -3.5]}
          scale={0.4}
          color={ACCENT_MID}
          speed={2.4}
          distort={0.5}
        />
        <Blob
          position={[-1.8, -2.7, -3]}
          scale={0.32}
          color={COPPER_MID}
          speed={2.2}
          distort={0.5}
        />
      </Rig>
    </Canvas>
  );
}
