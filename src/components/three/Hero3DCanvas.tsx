import { useCallback } from 'react';
import * as THREE from 'three';
import {
  addBox,
  addGroup,
  addTube,
  createBugBot,
  createElectricPortal,
  createFloatingLaptop,
  createHeroRobot,
  createStopwatch3D,
  createTrophyCup,
} from '../../three/robotFactory';
import { ThreeCanvasHost, type FrameUpdater, type SceneBuilderContext } from './ThreeCanvasHost';

export function Hero3DCanvas() {
  const buildScene = useCallback((ctx: SceneBuilderContext): FrameUpdater => {
    const { scene, mats, isMobile } = ctx;

    scene.fog = new THREE.FogExp2(0x09090a, 0.042);

    // Perspective Grid Floor
    const grid = new THREE.GridHelper(90, 90, 0xbc774d, 0x8b8290);
    grid.position.set(0, -3.55, 0);
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.28;
    scene.add(grid);

    // Twinkling Starfield & Digital Dust
    const starCount = isMobile ? 450 : 1200;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      positions[i * 3] = Math.random() * 44 - 22;
      positions[i * 3 + 1] = Math.random() * 24 - 12;
      positions[i * 3 + 2] = Math.random() * -20 + 3;
    }
    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const stars = new THREE.Points(
      starGeom,
      new THREE.PointsMaterial({ size: 0.05, color: 0xffd7b8, transparent: true, opacity: 0.78 }),
    );
    scene.add(stars);

    // Stage containing Hero Robot, Pad, Portal, Trophy & Decor
    const applyStageLayout = (width: number, height: number) => {
      const compact = width < 768;
      if (compact) {
        const aspect = width / Math.max(1, height);
        const s = aspect < 1.02 ? 0.68 : 0.74;
        stage.position.set(-0.08, 0.12, 0);
        stage.scale.setScalar(s);
      } else if (width < 1100) {
        stage.position.set(2.48, 0.08, 0);
        stage.scale.setScalar(0.72);
      } else {
        stage.position.set(2.35, 0.1, 0);
        stage.scale.setScalar(0.92);
      }
    };

    const stage = addGroup(scene, isMobile ? -0.08 : 2.35, isMobile ? 0.12 : 0.1, 0);
    applyStageLayout(ctx.width, ctx.height);

    const robot = createHeroRobot(mats, isMobile ? 2 : 3);
    stage.add(robot.root);

    const portal = createElectricPortal(7.45);
    portal.position.set(0.38, 0.13, -1.55);
    stage.add(portal);

    const cup = createTrophyCup(mats);
    cup.scale.setScalar(0.5);
    cup.rotation.set(0.15, -0.34, -0.27);
    stage.add(cup);

    const decor = addGroup(stage);
    const laptop = createFloatingLaptop(mats);
    laptop.position.set(-2.9, -0.98, 0);
    laptop.rotation.set(0.36, 0.55, -0.26);
    decor.add(laptop);

    const watch = createStopwatch3D(mats);
    watch.position.set(2.77, -1.55, 0);
    watch.rotation.z = -0.38;
    watch.scale.setScalar(0.84);
    decor.add(watch);

    // Code brackets < / >
    const brackets = addGroup(decor, -2.77, 1.54, 0);
    for (const s of [-1, 1]) {
      addTube(brackets, mats.pearl, [[0.25 * s, 0.26, 0], [s * 0.53, 0, 0], [s * 0.25, -0.26, 0]], 0.055);
    }
    addBox(brackets, mats.pearl, 0.09, 0.77, 0.09, 0.04, 0, 0, 0, 1).rotation.z = -0.3;
    brackets.rotation.z = 0.23;

    // 4 Edge-Lit Metallic Cubes
    const cubes = [
      [-2.05, 2.66],
      [2.58, 2.25],
      [-2.52, -1.96],
      [3.15, -0.57],
    ].map(([cx, cy], i) => {
      const c = addBox(decor, i % 2 ? mats.bronze : mats.black, 0.34, 0.34, 0.34, 0.035, cx, cy, 0, 1);
      c.add(
        new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(0.34, 0.34, 0.34)),
          new THREE.LineBasicMaterial({ color: i % 2 ? 0xff9c55 : 0xfff6ee }),
        ),
      );
      return c;
    });

    // Companion Flying Robotic Bug Bots around the hero robot
    const bugs = [0, 1, 2].map((idx) => {
      const rig = createBugBot(mats);
      rig.root.scale.setScalar(0.42);
      stage.add(rig.root);
      return { rig, idx };
    });

    return (t, frameCtx) => {
      const { mouse, width, height } = frameCtx;
      applyStageLayout(width, height);
      const compact = width < 768;

      stars.rotation.z = t * 0.008;

      const portalMat = portal.material as THREE.ShaderMaterial;
      portalMat.uniforms.phase.value = t;
      portal.rotation.y = -0.08 + mouse.x * 0.12;
      portal.rotation.x = mouse.y * 0.08;

      // Hero Robot breathing, blinking, waving & pointer tracking
      robot.eyes.scale.y = 1 - 0.94 * Math.pow(Math.max(0, Math.sin(t * 1.3)), 190);
      robot.bot.position.y = Math.sin(t * 2.4) * 0.06;
      robot.bot.rotation.y = -0.28 + mouse.x * 0.1;
      robot.head.rotation.y = mouse.x * 0.32;
      robot.head.rotation.x = -mouse.y * 0.2;
      robot.eyes.position.x = mouse.x * 0.16;
      robot.eyes.position.y = mouse.y * 0.12;

      for (const { arm, elbow, hand, s } of robot.arms) {
        const wave = s === 1;
        arm.rotation.z = s * (wave ? 1.09 : 0.32);
        elbow.rotation.z = s * (wave ? 1.54 + Math.sin(t * 5) * 0.18 : 0.03);
        elbow.rotation.x = -0.15;
        hand.rotation.z = wave ? Math.sin(t * 5) * 0.18 : 0;
      }

      decor.position.y = Math.sin(t * 1.6) * 0.09;
      cubes.forEach((c, i) => c.rotation.set(t * 0.6 + i, t + i, 0.5));
      cup.position.set(2.94, 0.69 + Math.cos(t * 2) * 0.08, 0);

      bugs.forEach(({ rig, idx }) => {
        const angle = t * (0.85 + idx * 0.18) + idx * 2.1;
        const radius = (compact ? 2.15 : 2.6) + idx * (compact ? 0.34 : 0.45);
        rig.root.position.set(
          Math.cos(angle) * radius,
          -0.6 + idx * 0.85 + Math.sin(t * 2.3 + idx) * 0.24,
          Math.sin(angle) * 1.3 - 0.3,
        );
        rig.root.rotation.y = -angle + Math.PI * 0.5;
        rig.wingL.rotation.z = 0.25 + Math.sin(t * 22 + idx) * 0.35;
        rig.wingR.rotation.z = -0.25 - Math.sin(t * 22 + idx) * 0.35;
        rig.head.rotation.y = mouse.x * 0.35;
      });
    };
  }, []);

  return (
    <ThreeCanvasHost
      cameraZ={11.5}
      fov={44}
      buildScene={buildScene}
      fallback={
        <div className="flex h-full w-full items-center justify-center rounded-2xl border border-[#FF8239]/25 bg-[#191512]/80 p-8 text-center">
          <p className="font-display text-sm text-[#FFAB69]">3D ARENA READY</p>
        </div>
      }
    />
  );
}
