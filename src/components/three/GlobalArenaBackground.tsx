import { useCallback, useEffect, useState } from 'react';
import * as THREE from 'three';
import { addBox, createBugBot, createElectricPortal } from '../../three/robotFactory';
import { ThreeCanvasHost, type FrameUpdater, type SceneBuilderContext } from './ThreeCanvasHost';

export type BackgroundVariant = 'arena' | 'how' | 'register' | 'hunt' | 'coding' | 'results' | 'admin';

const FLOATING_SYMBOLS = [
  { sym: '</>', top: '14%', left: '6%', speed: 12 },
  { sym: '{}', top: '28%', left: '91%', speed: 16 },
  { sym: '01', top: '62%', left: '4%', speed: 10 },
  { sym: '++', top: '76%', left: '92%', speed: 14 },
  { sym: '%', top: '44%', left: '88%', speed: 18 },
  { sym: '=>', top: '84%', left: '14%', speed: 11 },
];

export function GlobalArenaBackground({ variant = 'arena' }: { variant?: BackgroundVariant }) {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const isQuiet = variant === 'coding';

  useEffect(() => {
    if (isQuiet) return;
    const onMove = (e: PointerEvent) => {
      setMouse({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isQuiet]);

  const buildScene = useCallback(
    (ctx: SceneBuilderContext): FrameUpdater => {
      const { scene, mats, isMobile } = ctx;
      scene.fog = new THREE.FogExp2(0x09090a, 0.055);

      const grid = new THREE.GridHelper(80, 72, 0xbc774d, 0x3b2c22);
      grid.position.set(0, -4.1, 0);
      (grid.material as THREE.Material).transparent = true;
      (grid.material as THREE.Material).opacity = isQuiet ? 0.14 : 0.24;
      scene.add(grid);

      // Floating Orange Particles / Digital Dust
      const dustCount = isMobile ? 220 : isQuiet ? 240 : 650;
      const positions = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        positions[i * 3] = Math.random() * 34 - 17;
        positions[i * 3 + 1] = Math.random() * 20 - 10;
        positions[i * 3 + 2] = Math.random() * -16 + 2;
      }
      const dustGeom = new THREE.BufferGeometry();
      dustGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const dust = new THREE.Points(
        dustGeom,
        new THREE.PointsMaterial({
          size: 0.055,
          color: 0xffab69,
          transparent: true,
          opacity: isQuiet ? 0.32 : 0.65,
        }),
      );
      scene.add(dust);

      // Subtle Rotating Portal Ring placed uniquely per page variant
      const portal = createElectricPortal(6.2);
      const portalPos: Record<BackgroundVariant, [number, number, number]> = {
        arena: [4.2, 0.8, -5.5],
        how: [-4.4, 0.2, -5.8],
        register: [-3.8, -0.4, -5.2],
        hunt: [0, 1.4, -6.2],
        coding: [4.6, -1.6, -7.2],
        results: [0, 0.5, -5.0],
        admin: [4.0, 0.6, -5.8],
      };
      portal.position.set(...portalPos[variant]);
      (portal.material as THREE.ShaderMaterial).uniforms.dim.value = isQuiet ? 0.22 : 0.48;
      scene.add(portal);

      // Small Moving Metallic Cubes
      const cubeOffsets = variant === 'how' ? [-5.2, 4.8, -3.5] : [-4.5, 4.6, 5.2];
      const cubes = cubeOffsets.map((xPos, i) => {
        const c = addBox(
          scene,
          i % 2 ? mats.bronze : mats.black,
          0.32,
          0.32,
          0.32,
          0.04,
          xPos,
          (i - 1) * 2.1,
          -3.2 - i,
          1,
        );
        c.add(
          new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(0.32, 0.32, 0.32)),
            new THREE.LineBasicMaterial({ color: 0xff8239, transparent: true, opacity: 0.6 }),
          ),
        );
        return c;
      });

      // Companion 3D Robotic Bug Bots (skipped on coding view to keep distraction zero)
      const bugCount = isQuiet ? 0 : isMobile ? 1 : 2;
      const bugs = Array.from({ length: bugCount }).map((_, idx) => {
        const rig = createBugBot(mats);
        rig.root.scale.setScalar(0.36);
        scene.add(rig.root);
        return { rig, idx };
      });

      return (t, { mouse: ptr }) => {
        dust.rotation.y = t * 0.014;
        dust.rotation.z = t * 0.008;
        (portal.material as THREE.ShaderMaterial).uniforms.phase.value = t * 0.7;
        portal.rotation.y = ptr.x * 0.08;
        portal.rotation.x = ptr.y * 0.06;

        cubes.forEach((c, i) => {
          c.rotation.set(t * 0.35 + i, t * 0.45 + i, 0.4);
          c.position.y += Math.sin(t + i) * 0.002;
        });

        bugs.forEach(({ rig, idx }) => {
          const dir = idx % 2 === 0 ? 1 : -1;
          const baseSide = idx % 2 === 0 ? 4.8 : -4.8;
          rig.root.position.set(
            baseSide + Math.cos(t * 0.55 + idx) * 0.9 + ptr.x * 0.25,
            (idx === 0 ? 1.8 : -1.5) + Math.sin(t * 1.1 + idx * 2) * 0.55,
            -2.2,
          );
          rig.root.rotation.y = dir * 0.6 + Math.sin(t * 0.6) * 0.25;
          rig.wingL.rotation.z = 0.28 + Math.sin(t * 20 + idx) * 0.32;
          rig.wingR.rotation.z = -0.28 - Math.sin(t * 20 + idx) * 0.32;
          rig.head.rotation.y = ptr.x * 0.28;
        });
      };
    },
    [variant, isQuiet],
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#09090A]">
      {/* Subtle Orange Atmospheric Radial Glows */}
      <div
        className="absolute inset-0"
        style={{
          background:
            variant === 'results'
              ? 'radial-gradient(ellipse at 50% 35%, rgba(255, 130, 57, 0.2), transparent 55%), radial-gradient(ellipse at bottom, rgba(255, 88, 23, 0.12), transparent 60%)'
              : 'radial-gradient(ellipse at 82% 24%, rgba(255, 130, 57, 0.14), transparent 45%), radial-gradient(ellipse at 12% 85%, rgba(255, 171, 105, 0.08), transparent 55%)',
        }}
      />

      {/* WebGL Three.js Layer */}
      <ThreeCanvasHost cameraZ={9.5} fov={45} buildScene={buildScene} />

      {/* Subtle Floating Programming Symbols */}
      {!isQuiet &&
        FLOATING_SYMBOLS.map((item, idx) => (
          <div
            key={idx}
            className="absolute font-mono text-xs font-bold text-[#FF8239]/25 select-none"
            style={{
              top: item.top,
              left: item.left,
              transform: `translate3d(${mouse.x * item.speed}px, ${mouse.y * item.speed}px, 0)`,
              transition: 'transform 0.25s ease-out',
            }}
          >
            {item.sym}
          </div>
        ))}
    </div>
  );
}
