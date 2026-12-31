'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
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

const STUDIO_HDR_URL = '/models/studio.hdr';

/** Critically-tuned spring used for every animated axis (gives the "physical weight" feel). */
interface Spring {
  value: number;
  velocity: number;
}

function stepSpring(s: Spring, target: number, stiffness: number, damping: number, dt: number) {
  const accel = -stiffness * (s.value - target) - damping * s.velocity;
  s.velocity += accel * dt;
  s.value += s.velocity * dt;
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
  const mountRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const [loadState, setLoadState] = useState<'idle' | 'loading' | 'ready' | 'error'>(
    modelUrl ? 'loading' : 'idle'
  );

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !modelUrl) {
      setLoadState('idle');
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const allowPointer = enableMouseInteraction && !reducedMotion && !coarsePointer;
    const animate = !reducedMotion;

    let disposed = false;
    let frameId = 0;
    let inView = true;

    // ── Renderer ────────────────────────────────────────────────
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setLoadState('error');
      return;
    }
    const getSize = () => ({ w: mount.clientWidth || 500, h: mount.clientHeight || 500 });
    const { w, h } = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarsePointer ? 1.5 : 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    // ── Scene & camera ──────────────────────────────────────────
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 100);
    camera.position.set(0, 0, 7.4);

    // Instant studio reflections, upgraded to the Blender studio HDR once it streams in
    const pmrem = new THREE.PMREMGenerator(renderer);
    let envTexture: THREE.Texture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.9;

    new HDRLoader().load(
      STUDIO_HDR_URL,
      (hdr) => {
        if (disposed) {
          hdr.dispose();
          return;
        }
        const next = pmrem.fromEquirectangular(hdr).texture;
        hdr.dispose();
        envTexture.dispose();
        envTexture = next;
        scene.environment = next;
      },
      undefined,
      () => {
        /* keep RoomEnvironment fallback */
      }
    );

    // Brand rim lighting (purple left, cyan right) for edge definition against the dark hero
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(2.5, 4, 6);
    scene.add(key);

    const purpleRim = new THREE.SpotLight(0x8000ff, 60 * ambientGlowIntensity, 20, Math.PI / 5, 0.6, 1.6);
    purpleRim.position.set(-5, 3, -3);
    scene.add(purpleRim);

    const cyanRim = new THREE.SpotLight(0x00d1ff, 45 * ambientGlowIntensity, 20, Math.PI / 5, 0.6, 1.6);
    cyanRim.position.set(5, -2, -3);
    scene.add(cyanRim);

    // ── Suspension rig: anchor (hang point) → swing → model offset below it ──
    const anchor = new THREE.Group();
    const swing = new THREE.Group();
    anchor.add(swing);
    scene.add(anchor);

    // ── Pointer input ───────────────────────────────────────────
    const pointer = { x: 0, y: 0, active: false, lastX: 0, lastT: 0 };
    const springs = {
      rotY: { value: 0, velocity: 0 } as Spring,
      rotX: { value: 0, velocity: 0 } as Spring,
      swingZ: { value: 0, velocity: 0 } as Spring,
      lift: { value: enableEntranceAnimation && animate ? 1.4 : 0, velocity: 0 } as Spring,
      scale: { value: enableEntranceAnimation && animate ? 0.82 : 1, velocity: 0 } as Spring,
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!allowPointer) return;
      const rect = mount.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      const now = performance.now();
      const dt = Math.max(16, now - pointer.lastT) / 1000;
      // Fast cursor sweeps "push" the suspended logo, like nudging a hanging object
      if (pointer.active) {
        const vx = (nx - pointer.lastX) / dt;
        springs.swingZ.velocity += THREE.MathUtils.clamp(-vx * 0.06, -0.6, 0.6);
      }
      pointer.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointer.y = THREE.MathUtils.clamp(ny, -1, 1);
      pointer.lastX = nx;
      pointer.lastT = now;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
      pointer.active = false;
    };
    // Listen on the whole hero so the logo reacts as the visitor reads the headline
    const interactionTarget = (mount.closest('section') as HTMLElement | null) ?? mount;
    interactionTarget.addEventListener('pointermove', onPointerMove);
    interactionTarget.addEventListener('pointerleave', onPointerLeave);

    // ── Pause rendering when offscreen or tab hidden ────────────
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
    });
    io.observe(mount);

    // ── Load model ──────────────────────────────────────────────
    setLoadState('loading');
    let baseScale = 1;

    new GLTFLoader().load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;

        // Respect the authored Blender materials; only tune reflection strength
        model.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (!mesh.isMesh) return;
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach((m) => {
            const std = m as THREE.MeshStandardMaterial;
            if (std.isMeshStandardMaterial) {
              std.envMapIntensity = 1.15;
              if (std.map) std.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
            }
          });
        });

        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        baseScale = (3.4 / (Math.max(size.x, size.y) || 1)) * modelScale;

        // Hang point sits above the logo so tilts read as a suspended, weighted swing
        const hangOffset = (size.y / 2) * baseScale + 0.9;
        model.position.copy(center).multiplyScalar(-1);
        const holder = new THREE.Group();
        holder.add(model);
        holder.scale.setScalar(baseScale);
        holder.position.y = -hangOffset;
        swing.add(holder);
        anchor.position.y = hangOffset;

        setLoadState('ready');
      },
      undefined,
      () => {
        if (!disposed) setLoadState('error');
      }
    );

    // ── Animation loop ──────────────────────────────────────────
    const clock = new THREE.Clock();
    const float = enableFloating && animate ? floatingIntensity : 0;
    const turnSpeed = Math.max(0.15, rotationSpeed);

    const tick = () => {
      if (disposed) return;
      frameId = requestAnimationFrame(tick);
      if (!inView || document.hidden) {
        clock.getDelta();
        return;
      }

      const dt = Math.min(clock.getDelta(), 1 / 30);
      const t = clock.elapsedTime;

      // Idle targets: slow turn revealing the bevel depth + gentle pendulum sway
      const idleTurn = float ? Math.sin(t * 0.55 * turnSpeed) * 0.38 : 0;
      const idleSway = float ? Math.sin(t * 0.9) * 0.035 * float : 0;
      const idleTilt = float ? Math.sin(t * 0.7 + 1.2) * 0.04 * float : 0;

      const targetY = idleTurn * (pointer.active ? 0.35 : 1) + pointer.x * 0.55;
      const targetX = idleTilt + pointer.y * 0.28;

      if (animate) {
        stepSpring(springs.rotY, targetY, 14, 4.2, dt);
        stepSpring(springs.rotX, targetX, 16, 4.6, dt);
        stepSpring(springs.swingZ, idleSway - pointer.x * 0.06, 11, 1.9, dt); // under-damped = natural swing
        stepSpring(springs.lift, 0, 18, 6.5, dt);
        stepSpring(springs.scale, 1, 22, 7.5, dt);
      } else {
        springs.rotY.value = 0.18;
        springs.lift.value = 0;
        springs.scale.value = 1;
      }

      swing.rotation.set(springs.rotX.value, springs.rotY.value, springs.swingZ.value);
      const bob = float ? Math.sin(t * 1.25) * 0.07 * float : 0;
      swing.position.y = springs.lift.value + bob;
      swing.scale.setScalar(springs.scale.value);

      // Ground shadow breathes with the hover height for a real sense of suspension
      if (shadowRef.current) {
        const height = swing.position.y;
        shadowRef.current.style.transform = `translateX(-50%) scale(${(1 - height * 0.45).toFixed(3)})`;
        shadowRef.current.style.opacity = (0.55 - height * 0.35).toFixed(3);
      }

      renderer.render(scene, camera);
    };
    tick();

    // ── Resize ──────────────────────────────────────────────────
    const ro = new ResizeObserver(() => {
      const s = getSize();
      camera.aspect = s.w / s.h;
      // Pull the camera back on narrow stages so the full wordmark always fits
      camera.position.z = s.w / s.h < 0.9 ? 7.4 / Math.max(0.55, s.w / s.h) * 0.9 : 7.4;
      camera.updateProjectionMatrix();
      renderer.setSize(s.w, s.h);
    });
    ro.observe(mount);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      ro.disconnect();
      io.disconnect();
      interactionTarget.removeEventListener('pointermove', onPointerMove);
      interactionTarget.removeEventListener('pointerleave', onPointerLeave);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            const std = m as THREE.MeshStandardMaterial;
            std.map?.dispose();
            m.dispose();
          });
        }
      });
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      mount.innerHTML = '';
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
    <div className="relative w-full h-[340px] sm:h-[420px] lg:h-[540px] flex items-center justify-center">
      {/* Restrained brand atmosphere behind the logo */}
      <div
        className="pointer-events-none absolute inset-[8%] rounded-full blur-3xl"
        style={{
          opacity: Math.min(0.7, 0.25 + ambientGlowIntensity * 0.4),
          background:
            'radial-gradient(circle at 45% 40%, rgba(128, 0, 255, 0.35), rgba(0, 209, 255, 0.14) 55%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      <div
        ref={mountRef}
        className={`relative z-10 w-full h-full transition-opacity duration-700 ${
          loadState === 'ready' ? 'opacity-100' : 'opacity-0'
        }`}
        aria-label="Interactive 3D Rayida Tech logo"
        role="img"
      />

      {/* Contact shadow – scaled live by the animation loop */}
      <div
        ref={shadowRef}
        className={`pointer-events-none absolute bottom-[6%] left-1/2 w-52 sm:w-64 h-5 rounded-[50%] bg-black/70 blur-xl transition-opacity duration-700 ${
          loadState === 'ready' ? '' : 'opacity-0'
        }`}
        style={{ transform: 'translateX(-50%)' }}
        aria-hidden="true"
      />

      {loadState !== 'ready' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          {fallbackImage ? (
            <img
              src={fallbackImage}
              alt="Rayida Tech"
              className="max-h-[70%] max-w-[70%] object-contain drop-shadow-2xl"
            />
          ) : loadState === 'loading' ? (
            <div className="h-28 w-28 rounded-full bg-primary/15 blur-2xl animate-pulse" aria-hidden="true" />
          ) : loadState === 'error' ? (
            <p className="font-mono-tight text-xs uppercase tracking-[0.2em] text-mist-2">
              3D preview unavailable
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
