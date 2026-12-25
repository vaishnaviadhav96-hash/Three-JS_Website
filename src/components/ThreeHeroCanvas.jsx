"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform float uMix;
  uniform float uAspectA;
  uniform float uAspectB;
  uniform float uPlaneAspect;

  vec2 coverUv(vec2 uv, float imgAspect, float planeAspect) {
    vec2 s = vec2(1.0);
    if (planeAspect > imgAspect) {
      s.y = imgAspect / planeAspect;
    } else {
      s.x = planeAspect / imgAspect;
    }
    return (uv - 0.5) * s + 0.5;
  }

  void main() {
    vec2 uvA = coverUv(vUv, uAspectA, uPlaneAspect);
    vec2 uvB = coverUv(vUv, uAspectB, uPlaneAspect);

    vec4 colorA = texture2D(uTexA, clamp(uvA, 0.0, 1.0));
    vec4 colorB = texture2D(uTexB, clamp(uvB, 0.0, 1.0));

    // Pure sRGB pass-through smooth crossfade — zero distortion, zero wave, zero zoom
    vec3 blended = mix(colorA.rgb, colorB.rgb, smoothstep(0.0, 1.0, uMix));

    gl_FragColor = vec4(blended, 1.0);
  }
`;

// Deterministic PRNG for atmospheric 3D dust motes
function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createMoteTexture() {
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
  grad.addColorStop(0, "rgba(245, 232, 208, 1)");
  grad.addColorStop(0.35, "rgba(200, 178, 142, 0.5)");
  grad.addColorStop(1, "rgba(200, 178, 142, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function findNearestLoadedIndex(images, targetIndex) {
  if (images[targetIndex]?.complete && images[targetIndex]?.naturalWidth > 0) {
    return targetIndex;
  }
  const maxOffset = Math.max(targetIndex, images.length - 1 - targetIndex);
  for (let delta = 1; delta <= maxOffset; delta += 1) {
    const prev = targetIndex - delta;
    if (prev >= 0 && images[prev]?.complete && images[prev]?.naturalWidth > 0) {
      return prev;
    }
    const next = targetIndex + delta;
    if (
      next < images.length &&
      images[next]?.complete &&
      images[next]?.naturalWidth > 0
    ) {
      return next;
    }
  }
  return -1;
}

/**
 * Three.js WebGL continuous scroll sequence renderer with custom GLSL
 * crossfade/depth shader, damped 3D camera parallax, subtle atmospheric
 * particles, and bounded LRU GPU texture caching across all 512 frames.
 *
 * @param {{
 *   imagesRef: React.MutableRefObject<HTMLImageElement[]>,
 *   targetFrameRef: React.MutableRefObject<number>,
 *   currentFrameRef: React.MutableRefObject<number>,
 *   totalFrames: number,
 *   onActiveIndexChange: (index: number) => void,
 * }} props
 */
export default function ThreeHeroCanvas({
  imagesRef,
  targetFrameRef,
  currentFrameRef,
  totalFrames,
  onActiveIndexChange,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || totalFrames === 0) return undefined;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x0b0907, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.domElement.className = "block h-full w-full";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0907);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
    const BASE_CAMERA_Z = 4.2;
    camera.position.set(0, 0, BASE_CAMERA_Z);

    // Use NoColorSpace in custom ShaderMaterial so WebGL outputs exact source sRGB pixels untouched
    const fallbackData = new Uint8Array([11, 9, 7, 255]);
    const fallbackTex = new THREE.DataTexture(fallbackData, 1, 1);
    fallbackTex.colorSpace = THREE.NoColorSpace;
    fallbackTex.needsUpdate = true;

    const uniforms = {
      uTexA: { value: fallbackTex },
      uTexB: { value: fallbackTex },
      uMix: { value: 0 },
      uAspectA: { value: 16 / 9 },
      uAspectB: { value: 16 / 9 },
      uPlaneAspect: { value: 16 / 9 },
      uVelocity: { value: 0 },
      uTime: { value: 0 },
    };

    const planeGeo = new THREE.PlaneGeometry(1, 1, 24, 14);
    const planeMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
    });
    const frameMesh = new THREE.Mesh(planeGeo, planeMat);
    scene.add(frameMesh);

    // Subtle atmospheric golden dust motes in foreground 3D space
    const moteCount = 65;
    const motePositions = new Float32Array(moteCount * 3);
    const rand = seededRandom(2026);
    for (let i = 0; i < moteCount; i += 1) {
      motePositions[i * 3] = (rand() - 0.5) * 9.5;
      motePositions[i * 3 + 1] = (rand() - 0.5) * 5.8;
      motePositions[i * 3 + 2] = rand() * 2.2 + 0.35;
    }

    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(motePositions, 3)
    );
    const moteTexture = createMoteTexture();
    const moteMat = new THREE.PointsMaterial({
      map: moteTexture,
      color: 0xe6cfa8,
      size: 0.055,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Store responsive base scale so scroll scale composes cleanly on top
    const baseScale = { x: 1, y: 1 };

    // Fit hero plane cleanly to fill the camera frustum with generous overscan for 3D tilt
    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      const aspect = width / height;

      renderer.setSize(width, height, false);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();

      const visibleHeight =
        2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * BASE_CAMERA_Z;
      const visibleWidth = visibleHeight * aspect;
      const overscan = 1.0;

      baseScale.x = visibleWidth * overscan;
      baseScale.y = visibleHeight * overscan;
      frameMesh.scale.set(baseScale.x, baseScale.y, 1);
      uniforms.uPlaneAspect.value = aspect;
    };

    updateSize();
    window.addEventListener("resize", updateSize);

    // Keep background completely stationary when moving the cursor
    const mouseTarget = { x: 0, y: 0 };
    const mouseSmoothed = { x: 0, y: 0 };
    const enableMouse = false;

    // Bounded LRU GPU texture cache so VRAM stays low across all 512 frames
    const MAX_CACHED_TEXTURES = 32;
    const textureCache = new Map();

    const getTextureForIndex = (index) => {
      if (index < 0) return null;
      const img = imagesRef.current[index];
      if (!img || !img.complete || img.naturalWidth === 0) return null;

      if (textureCache.has(index)) {
        const existing = textureCache.get(index);
        textureCache.delete(index);
        textureCache.set(index, existing);
        return existing;
      }

      const texture = new THREE.Texture(img);
      texture.colorSpace = THREE.NoColorSpace;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
      texture.needsUpdate = true;

      const entry = {
        texture,
        aspect: img.naturalWidth / img.naturalHeight,
      };
      textureCache.set(index, entry);

      // Evict oldest GPU textures outside the active scroll window
      if (textureCache.size > MAX_CACHED_TEXTURES) {
        const oldestKey = textureCache.keys().next().value;
        if (oldestKey !== undefined && oldestKey !== index) {
          const evicted = textureCache.get(oldestKey);
          if (
            evicted &&
            evicted.texture !== uniforms.uTexA.value &&
            evicted.texture !== uniforms.uTexB.value
          ) {
            evicted.texture.dispose();
            textureCache.delete(oldestKey);
          }
        }
      }

      return entry;
    };

    let rafId = 0;
    let lastTime = performance.now();
    let lastActiveIndex = -1;
    let smoothedVelocity = 0;
    const lookTarget = new THREE.Vector3(0, 0, 0);

    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      uniforms.uTime.value += dt;

      // Exponential frame-rate independent damping tuned with Lenis for zero double-lag
      const target = targetFrameRef.current;
      const current = currentFrameRef.current;
      const nextValue = THREE.MathUtils.damp(current, target, 10, dt);
      const velocity = (nextValue - current) / Math.max(dt, 0.008);
      smoothedVelocity = THREE.MathUtils.damp(
        smoothedVelocity,
        velocity,
        8,
        dt
      );
      currentFrameRef.current =
        Math.abs(target - nextValue) < 0.001 ? target : nextValue;

      const totalTransitions = Math.max(totalFrames - 1, 1);
      const normalizedProgress = currentFrameRef.current / totalTransitions;

      const roundedIndex = Math.max(
        0,
        Math.min(totalFrames - 1, Math.round(currentFrameRef.current))
      );
      if (roundedIndex !== lastActiveIndex) {
        lastActiveIndex = roundedIndex;
        onActiveIndexChange(roundedIndex);
      }

      // Resolve base & next frame textures (nearest fallback prevents any black frame)
      const baseIndex = Math.max(
        0,
        Math.min(totalFrames - 1, Math.floor(currentFrameRef.current))
      );
      const nextIndex = Math.min(totalFrames - 1, baseIndex + 1);
      const fraction = currentFrameRef.current - baseIndex;

      const loadedBaseIdx = findNearestLoadedIndex(imagesRef.current, baseIndex);
      const loadedNextIdx = findNearestLoadedIndex(imagesRef.current, nextIndex);

      const entryA = getTextureForIndex(loadedBaseIdx);
      const entryB = getTextureForIndex(loadedNextIdx);

      if (entryA) {
        uniforms.uTexA.value = entryA.texture;
        uniforms.uAspectA.value = entryA.aspect;
      }
      if (entryB && loadedNextIdx !== loadedBaseIdx) {
        uniforms.uTexB.value = entryB.texture;
        uniforms.uAspectB.value = entryB.aspect;
        uniforms.uMix.value = fraction;
      } else if (entryA) {
        uniforms.uTexB.value = entryA.texture;
        uniforms.uAspectB.value = entryA.aspect;
        uniforms.uMix.value = 0;
      }

      uniforms.uVelocity.value = prefersReducedMotion
        ? 0
        : THREE.MathUtils.clamp(smoothedVelocity * 0.045, -1, 1);

      // Keep plane & camera 100% still — only smooth scroll crossfading between frames moves
      frameMesh.rotation.set(0, 0, 0);
      frameMesh.position.set(0, 0, 0);
      frameMesh.scale.set(baseScale.x, baseScale.y, 1);
      camera.position.set(0, 0, BASE_CAMERA_Z);
      lookTarget.set(0, 0, 0);
      camera.lookAt(lookTarget);

      void mouseTarget;
      void mouseSmoothed;
      void enableMouse;
      void normalizedProgress;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateSize);

      textureCache.forEach(({ texture }) => texture.dispose());
      textureCache.clear();
      fallbackTex.dispose();
      moteTexture?.dispose();
      planeGeo.dispose();
      planeMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [imagesRef, targetFrameRef, currentFrameRef, totalFrames, onActiveIndexChange]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative h-full w-full overflow-hidden"
    />
  );
}
