"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Deterministic pseudo-random generator so particle layouts are pure and repeatable
function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Soft radial sprite texture for warm atmospheric dust motes
function createMoteTexture() {
  if (typeof document === "undefined") return null;
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, "rgba(245, 232, 208, 1)");
  gradient.addColorStop(0.35, "rgba(200, 178, 142, 0.55)");
  gradient.addColorStop(1, "rgba(200, 178, 142, 0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function AtmosphericParticles({ count = 110, depth = 16, spread = 14, size = 0.09, opacity = 0.42, seed = 42, speed = 0.18 }) {
  const pointsRef = useRef(null);

  const { positions, phases } = useMemo(() => {
    const rand = seededRandom(seed);
    const pos = new Float32Array(count * 3);
    const ph = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (rand() - 0.5) * spread;
      pos[i * 3 + 1] = (rand() - 0.5) * (spread * 0.68);
      pos[i * 3 + 2] = (rand() - 0.5) * depth - 2;
      ph[i] = rand() * Math.PI * 2;
    }

    return { positions: pos, phases: ph };
  }, [count, depth, spread, seed]);

  const texture = useMemo(() => createMoteTexture(), []);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    pointsRef.current.rotation.y += dt * 0.008 * speed;
    pointsRef.current.position.y = Math.sin(t * 0.22 * speed + phases[0]) * 0.18;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        color="#E6CFA8"
        size={size}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

// Delicate architectural frame rings floating at staggered Z-depths
function ArchitecturalFrames({ progressRef }) {
  const groupRef = useRef(null);

  const frameSpecs = useMemo(
    () => [
      { w: 7.4, h: 4.5, z: -2.6, opacity: 0.22, color: "#C8B28E" },
      { w: 9.6, h: 5.8, z: -5.4, opacity: 0.16, color: "#D9C3A3" },
      { w: 12.2, h: 7.3, z: -8.8, opacity: 0.11, color: "#B89D72" },
    ],
    []
  );

  const lineGeometries = useMemo(
    () =>
      frameSpecs.map(({ w, h }) => {
        const plane = new THREE.PlaneGeometry(w, h);
        const edges = new THREE.EdgesGeometry(plane);
        plane.dispose();
        return edges;
      }),
    [frameSpecs]
  );

  useEffect(() => {
    return () => {
      lineGeometries.forEach((geo) => geo.dispose());
    };
  }, [lineGeometries]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const progress = progressRef?.current ?? 0;
    const t = state.clock.elapsedTime;

    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      (progress - 0.5) * 0.045 + Math.sin(t * 0.18) * 0.008,
      0.04
    );

    groupRef.current.children.forEach((child, index) => {
      const targetZ = frameSpecs[index].z + progress * (1.1 + index * 0.45);
      child.position.z = THREE.MathUtils.lerp(child.position.z, targetZ, 0.06);
    });
  });

  return (
    <group ref={groupRef}>
      {frameSpecs.map((spec, index) => (
        <lineSegments
          key={spec.z}
          geometry={lineGeometries[index]}
          position={[0, 0, spec.z]}
        >
          <lineBasicMaterial
            color={spec.color}
            transparent
            opacity={spec.opacity}
            depthWrite={false}
          />
        </lineSegments>
      ))}
    </group>
  );
}

