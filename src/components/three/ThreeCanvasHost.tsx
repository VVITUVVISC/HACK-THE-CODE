import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createArenaMaterials, disposeThreeResources, type ArenaMaterials } from '../../three/robotFactory';

export interface SceneBuilderContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  mats: ArenaMaterials;
  isMobile: boolean;
  width: number;
  height: number;
  mouse: { x: number; y: number };
}

export type FrameUpdater = (t: number, ctx: SceneBuilderContext) => void;

interface ThreeCanvasHostProps {
  className?: string;
  cameraZ?: number;
  fov?: number;
  fallback?: React.ReactNode;
  buildScene: (ctx: SceneBuilderContext) => FrameUpdater;
}

export function ThreeCanvasHost({
  className = '',
  cameraZ = 9,
  fov = 42,
  fallback,
  buildScene,
}: ThreeCanvasHostProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;
    const isMobile = window.innerWidth <= 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !isMobile, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 120);
    camera.position.z = cameraZ;

    const mats = createArenaMaterials();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x9faec7, 1.65));
    const d1 = new THREE.DirectionalLight(0xfff6ed, 2.4);
    d1.position.set(4, 7, 5);
    scene.add(d1);
    const d2 = new THREE.DirectionalLight(0xdadde4, 2.8);
    d2.position.set(-6, 1, 0);
    scene.add(d2);
    const d3 = new THREE.DirectionalLight(0xff6418, 4.5);
    d3.position.set(4, 1, -3);
    scene.add(d3);

    container.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const mouse = { x: 0, y: 0 };
    const ctx: SceneBuilderContext = {
      scene,
      camera,
      mats,
      isMobile,
      width: Math.max(1, container.clientWidth),
      height: Math.max(1, container.clientHeight),
      mouse,
    };
    const updateFrame = buildScene(ctx);

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      ctx.width = w;
      ctx.height = h;
      ctx.isMobile = window.innerWidth < 768 || w < 768;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, ctx.isMobile ? 1.25 : 1.6));
      renderer.setSize(w, h, false);
      if (reducedMotion) {
        updateFrame(0, ctx);
        renderer.render(scene, camera);
      }
    };
    resize();

    let roRaf = 0;
    const onResizeObserved = () => {
      cancelAnimationFrame(roRaf);
      roRaf = requestAnimationFrame(resize);
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResizeObserved) : null;
    ro?.observe(container);

    let isVisible = true;
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.05 },
          )
        : null;
    io?.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      mouse.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouse.y = (0.5 - (e.clientY - rect.top) / rect.height) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    const startMs = performance.now();

    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop);
      if (document.hidden || !isVisible) return;
      const t = reducedMotion ? 0 : (now - startMs) * 0.001;
      updateFrame(t, ctx);
      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      updateFrame(0, ctx);
      renderer.render(scene, camera);
    } else {
      rafId = requestAnimationFrame(renderLoop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(roRaf);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      disposeThreeResources(scene, renderer);
    };
  }, [buildScene, cameraZ, fov]);

  if (webglFailed && fallback) {
    return <div className={className}>{fallback}</div>;
  }

  return <div ref={containerRef} className={`relative h-full w-full ${className}`} />;
}
