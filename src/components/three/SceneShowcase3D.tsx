import { useCallback } from 'react';
import * as THREE from 'three';
import {
  addBall,
  addBox,
  addGroup,
  addRing,
  createBugBot,
  createCodeStripTexture,
  createDigitalCalendar3D,
  createDigitalLock3D,
  createElectricPortal,
  createFloatingLaptop,
  createHeroRobot,
  createHologramMap3D,
  createLocationPin3D,
  createMagnifyingGlass3D,
  createMechanicalKey3D,
  createSecurityShield3D,
  createStopwatch3D,
  createTreasureChest3D,
  createTrophyCup,
} from '../../three/robotFactory';
import { ThreeCanvasHost, type FrameUpdater, type SceneBuilderContext } from './ThreeCanvasHost';

export type ShowcaseVariant =
  | 'event-arena'
  | 'round-1'
  | 'round-2'
  | 'round-3'
  | 'register-mission'
  | 'admin-shield'
  | 'victory-chest';

export function SceneShowcase3D({
  variant,
  className = '',
}: {
  variant: ShowcaseVariant;
  className?: string;
}) {
  const buildScene = useCallback(
    (ctx: SceneBuilderContext): FrameUpdater => {
      const { scene, mats, isMobile } = ctx;
      const root = addGroup(scene);

      // Subtle orange orbital particles shared across showcases
      const pCount = isMobile ? 60 : 120;
      const pos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 9;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 4;
      }
      const pGeom = new THREE.BufferGeometry();
      pGeom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const particles = new THREE.Points(
        pGeom,
        new THREE.PointsMaterial({ size: 0.06, color: 0xffab69, transparent: true, opacity: 0.72 }),
      );
      scene.add(particles);

      if (variant === 'event-arena') {
        const robot = createHeroRobot(mats, 2);
        robot.root.scale.setScalar(0.55);
        robot.root.position.set(-0.6, -0.35, 0);
        root.add(robot.root);

        const calendar = createDigitalCalendar3D(mats);
        calendar.position.set(1.35, 0.25, 0.55);
        calendar.rotation.y = -0.3;
        root.add(calendar);

        const clock = createStopwatch3D(mats);
        clock.position.set(1.85, 1.55, -0.2);
        clock.scale.setScalar(0.8);
        root.add(clock);

        const pin = createLocationPin3D(mats);
        pin.position.set(-2.05, 1.25, 0.1);
        root.add(pin);

        const ring1 = addRing(root, mats.plasma, 2.75, 0.022, 0, 0, -1.2);
        const ring2 = addRing(root, mats.copper, 3.1, 0.014, 0, 0, -1.4);

        const bugs = [0, 1].map((i) => {
          const b = createBugBot(mats);
          b.root.scale.setScalar(0.32);
          root.add(b.root);
          return { b, i };
        });

        return (t, { mouse }) => {
          particles.rotation.y = t * 0.08;
          robot.bot.position.y = Math.sin(t * 2.1) * 0.06;
          robot.head.rotation.y = 0.25 + mouse.x * 0.25;
          robot.eyes.scale.y = 1 - 0.92 * Math.pow(Math.max(0, Math.sin(t * 1.4)), 180);
          robot.arms[1].arm.rotation.z = 1.15;
          robot.arms[1].elbow.rotation.z = 0.55;
          calendar.position.y = 0.25 + Math.sin(t * 1.8) * 0.1;
          clock.rotation.z = -0.2 + Math.sin(t * 1.5) * 0.12;
          pin.rotation.y = t * 1.1;
          ring1.rotation.set(0.35, t * 0.45, 0);
          ring2.rotation.set(-0.35, -t * 0.35, 0.2);
          bugs.forEach(({ b, i }) => {
            const a = t * 1.1 + i * Math.PI;
            b.root.position.set(Math.cos(a) * 2.35, 1.1 + Math.sin(t * 2 + i) * 0.35, Math.sin(a) * 0.9);
            b.root.rotation.y = -a + Math.PI * 0.5;
            b.wingL.rotation.z = 0.25 + Math.sin(t * 20 + i) * 0.3;
            b.wingR.rotation.z = -0.25 - Math.sin(t * 20 + i) * 0.3;
          });
        };
      }

      if (variant === 'round-1') {
        const robot = createHeroRobot(mats, 2);
        robot.root.scale.setScalar(0.54);
        robot.root.position.set(-1.1, -0.4, 0);
        root.add(robot.root);

        const map = createHologramMap3D(mats);
        map.position.set(1.15, 0.2, 0.35);
        map.rotation.y = -0.35;
        root.add(map);

        const mag = createMagnifyingGlass3D(mats);
        mag.position.set(1.3, 0.4, 0.8);
        root.add(mag);

        const cube = addBox(root, mats.black, 0.52, 0.52, 0.52, 0.06, 2.2, 1.4, -0.3, 1);
        cube.add(
          new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(0.54, 0.54, 0.54)),
            new THREE.LineBasicMaterial({ color: 0xff8239 }),
          ),
        );

        const binTex = createCodeStripTexture('0 1 1 0  ->  LINE 06');
        const binPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(2.6, 0.28),
          new THREE.MeshBasicMaterial({ map: binTex, transparent: true }),
        );
        binPlane.position.set(0.95, 1.35, 0.2);
        root.add(binPlane);

        const bug = createBugBot(mats);
        bug.root.scale.setScalar(0.32);
        root.add(bug.root);

        return (t, { mouse }) => {
          particles.position.y = (t * 0.35) % 2 - 1;
          robot.bot.position.y = Math.sin(t * 2.1) * 0.06;
          robot.head.rotation.y = 0.42 + mouse.x * 0.2;
          robot.head.rotation.x = -0.12 - mouse.y * 0.12;
          robot.eyes.scale.y = 1 - 0.92 * Math.pow(Math.max(0, Math.sin(t * 1.5)), 180);
          mag.position.set(1.1 + Math.sin(t * 1.6) * 0.38, 0.25 + Math.cos(t * 1.3) * 0.22, 0.85);
          cube.rotation.set(t * 0.7, t * 0.9, 0.3);
          binPlane.position.y = 1.25 + Math.sin(t * 1.4) * 0.16;
          bug.root.position.set(Math.cos(t * 1.2) * 2.1, 1.5 + Math.sin(t * 2.4) * 0.25, Math.sin(t * 1.2) * 0.9);
          bug.root.rotation.y = -t * 1.2 + Math.PI * 0.5;
          bug.wingL.rotation.z = 0.25 + Math.sin(t * 20) * 0.35;
          bug.wingR.rotation.z = -0.25 - Math.sin(t * 20) * 0.35;
        };
      }

      if (variant === 'round-2') {
        const key = createMechanicalKey3D(mats);
        key.position.set(0, 0.35, 0.2);
        key.scale.setScalar(1.25);
        root.add(key);

        const lock = createDigitalLock3D(mats);
        lock.position.set(1.75, -0.45, -0.2);
        lock.scale.setScalar(0.85);
        root.add(lock);

        const ring1 = addRing(root, mats.plasma, 2.35, 0.025, 0, 0.2, -0.8);
        const ring2 = addRing(root, mats.copper, 2.85, 0.016, 0, 0.2, -1.0);

        const opTex = createCodeStripTexture('%   >=   ==   and   [::-1]');
        const opOrbit = new THREE.Mesh(
          new THREE.PlaneGeometry(3.3, 0.32),
          new THREE.MeshBasicMaterial({ map: opTex, transparent: true }),
        );
        opOrbit.position.set(0, -1.5, 0.4);
        root.add(opOrbit);

        const bugs = [0, 1].map((i) => {
          const b = createBugBot(mats);
          b.root.scale.setScalar(0.32);
          root.add(b.root);
          return { b, i };
        });

        return (t, { mouse }) => {
          particles.rotation.z = t * 0.12;
          key.rotation.y = t * 0.95 + mouse.x * 0.3;
          key.rotation.z = Math.sin(t * 1.4) * 0.15;
          lock.position.y = -0.45 + Math.sin(t * 1.7) * 0.1;
          lock.rotation.y = -0.3 + Math.sin(t * 0.8) * 0.18;
          ring1.rotation.set(0.5, t * 0.6, 0);
          ring2.rotation.set(-0.4, -t * 0.45, 0.25);
          bugs.forEach(({ b, i }) => {
            const a = t * 1.2 + i * Math.PI;
            b.root.position.set(Math.cos(a) * 2.25, 0.55 + Math.sin(t * 2.2 + i) * 0.4, Math.sin(a) * 1.1);
            b.root.rotation.y = -a + Math.PI * 0.5;
            b.wingL.rotation.z = 0.25 + Math.sin(t * 22 + i) * 0.35;
            b.wingR.rotation.z = -0.25 - Math.sin(t * 22 + i) * 0.35;
          });
        };
      }

      if (variant === 'round-3' || variant === 'victory-chest') {
        const robot = createHeroRobot(mats, 2);
        robot.root.scale.setScalar(variant === 'victory-chest' ? 0.56 : 0.5);
        robot.root.position.set(-1.35, -0.45, 0);
        root.add(robot.root);

        const chest = createTreasureChest3D(mats);
        chest.root.position.set(1.1, -0.65, 0.25);
        chest.root.scale.setScalar(variant === 'victory-chest' ? 1.05 : 0.88);
        root.add(chest.root);

        const cup = createTrophyCup(mats);
        cup.position.set(1.85, 1.1, -0.2);
        cup.scale.setScalar(variant === 'victory-chest' ? 0.72 : 0.55);
        root.add(cup);

        const laptop = variant === 'round-3' ? createFloatingLaptop(mats) : null;
        if (laptop) {
          laptop.position.set(-0.2, -0.3, 1.05);
          laptop.rotation.set(0.3, 0.25, -0.1);
          laptop.scale.setScalar(0.95);
          root.add(laptop);
        }

        const energyRing = addRing(root, mats.plasma, 2.7, 0.025, 0.2, 0, -1.2);
        const bugs = [0, 1, 2].map((i) => {
          const b = createBugBot(mats);
          b.root.scale.setScalar(0.3);
          root.add(b.root);
          return { b, i };
        });

        return (t, { mouse }) => {
          particles.rotation.y = t * 0.18;
          robot.bot.position.y = Math.abs(Math.sin(t * 2.8)) * 0.14;
          robot.head.rotation.y = 0.2 + mouse.x * 0.28;
          robot.eyes.scale.y = 1 - 0.9 * Math.pow(Math.max(0, Math.sin(t * 1.4)), 180);
          for (const { arm, elbow, s } of robot.arms) {
            arm.rotation.z = s * (1.2 + Math.sin(t * 4) * 0.2);
            elbow.rotation.z = s * (1.3 + Math.cos(t * 4) * 0.2);
          }
          chest.lid.rotation.x = variant === 'victory-chest' ? -0.65 : -0.36 - Math.sin(t * 1.8) * 0.1;
          chest.coins.position.y = 0.14 + Math.sin(t * 2.4) * 0.08;
          cup.rotation.y = t * 0.65;
          energyRing.rotation.set(0.4, t * 0.5, 0);
          if (laptop) laptop.position.y = -0.3 + Math.sin(t * 1.6) * 0.06;
          bugs.forEach(({ b, i }) => {
            const a = t * 1.3 + i * 2.1;
            b.root.position.set(Math.cos(a) * 2.45, 1.0 + Math.sin(t * 2.8 + i) * 0.35, Math.sin(a) * 1.0);
            b.root.rotation.y = -a + Math.PI * 0.5;
            b.wingL.rotation.z = 0.25 + Math.sin(t * 22 + i) * 0.35;
            b.wingR.rotation.z = -0.25 - Math.sin(t * 22 + i) * 0.35;
          });
        };
      }

      if (variant === 'register-mission') {
        const portal = createElectricPortal(5.6);
        portal.position.set(0, 0.2, -1.4);
        root.add(portal);

        const robot = createHeroRobot(mats, 2);
        robot.root.scale.setScalar(0.66);
        robot.root.position.set(-0.2, -0.35, 0);
        root.add(robot.root);

        // Floating Registration ID Pass Card
        const idCard = addGroup(root, 1.65, 0.45, 0.65);
        addBox(idCard, mats.black, 1.35, 0.82, 0.08, 0.06, 0, 0, 0, 2);
        addBox(idCard, mats.plasma, 0.35, 0.35, 0.1, 0.04, -0.38, 0.08, 0.02, 1);
        addBox(idCard, mats.pearl, 0.58, 0.08, 0.08, 0.02, 0.22, 0.16, 0.03, 1);
        addBox(idCard, mats.copper, 0.5, 0.08, 0.08, 0.02, 0.18, -0.04, 0.03, 1);

        const bugs = [0, 1].map((i) => {
          const b = createBugBot(mats);
          b.root.scale.setScalar(0.32);
          root.add(b.root);
          return { b, i };
        });

        return (t, { mouse }) => {
          (portal.material as THREE.ShaderMaterial).uniforms.phase.value = t;
          robot.bot.position.y = Math.sin(t * 2.2) * 0.06;
          robot.head.rotation.y = mouse.x * 0.3;
          robot.eyes.scale.y = 1 - 0.92 * Math.pow(Math.max(0, Math.sin(t * 1.4)), 180);
          robot.arms[1].arm.rotation.z = 1.1;
          robot.arms[1].elbow.rotation.z = 1.4 + Math.sin(t * 4) * 0.15;
          idCard.position.y = 0.45 + Math.sin(t * 1.8) * 0.12;
          idCard.rotation.y = -0.35 + Math.sin(t * 1.1) * 0.16;
          bugs.forEach(({ b, i }) => {
            const a = t * 1.1 + i * Math.PI;
            b.root.position.set(Math.cos(a) * 2.2, 1.2 + Math.sin(t * 2.1 + i) * 0.3, Math.sin(a) * 0.9);
            b.root.rotation.y = -a + Math.PI * 0.5;
            b.wingL.rotation.z = 0.25 + Math.sin(t * 22 + i) * 0.35;
            b.wingR.rotation.z = -0.25 - Math.sin(t * 22 + i) * 0.35;
          });
        };
      }

      // admin-shield
      const robot = createHeroRobot(mats, 2);
      robot.root.scale.setScalar(0.62);
      robot.root.position.set(-0.3, -0.35, 0);
      root.add(robot.root);

      const shield = createSecurityShield3D(mats);
      shield.position.set(0.9, -0.1, 0.95);
      shield.rotation.y = -0.32;
      root.add(shield);

      const lock = createDigitalLock3D(mats);
      lock.position.set(-1.75, 1.15, 0.35);
      lock.scale.setScalar(0.7);
      root.add(lock);

      const secRing1 = addRing(root, mats.plasma, 2.55, 0.02, 0, 0.1, -0.9);
      const secRing2 = addRing(root, mats.pearl, 2.95, 0.012, 0, 0.1, -1.1);
      addBall(root, mats.plasma, 0.08, 0.08, 0.08, 2.55, 0.1, -0.9);

      const secBugs = [0, 1].map((i) => {
        const b = createBugBot(mats);
        b.root.scale.setScalar(0.3);
        root.add(b.root);
        return { b, i };
      });

      return (t, { mouse }) => {
        particles.rotation.y = t * 0.1;
        robot.bot.position.y = Math.sin(t * 2) * 0.05;
        robot.head.rotation.y = mouse.x * 0.28;
        robot.eyes.scale.y = 1 - 0.92 * Math.pow(Math.max(0, Math.sin(t * 1.4)), 180);
        shield.position.y = -0.1 + Math.sin(t * 1.8) * 0.08;
        lock.position.y = 1.15 + Math.cos(t * 1.6) * 0.1;
        lock.rotation.y = Math.sin(t * 0.9) * 0.3;
        secRing1.rotation.set(0.45, t * 0.5, 0);
        secRing2.rotation.set(-0.35, -t * 0.35, 0.2);
        secBugs.forEach(({ b, i }) => {
          const a = t * 1.15 + i * Math.PI;
          b.root.position.set(Math.cos(a) * 2.2, 1.3 + Math.sin(t * 2.2 + i) * 0.28, Math.sin(a) * 0.9);
          b.root.rotation.y = -a + Math.PI * 0.5;
          b.wingL.rotation.z = 0.25 + Math.sin(t * 22 + i) * 0.35;
          b.wingR.rotation.z = -0.25 - Math.sin(t * 22 + i) * 0.35;
        });
      };
    },
    [variant],
  );

  return (
    <ThreeCanvasHost
      className={className}
      cameraZ={7.2}
      fov={42}
      buildScene={buildScene}
      fallback={
        <div className="flex h-full w-full items-center justify-center rounded-2xl border border-[#FF8239]/25 bg-[#191512] p-6 text-center">
          <span className="font-display text-xs tracking-widest text-[#FFAB69]">3D VIEW READY</span>
        </div>
      }
    />
  );
}