// Mouse + scroll responsive camera rig with smooth damping
function CameraRig({ pointerRef, progressRef, reducedMotion }) {
  const keyLightRef = useRef(null);
  const rimLightRef = useRef(null);
  const lookTargetRef = useRef(new THREE.Vector3(0, 0, -2));

  useFrame((state) => {
    const cam = state.camera;
    const progress = progressRef?.current ?? 0;
    const px = reducedMotion ? 0 : pointerRef.current.x;
    const py = reducedMotion ? 0 : pointerRef.current.y;
    const t = state.clock.elapsedTime;

    // Smooth camera dolly & subtle architectural arc across scroll progression
    const targetX = px * 0.65 + Math.sin(progress * Math.PI * 2) * 0.35;
    const targetY = py * 0.38 + (progress - 0.5) * -0.25;
    const targetZ = 5.4 - progress * 1.15 + (reducedMotion ? 0 : Math.sin(t * 0.25) * 0.08);

    cam.position.x = THREE.MathUtils.lerp(cam.position.x, targetX, 0.045);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, targetY, 0.045);
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, targetZ, 0.05);

    const lookTarget = lookTargetRef.current;
    lookTarget.x = THREE.MathUtils.lerp(lookTarget.x, px * 0.2, 0.05);
    lookTarget.y = THREE.MathUtils.lerp(lookTarget.y, py * 0.14, 0.05);
    cam.lookAt(lookTarget);

    // Subtle warm key light drift reacting to cursor & scroll
    if (keyLightRef.current) {
      keyLightRef.current.position.x = THREE.MathUtils.lerp(
        keyLightRef.current.position.x,
        4 + px * 2.5,
        0.04
      );
      keyLightRef.current.position.y = THREE.MathUtils.lerp(
        keyLightRef.current.position.y,
        3.5 + py * 1.6,
        0.04
      );
    }

    if (rimLightRef.current) {
      rimLightRef.current.position.x = THREE.MathUtils.lerp(
        rimLightRef.current.position.x,
        -4 + Math.cos(progress * Math.PI) * 3,
        0.03
      );
    }
  });

  return (
    <>
      <hemisphereLight args={["#F4E6CF", "#1A1510", 0.55]} />
      <directionalLight
        ref={keyLightRef}
        position={[4, 3.5, 5]}
        intensity={1.1}
        color="#F3DFC1"
      />
      <pointLight
        ref={rimLightRef}
        position={[-4, -1.5, 1]}
        intensity={1.4}
        distance={16}
        color="#C8B28E"
      />
    </>
  );
}

// Subtle translucent carved-sandstone monolith silhouettes in the background
function AmbientMonoliths({ progressRef }) {
  const groupRef = useRef(null);

  useFrame(() => {
    if (!groupRef.current) return;
    const progress = progressRef?.current ?? 0;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      (progress - 0.5) * 0.16,
      0.04
    );
  });

  return (
    <group ref={groupRef}>
      <mesh position={[-5.8, 0.4, -7.2]} rotation={[0, 0.35, 0]}>
        <boxGeometry args={[2.2, 6.8, 0.14]} />
        <meshStandardMaterial
          color="#2A2218"
          metalness={0.35}
          roughness={0.78}
          transparent
          opacity={0.28}
        />
      </mesh>
      <mesh position={[5.9, -0.3, -8.4]} rotation={[0, -0.4, 0]}>
        <boxGeometry args={[2.6, 7.2, 0.14]} />
        <meshStandardMaterial
          color="#31271B"
          metalness={0.38}
          roughness={0.74}
          transparent
          opacity={0.24}
        />
      </mesh>
    </group>
  );
}

export default function DepthCanvas({ progressRef, layer = "foreground" }) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(mq.matches);
    updateMotion();
    mq.addEventListener("change", updateMotion);

    const handlePointerMove = (event) => {
      pointerRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };

    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      mq.removeEventListener("change", updateMotion);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  const isBackground = layer === "background";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
    >
      <Canvas
        camera={{ position: [0, 0, 5.4], fov: 46, near: 0.1, far: 45 }}
        dpr={[1, 1.65]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        style={{ background: "transparent" }}
      >
        <fog attach="fog" args={["#0B0907", 8, 22]} />
        <CameraRig
          pointerRef={pointerRef}
          progressRef={progressRef}
          reducedMotion={reducedMotion}
        />

        {isBackground ? (
          <>
            <AmbientMonoliths progressRef={progressRef} />
            <ArchitecturalFrames progressRef={progressRef} />
            <AtmosphericParticles
              count={90}
              depth={14}
              spread={16}
              size={0.08}
              opacity={0.3}
              seed={17}
              speed={0.16}
            />
          </>
        ) : (
          <AtmosphericParticles
            count={46}
            depth={8}
            spread={12}
            size={0.12}
            opacity={0.26}
            seed={91}
            speed={0.28}
          />
        )}
      </Canvas>
    </div>
  );
}
