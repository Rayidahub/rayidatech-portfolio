'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface Hero3DCanvasProps {
  modelUrl?: string | null;
  fallbackImage?: string | null;
  enableFloating?: boolean;
  enableMouseInteraction?: boolean;
  enableEntranceAnimation?: boolean;
  floatingIntensity?: number;
  rotationSpeed?: number;
  modelScale?: number;
  ambientGlowIntensity?: number;
}

export default function Hero3DCanvas({
  modelUrl,
  fallbackImage,
  enableFloating = true,
  enableMouseInteraction = true,
  enableEntranceAnimation = true,
  floatingIntensity = 1,
  rotationSpeed = 0.4,
  modelScale = 1,
  ambientGlowIntensity = 0.6,
}: Hero3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadState, setLoadState] = useState<'idle' | 'loading' | 'ready' | 'error'>(
    modelUrl ? 'loading' : 'idle'
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !modelUrl) {
      setLoadState(modelUrl ? 'loading' : 'idle');
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId = 0;
    let isDisposed = false;

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setLoadState('error');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    // Add studio environment reflections so 3D surfaces look rich & dimensional
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Brand-complementing studio lighting
    const hemiLight = new THREE.HemisphereLight(0xccccff, 0x1a1a2e, 1.1);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(3, 5, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xccccff, 1.0);
    fillLight.position.set(-4, -2, 4);
    scene.add(fillLight);

    const purpleRim = new THREE.PointLight(0x8000ff, 2.5 * ambientGlowIntensity, 15);
    purpleRim.position.set(-3.5, 2, 1);
    scene.add(purpleRim);

    const cyanFill = new THREE.PointLight(0x00d1ff, 2.0 * ambientGlowIntensity, 15);
    cyanFill.position.set(3.5, -2, 2);
    scene.add(cyanFill);

    const pivot = new THREE.Group();
    scene.add(pivot);

    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (!enableMouseInteraction || prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetMouseX = nx * 0.35;
      targetMouseY = ny * 0.25;
    };

    const handlePointerLeave = () => {
      targetMouseX = 0;
      targetMouseY = 0;
    };

    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');

    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    setLoadState('loading');
    let entranceProgress = enableEntranceAnimation && !prefersReducedMotion ? 0 : 1;

    loader.load(
      modelUrl,
      (gltf) => {
        if (isDisposed) return;
        const model = gltf.scene;

        // Auto-center & normalize scale
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const normalizedScale = (3.1 / maxDim) * modelScale;

        // Enhance material richness so the 3D logo isn't flat grey
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            const mat = mesh.material as THREE.MeshStandardMaterial;
            if (mat && mat.isMeshStandardMaterial) {
              mat.metalness = Math.max(mat.metalness ?? 0, 0.35);
              mat.roughness = Math.min(mat.roughness ?? 0.5, 0.28);
              mat.envMapIntensity = 1.4;
              mat.needsUpdate = true;
            }
          }
        });

        model.position.sub(center);
        pivot.add(model);
        pivot.scale.setScalar(normalizedScale * (entranceProgress === 0 ? 0.85 : 1));

        setLoadState('ready');

        const clock = new THREE.Clock();
        const animate = () => {
          if (isDisposed) return;
          animationFrameId = requestAnimationFrame(animate);

          const elapsed = clock.getElapsedTime();

          // Smooth entrance scale
          if (entranceProgress < 1) {
            entranceProgress = Math.min(1, entranceProgress + 0.04);
            const eased = 1 - Math.pow(1 - entranceProgress, 3);
            pivot.scale.setScalar(normalizedScale * (0.85 + 0.15 * eased));
          }

          // Smooth suspended hover + gentle front-facing sway
          let idleY = 0;
          let idleRotY = 0;
          let idleRotZ = 0;
          if (enableFloating && !prefersReducedMotion) {
            idleY = Math.sin(elapsed * 1.5) * 0.16 * floatingIntensity;
            idleRotY = Math.sin(elapsed * 0.75 * Math.max(0.25, rotationSpeed)) * 0.32;
            idleRotZ = Math.cos(elapsed * 1.1) * 0.035;
          }

          // Smooth mouse perspective
          currentMouseX += (targetMouseX - currentMouseX) * 0.08;
          currentMouseY += (targetMouseY - currentMouseY) * 0.08;
          pivot.position.y = idleY;
          pivot.rotation.y = idleRotY + currentMouseX * 0.45;
          pivot.rotation.x = currentMouseY * 0.35;
          pivot.rotation.z = idleRotZ - currentMouseX * 0.12;

          renderer.render(scene, camera);
        };

        animate();
      },
      undefined,
      () => {
        if (!isDisposed) setLoadState('error');
      }
    );

    const handleResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth || 500;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      dracoLoader.dispose();
      envTexture.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, [
    modelUrl,
    enableFloating,
    enableMouseInteraction,
    enableEntranceAnimation,
    floatingIntensity,
    rotationSpeed,
    modelScale,
    ambientGlowIntensity,
  ]);

  return (
    <div className="relative w-full h-[320px] sm:h-[400px] lg:h-[500px] flex items-center justify-center">
      {/* Subtle ambient brand glow */}
      <div
        className="pointer-events-none absolute inset-0 rounded-full blur-3xl transition-opacity duration-700"
        style={{
          opacity: Math.min(0.65, 0.25 + ambientGlowIntensity * 0.35),
          background:
            'radial-gradient(circle at 50% 50%, rgba(128, 0, 255, 0.32), rgba(0, 209, 255, 0.16) 50%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      {/* Three.js Canvas Mount */}
      <div
        ref={containerRef}
        className={`relative z-10 w-full h-full transition-opacity duration-700 ${
          loadState === 'ready' ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Soft suspended ground shadow */}
      {loadState === 'ready' && (
        <div
          className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 w-44 sm:w-56 h-6 rounded-full bg-black/60 blur-xl"
          aria-hidden="true"
        />
      )}

      {/* Fallback Image or Clean Stage */}
      {loadState !== 'ready' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          {fallbackImage ? (
            <img
              src={fallbackImage}
              alt="Rayida Tech 3D Brand"
              className="max-h-[75%] max-w-[75%] object-contain drop-shadow-2xl"
            />
          ) : (
            <div className="glass rounded-2xl border border-(--line) px-6 py-4 text-center">
              <p className="font-mono-tight text-xs uppercase tracking-[0.2em] text-secondary">
                {loadState === 'loading'
                  ? 'Loading 3D Experience...'
                  : '3D Logo Stage Ready'}
              </p>
              <p className="text-xs text-mist-2 mt-1">
                Upload your GLB / GLTF model in Admin → Hero Section
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
