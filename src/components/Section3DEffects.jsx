"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// Deterministic PRNG for repeatable floating particle layouts
function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createGlowTexture(color = "212, 170, 86") {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, `rgba(${color}, 0.95)`);
  grad.addColorStop(0.4, `rgba(${color}, 0.35)`);
  grad.addColorStop(1, `rgba(${color}, 0)`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Reusable Three.js 3D depth engine for any non-Hero section:
 * - Lazy-mounts a single lightweight WebGL golden particle field ONLY while
 *   the section is near the viewport (prevents Chrome WebGL context limits).
 * - Uses Three.js `MathUtils.damp` + `Vector2` to drive smooth GPU-accelerated
 *   3D perspective tilt on every `[data-3d]` element inside the parent section.
 *
 * @param {{
 *   sectionRef: React.RefObject<HTMLElement | null>,
 *   tone?: "warm" | "dark",
 *   seed?: number,
 *   particleCount?: number,
 *   maxTilt?: number
 * }} props
 */
export default function Section3DEffects({
  sectionRef,
  tone = "warm",
  seed = 101,
  particleCount = 34,
  maxTilt = 6.5,
}) {
  const canvasHostRef = useRef(null);

  // Three.js WebGL ambient 3D particle layer (lazy-mounted via IntersectionObserver)
  useEffect(() => {
    const section = sectionRef?.current;
    const host = canvasHostRef.current;
    if (!section || !host) return undefined;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return undefined;

    let cleanupScene = null;

    const mountScene = () => {
      if (cleanupScene) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: true,
          powerPreference: "low-power",
        });
      } catch {
        return;
      }

      const gl = renderer.getContext();
      if (!gl || gl.isContextLost()) {
        renderer.dispose();
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.className = "block h-full w-full";
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 30);
      camera.position.z = 6;

      const rand = seededRandom(seed);
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i += 1) {
        positions[i * 3] = (rand() - 0.5) * 12;
        positions[i * 3 + 1] = (rand() - 0.5) * 7;
        positions[i * 3 + 2] = (rand() - 0.5) * 4;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

      const isDark = tone === "dark";
      const texture = createGlowTexture(
        isDark ? "230, 197, 126" : "158, 119, 59"
      );
      const material = new THREE.PointsMaterial({
        map: texture,
        color: isDark ? 0xe6c57e : 0x9e773b,
        size: isDark ? 0.14 : 0.12,
        transparent: true,
        opacity: isDark ? 0.34 : 0.24,
        depthWrite: false,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
        sizeAttenuation: true,
      });

      const points = new THREE.Points(geometry, material);
      scene.add(points);

      const resize = () => {
        const rect = host.getBoundingClientRect();
        const w = Math.max(1, rect.width);
        const h = Math.max(1, rect.height);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      window.addEventListener("resize", resize);

      const pointer = new THREE.Vector2(0, 0);
      const isFine = window.matchMedia("(pointer: fine)").matches;
      const onPointerMove = (event) => {
        const rect = section.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        pointer.y = -(((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      };
      const onPointerLeave = () => pointer.set(0, 0);

      if (isFine) {
        section.addEventListener("pointermove", onPointerMove, { passive: true });
        section.addEventListener("pointerleave", onPointerLeave);
      }

      let rafId = 0;
      let lastTime = performance.now();
      let elapsed = 0;

      const animate = (now) => {
        rafId = window.requestAnimationFrame(animate);
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        elapsed += dt;

        points.rotation.y += dt * 0.03;
        points.position.y = Math.sin(elapsed * 0.4) * 0.18;

        camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.35, 3.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.y * 0.25, 3.5, dt);
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      };
      rafId = window.requestAnimationFrame(animate);

      cleanupScene = () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
        if (isFine) {
          section.removeEventListener("pointermove", onPointerMove);
          section.removeEventListener("pointerleave", onPointerLeave);
        }
        geometry.dispose();
        material.dispose();
        texture?.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === host) {
          host.removeChild(renderer.domElement);
        }
        cleanupScene = null;
      };
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            mountScene();
          } else if (cleanupScene) {
            cleanupScene();
          }
        });
      },
      { rootMargin: "120px 0px" }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      cleanupScene?.();
    };
  }, [sectionRef, tone, seed, particleCount]);

  // Smooth Three.js-damped 3D perspective tilt on every `[data-3d]` element in the section
  useEffect(() => {
    const section = sectionRef?.current;
    if (!section) return undefined;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isFine = window.matchMedia("(pointer: fine)").matches;
    if (prefersReducedMotion || !isFine) return undefined;

    const elements = Array.from(section.querySelectorAll("[data-3d]"));
    if (elements.length === 0) return undefined;

    const states = elements.map((el) => ({
      el,
      depth: Number(el.getAttribute("data-3d-depth") || "1"),
      targetX: 0,
      targetY: 0,
      currX: 0,
      currY: 0,
      hovering: false,
    }));

    let rafId = 0;
    let lastTime = performance.now();
    let active = false;

    const runLoop = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      let stillMoving = false;

      states.forEach((st) => {
        st.currX = THREE.MathUtils.damp(st.currX, st.targetX, 7.5, dt);
        st.currY = THREE.MathUtils.damp(st.currY, st.targetY, 7.5, dt);

        const tz = st.hovering ? 18 * st.depth : 0;
        const rotY = st.currX * maxTilt * st.depth;
        const rotX = -st.currY * maxTilt * st.depth;

        st.el.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(${tz.toFixed(1)}px)`;

        if (
          Math.abs(st.targetX - st.currX) > 0.002 ||
          Math.abs(st.targetY - st.currY) > 0.002 ||
          st.hovering
        ) {
          stillMoving = true;
        }
      });

      if (stillMoving) {
        rafId = window.requestAnimationFrame(runLoop);
      } else {
        active = false;
      }
    };

    const kick = () => {
      if (!active) {
        active = true;
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(runLoop);
      }
    };

    const cleanups = states.map((st) => {
      st.el.style.transformStyle = "preserve-3d";
      st.el.style.willChange = "transform";

      const onMove = (event) => {
        const rect = st.el.getBoundingClientRect();
        const nx = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        const ny = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
        st.targetX = THREE.MathUtils.clamp(nx, -1, 1);
        st.targetY = THREE.MathUtils.clamp(ny, -1, 1);
        st.hovering = true;
        kick();
      };

      const onLeave = () => {
        st.targetX = 0;
        st.targetY = 0;
        st.hovering = false;
        kick();
      };

      st.el.addEventListener("pointermove", onMove, { passive: true });
      st.el.addEventListener("pointerleave", onLeave);

      return () => {
        st.el.removeEventListener("pointermove", onMove);
        st.el.removeEventListener("pointerleave", onLeave);
        st.el.style.transform = "";
      };
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      cleanups.forEach((fn) => fn());
    };
  }, [sectionRef, maxTilt]);

  return (
    <div
      ref={canvasHostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full overflow-hidden"
    />
  );
}
