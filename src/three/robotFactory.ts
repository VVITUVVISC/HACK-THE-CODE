import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export interface ArenaMaterials {
  white: THREE.MeshStandardMaterial;
  black: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  bronze: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  plasma: THREE.MeshBasicMaterial;
  pearl: THREE.MeshBasicMaterial;
  highlight: THREE.MeshBasicMaterial;
  wing: THREE.MeshBasicMaterial;
  alloy: THREE.ShaderMaterial;
  halo: THREE.CanvasTexture;
}

export function createHaloTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
}

export function createCodeStripTexture(text = 'const solve = (n) => { return n % 3 === 0 }'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 720;
  c.height = 60;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.fillStyle = '#FF985D';
    ctx.fillText(text, 6, 40);
  }
  return new THREE.CanvasTexture(c);
}

export function createAlloyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 n, eye;
      void main() {
        vec4 pos = modelViewMatrix * vec4(position, 1.0);
        eye = -pos.xyz;
        n = normalMatrix * normal;
        gl_Position = projectionMatrix * pos;
      }
    `,
    fragmentShader: `
      varying vec3 n, eye;
      void main() {
        vec3 N = normalize(n), V = normalize(eye);
        vec3 r = reflect(-V, N);
        float stripe = 0.5 + 0.5 * sin(7.0 * r.x + 2.0 * r.z + 3.0 * r.y);
        vec3 col = mix(vec3(0.53, 0.19, 0.09), vec3(1.0, 0.67, 0.34), smoothstep(0.04, 0.82, stripe));
        col += vec3(0.38, 0.37, 0.56) * pow(stripe, 12.0);
        col += 0.23 * smoothstep(-0.45, 0.3, r.y);
        col = mix(col, vec3(1.0, 0.89, 0.78), pow(1.0 - abs(dot(N, V)), 2.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createArenaMaterials(): ArenaMaterials {
  return {
    white: new THREE.MeshStandardMaterial({ color: 0xf7f4ee, metalness: 0.24, roughness: 0.22 }),
    black: new THREE.MeshStandardMaterial({ color: 0x191a1e, metalness: 0.55, roughness: 0.3 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x08090d, metalness: 0.42, roughness: 0.15 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x9d512f, metalness: 0.32, roughness: 0.26 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xff9959, metalness: 0.32, roughness: 0.2 }),
    plasma: new THREE.MeshBasicMaterial({ color: 0xff9d56 }),
    pearl: new THREE.MeshBasicMaterial({ color: 0xd8e5fa }),
    highlight: new THREE.MeshBasicMaterial({ color: 0xffe1cd }),
    wing: new THREE.MeshBasicMaterial({
      color: 0xffab69,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    }),
    alloy: createAlloyMaterial(),
    halo: createHaloTexture(),
  };
}

export function addGroup(parent: THREE.Object3D, x = 0, y = 0, z = 0): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

export function addMesh(
  parent: THREE.Object3D,
  geom: THREE.BufferGeometry,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  const m = new THREE.Mesh(geom, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

export function addBox(
  parent: THREE.Object3D,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  r: number,
  x = 0,
  y = 0,
  z = 0,
  segments = 3,
): THREE.Mesh {
  return addMesh(parent, new RoundedBoxGeometry(w, h, d, segments, r), mat, x, y, z);
}

export function addBall(
  parent: THREE.Object3D,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  const m = addMesh(parent, new THREE.SphereGeometry(1, 20, 14), mat, x, y, z);
  m.scale.set(w, h, d);
  return m;
}

export function addCyl(
  parent: THREE.Object3D,
  mat: THREE.Material,
  rt: number,
  rb: number,
  h: number,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  return addMesh(parent, new THREE.CylinderGeometry(rt, rb, h, 36), mat, x, y, z);
}

export function addRing(
  parent: THREE.Object3D,
  mat: THREE.Material,
  r: number,
  t: number,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  return addMesh(parent, new THREE.TorusGeometry(r, t, 8, 56), mat, x, y, z);
}

export function addTube(
  parent: THREE.Object3D,
  mat: THREE.Material,
  pts: Array<[number, number, number]>,
  r: number,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  return addMesh(parent, new THREE.TubeGeometry(curve, 18, r, 8, false), mat);
}

export function addGlowSprite(
  parent: THREE.Object3D,
  halo: THREE.CanvasTexture,
  color: number,
  w: number,
  h: number,
  x = 0,
  y = 0,
  z = 0,
  opacity = 0.45,
): THREE.Sprite {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: halo,
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  s.position.set(x, y, z);
  s.scale.set(w, h, 1);
  parent.add(s);
  return s;
}

export interface HeroRobotRig {
  root: THREE.Group;
  bot: THREE.Group;
  head: THREE.Group;
  eyes: THREE.Group;
  pad: THREE.Group;
  arms: Array<{
    arm: THREE.Group;
    elbow: THREE.Group;
    hand: THREE.Group;
    fingers: THREE.Group[];
    s: number;
  }>;
}

export function createHeroRobot(mats: ArenaMaterials, segments = 3): HeroRobotRig {
  const root = new THREE.Group();
  const bot = addGroup(root);
  const head = addGroup(bot, 0, 1.04, 0);
  const eyes = addGroup(head, 0, 0, 0.96);

  addBox(head, mats.white, 2.97, 2.01, 1.6, 0.74, 0, 0, 0, segments);
  addBox(head, mats.black, 2.66, 1.65, 0.93, 0.46, 0, -0.03, 0.43, segments);
  addBox(head, mats.glass, 2.51, 1.51, 0.82, 0.41, 0, -0.03, 0.52, segments);

  addTube(
    head,
    mats.plasma,
    [
      [-0.19, -0.22, 0.95],
      [0, -0.32, 0.96],
      [0.19, -0.22, 0.95],
    ],
    0.033,
  );
  addCyl(head, mats.black, 0.036, 0.056, 0.46, 0, 1.15, 0);
  addBall(head, mats.plasma, 0.13, 0.13, 0.13, 0, 1.43, 0);
  addGlowSprite(head, mats.halo, 0xff7625, 0.74, 0.74, 0, 1.43, 0.08);

  // Body
  addBox(bot, mats.black, 1.47, 1.27, 1, 0.46, 0, -0.67, 0, segments);
  addBox(bot, mats.white, 1.66, 1.16, 1.22, 0.48, 0, -0.63, 0.03, segments);
  addBox(bot, mats.black, 0.93, 0.52, 0.16, 0.08, 0, -0.57, 0.63, segments);
  addTube(
    bot,
    mats.plasma,
    [
      [0.06, -0.41, 0.73],
      [-0.06, -0.73, 0.73],
    ],
    0.027,
  );

  const arms: HeroRobotRig['arms'] = [];
  for (const s of [-1, 1]) {
    const x = s * 0.54;
    addBox(eyes, mats.plasma, 0.205, 0.43, 0.08, 0.1, x, 0.07, 0, 2);
    addGlowSprite(eyes, mats.halo, 0xff7821, 0.73, 0.95, x, 0.07, 0.06);

    for (const [m, a, d, k] of [
      [mats.black, 0.52, 0.32, 1.4],
      [mats.white, 0.46, 0.26, 1.53],
      [mats.bronze, 0.34, 0.08, 1.68],
      [mats.plasma, 0.25, 0.085, 1.72],
    ] as const) {
      addCyl(head, m, a, a, d, s * k, -0.05, 0).rotation.z = Math.PI / 2;
    }

    addTube(
      bot,
      mats.plasma,
      [
        [s * 0.18, -0.47, 0.73],
        [s * 0.3, -0.57, 0.73],
        [s * 0.18, -0.67, 0.73],
      ],
      0.028,
    );

    const leg = addGroup(bot, s * 0.46, -1.21, 0);
    leg.rotation.z = s * 0.13;
    addCyl(leg, mats.black, 0.25, 0.26, 0.55, 0, -0.1, 0);
    addBox(leg, mats.white, 0.66, 0.64, 0.78, 0.28, 0, -0.47, 0.05, segments);
    addBox(leg, mats.black, 0.65, 0.23, 0.8, 0.11, 0, -0.73, 0.07, segments);
    addBox(leg, mats.plasma, 0.47, 0.045, 0.05, 0.02, 0, -0.71, 0.46, 1);

    const arm = addGroup(bot, s * 0.84, -0.36, 0);
    const elbow = addGroup(arm, 0, -0.8, 0);
    const hand = addGroup(elbow, 0, -0.79, 0);

    addBall(arm, mats.black, 0.3, 0.3, 0.32);
    addBox(arm, mats.white, 0.53, 0.67, 0.58, 0.24, 0, -0.34, 0, segments);
    addBall(elbow, mats.black, 0.255, 0.26, 0.26);
    addBox(elbow, mats.white, 0.51, 0.62, 0.55, 0.23, 0, -0.39, 0, segments);
    addCyl(elbow, mats.black, 0.19, 0.18, 0.19, 0, -0.73, 0);
    addCyl(elbow, mats.plasma, 0.2, 0.2, 0.05, 0, -0.72, 0);
    addBox(hand, mats.white, 0.59, 0.54, 0.34, 0.16, 0, -0.28, 0, segments);

    const fingers: THREE.Group[] = [];
    for (let j = 0; j < 4; j++) {
      const f = addGroup(hand, (j - 1.5) * 0.15, -0.46, 0);
      f.rotation.z = (j - 1.5) * 0.14;
      addBox(f, mats.white, 0.139, 0.37 - Math.abs(j - 1) * 0.045, 0.19, 0.069, 0, -0.14, 0, 2);
      fingers.push(f);
    }
    addBox(hand, mats.white, 0.19, 0.34, 0.23, 0.09, s * 0.33, -0.26, 0.07, 2).rotation.z = s * 0.62;
    arms.push({ arm, elbow, hand, fingers, s });
  }

  // Landing Pad
  const pad = addGroup(root, 0, -2.28, 0);
  addCyl(pad, mats.black, 2.27, 2.2, 0.17, 0, -0.09, 0);
  for (const [r, m, t, y] of [
    [2.5, mats.pearl, 0.012, 0],
    [2.24, mats.plasma, 0.035, 0],
    [2.2, mats.pearl, 0.027, -0.16],
    [1.92, mats.bronze, 0.028, 0.01],
    [1.6, mats.plasma, 0.014, 0.02],
    [1.17, mats.plasma, 0.022, 0.02],
  ] as const) {
    addRing(pad, m, r, t, 0, y, 0).rotation.x = Math.PI / 2;
  }
  addGlowSprite(pad, mats.halo, 0xff5814, 6, 0.96, 0, 0.06, 1);

  return { root, bot, head, eyes, pad, arms };
}

export function createElectricPortal(size = 7.45): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    uniforms: { phase: { value: 0 }, dim: { value: 1 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 tex;
      void main(){
        tex = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 tex;
      uniform float phase;
      uniform float dim;
      float beam(float dist, float width){
        float v = dist / width;
        return 1.0 / (1.0 + v * v);
      }
      void main(){
        vec2 p = tex * 2.0 - 1.0;
        float r = length(p);
        if(r > 0.99 || r < 0.26) discard;
        float a = atan(p.y, p.x);
        float t = phase;
        float fade = smoothstep(-0.72, -0.25, p.y);
        float mixLight = smoothstep(-0.73, 0.65, p.x + 0.18 * sin(t * 0.87 + a * 2.0));
        vec3 hue = mix(vec3(1.0, 0.76, 0.51), vec3(1.0, 0.27, 0.045), mixLight);
        float center = 0.718 + 0.014 * sin(a * 4.0 + t * 1.5);
        float d = r - center;
        float power = 0.0;
        for(int i = 0; i < 3; i++){
          float k = float(i);
          float q = a * 3.0 + k * 2.094 + t * (0.78 + k * 0.1);
          float bend = 0.034 * sin(q) + 0.009 * sin(11.0 * a - 1.7 * t + k) + 0.004 * sin(22.0 * a + t * 3.0);
          float wave = d + bend;
          power += beam(wave, 0.0038) * (0.54 + 0.36 * cos(q * 2.0));
          power += beam(wave, 0.026) * 0.125;
        }
        float pulse = pow(max(0.0, cos(2.0 * a - t * 1.2)), 18.0);
        float inner = beam(r - 0.648, 0.0024) * (0.24 + pulse);
        float track = beam(r - 0.814, 0.0022) * smoothstep(0.04, 0.14, fract(a * 1.90986 + t * 0.22)) * 0.39;
        float marks = beam(r - 0.84, 0.009) * smoothstep(0.84, 0.98, cos(112.0 * a - t * 2.0)) * 0.42;
        float spark = beam(d, 0.016) * pulse * 1.3;
        float light = power + inner + track + marks + spark;
        vec3 tint = mix(hue, vec3(1.0, 0.975, 0.94), smoothstep(0.56, 1.45, light));
        float halo = beam(d, 0.135) * 0.35;
        gl_FragColor = vec4(tint, min(1.0, light + halo) * fade * dim * (1.0 - smoothstep(0.86, 0.99, r)));
      }
    `,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
}

export function createTrophyCup(mats: ArenaMaterials): THREE.Group {
  const cup = new THREE.Group();
  addCyl(cup, mats.black, 0.53, 0.63, 0.24, 0, -0.9, 0);
  const profile: Array<[number, number]> = [
    [0, -0.79], [0.54, -0.79], [0.54, -0.72], [0.45, -0.68], [0.23, -0.63],
    [0.14, -0.54], [0.12, -0.36], [0.16, -0.27], [0.38, -0.17], [0.52, -0.04],
    [0.6, 0.09], [0.67, 0.33], [0.73, 0.74], [0.78, 0.97], [0.73, 0.97],
    [0.65, 0.5], [0.49, 0.12], [0, 0],
  ];
  addMesh(
    cup,
    new THREE.LatheGeometry(profile.map((p) => new THREE.Vector2(...p)), 56),
    mats.alloy,
  );
  for (const [y, r, size, m] of [
    [-0.98, 0.62, 0.015, mats.plasma],
    [-0.8, 0.54, 0.014, mats.pearl],
    [-0.3, 0.16, 0.035, mats.alloy],
    [0.88, 0.76, 0.012, mats.highlight],
    [0.97, 0.78, 0.037, mats.alloy],
  ] as const) {
    addRing(cup, m, r, size, 0, y, 0).rotation.x = Math.PI / 2;
  }
  for (const s of [-1, 1]) {
    addTube(
      cup,
      mats.alloy,
      [
        [s * 0.7, 0.75, 0],
        [s * 1.1, 0.8, 0],
        [s * 1.04, 0.41, 0],
        [s * 0.52, -0.02, 0],
      ],
      0.065,
    );
  }
  addBall(cup, mats.glass, 0.31, 0.31, 0.064, 0, 0.48, 0.7);
  addRing(cup, mats.alloy, 0.304, 0.026, 0, 0.48, 0.716);
  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    const r = i % 2 ? 0.107 : 0.222;
    if (i === 0) star.moveTo(r * Math.sin(a), r * Math.cos(a));
    else star.lineTo(r * Math.sin(a), r * Math.cos(a));
  }
  star.closePath();
  addMesh(
    cup,
    new THREE.ExtrudeGeometry(star, { depth: 0.02, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 2 }),
    mats.highlight,
    0,
    0.48,
    0.766,
  );
  return cup;
}

export interface BugBotRig {
  root: THREE.Group;
  head: THREE.Group;
  wingL: THREE.Mesh;
  wingR: THREE.Mesh;
  eyes: THREE.Mesh[];
}

export function createBugBot(mats: ArenaMaterials): BugBotRig {
  const root = new THREE.Group();
  // Metallic black & orange shell
  addBox(root, mats.black, 0.9, 0.52, 1.05, 0.24, 0, 0, 0, 2);
  addBox(root, mats.copper, 0.76, 0.22, 0.88, 0.14, 0, 0.17, -0.04, 2);
  addBox(root, mats.plasma, 0.12, 0.08, 0.66, 0.03, 0, 0.28, -0.05, 1);

  const head = addGroup(root, 0, 0.1, 0.56);
  addBox(head, mats.black, 0.62, 0.4, 0.42, 0.16, 0, 0, 0, 2);
  addBox(head, mats.glass, 0.5, 0.24, 0.14, 0.06, 0, 0.02, 0.17, 1);

  const eyes: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const eye = addBox(head, mats.plasma, 0.11, 0.14, 0.06, 0.03, s * 0.14, 0.02, 0.23, 1);
    eyes.push(eye);
    // Mechanical antennas
    const ant = addCyl(head, mats.black, 0.018, 0.024, 0.28, s * 0.18, 0.28, 0);
    ant.rotation.z = -s * 0.3;
    addBall(head, mats.plasma, 0.048, 0.048, 0.048, s * 0.23, 0.41, 0);
    // Small robotic legs
    for (const zOff of [-0.25, 0.05, 0.3]) {
      const leg = addCyl(root, mats.copper, 0.025, 0.02, 0.28, s * 0.48, -0.18, zOff);
      leg.rotation.z = s * 0.55;
    }
  }

  // Translucent wings
  const wingGeom = new THREE.PlaneGeometry(0.68, 0.34);
  const wingL = addMesh(root, wingGeom, mats.wing, -0.52, 0.26, -0.08);
  wingL.rotation.set(0.35, 0, 0.3);
  const wingR = addMesh(root, wingGeom, mats.wing, 0.52, 0.26, -0.08);
  wingR.rotation.set(0.35, 0, -0.3);

  addGlowSprite(root, mats.halo, 0xff7821, 1.8, 1.1, 0, -0.1, 0, 0.32);
  return { root, head, wingL, wingR, eyes };
}

export function createFloatingLaptop(mats: ArenaMaterials): THREE.Group {
  const laptop = new THREE.Group();
  addBox(laptop, mats.white, 1.05, 0.07, 0.73, 0.03, 0, -0.29, 0.22, 2);
  addBox(laptop, mats.bronze, 1, 0.68, 0.08, 0.04, 0, 0.03, -0.12, 2);
  addBox(laptop, mats.glass, 0.93, 0.6, 0.06, 0.03, 0, 0.03, -0.07, 2);
  for (let j = 0; j < 5; j++) {
    addBox(laptop, j % 2 ? mats.plasma : mats.pearl, 0.3 + (j % 3) * 0.12, 0.028, 0.02, 0.01, -0.11, 0.2 - j * 0.09, 0, 1);
  }
  return laptop;
}

export function createTreasureChest3D(mats: ArenaMaterials): { root: THREE.Group; lid: THREE.Group; coins: THREE.Group } {
  const root = new THREE.Group();
  addBox(root, mats.black, 1.7, 0.85, 1.1, 0.09, 0, -0.35, 0, 2);
  addBox(root, mats.copper, 1.76, 0.14, 1.16, 0.05, 0, 0.04, 0, 2);
  addBox(root, mats.alloy, 0.26, 0.3, 0.14, 0.04, 0, -0.08, 0.56, 2);

  const lid = addGroup(root, 0, 0.1, -0.52);
  addBox(lid, mats.bronze, 1.72, 0.48, 1.12, 0.16, 0, 0.22, 0.52, 2);
  addBox(lid, mats.plasma, 0.24, 0.49, 1.14, 0.04, -0.52, 0.22, 0.52, 1);
  addBox(lid, mats.plasma, 0.24, 0.49, 1.14, 0.04, 0.52, 0.22, 0.52, 1);

  const coins = addGroup(root, 0, 0.1, 0);
  for (let i = 0; i < 7; i++) {
    const coin = addCyl(coins, mats.alloy, 0.14, 0.14, 0.05, (i - 3) * 0.21, (i % 2) * 0.08, ((i * 7) % 3 - 1) * 0.15);
    coin.rotation.x = Math.PI / 2 + (i % 3) * 0.2;
  }
  addGlowSprite(root, mats.halo, 0xff8239, 2.8, 2.2, 0, 0.35, 0.1, 0.55);
  return { root, lid, coins };
}

export function createMechanicalKey3D(mats: ArenaMaterials): THREE.Group {
  const key = new THREE.Group();
  addRing(key, mats.alloy, 0.45, 0.11, -0.68, 0, 0);
  addRing(key, mats.plasma, 0.26, 0.03, -0.68, 0, 0);
  addBox(key, mats.alloy, 1.35, 0.16, 0.14, 0.05, 0.36, 0, 0, 2);
  addBox(key, mats.copper, 0.14, 0.36, 0.12, 0.03, 0.65, -0.22, 0, 1);
  addBox(key, mats.copper, 0.14, 0.28, 0.12, 0.03, 0.92, -0.18, 0, 1);
  addGlowSprite(key, mats.halo, 0xff9959, 2.8, 1.5, 0, 0, 0.1, 0.45);
  return key;
}

export function createDigitalLock3D(mats: ArenaMaterials): THREE.Group {
  const lock = new THREE.Group();
  addBox(lock, mats.black, 1.05, 0.95, 0.42, 0.14, 0, -0.25, 0, 2);
  addBox(lock, mats.copper, 0.85, 0.12, 0.44, 0.04, 0, 0.12, 0, 1);
  addBall(lock, mats.plasma, 0.11, 0.15, 0.08, 0, -0.26, 0.23);
  const shackle = addMesh(lock, new THREE.TorusGeometry(0.32, 0.075, 10, 32, Math.PI), mats.white, 0, 0.24, 0);
  shackle.rotation.z = 0;
  return lock;
}

export function createStopwatch3D(mats: ArenaMaterials): THREE.Group {
  const watch = new THREE.Group();
  addRing(watch, mats.pearl, 0.44, 0.06);
  addBall(watch, mats.black, 0.41, 0.41, 0.09);
  addBox(watch, mats.white, 0.18, 0.14, 0.14, 0.03, 0, 0.54, 0, 1);
  addTube(watch, mats.plasma, [[0, 0.28, 0.1], [0, 0, 0.1], [0.2, -0.07, 0.1]], 0.026);
  return watch;
}

export function createSecurityShield3D(mats: ArenaMaterials): THREE.Group {
  const shield = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.95);
  shape.lineTo(0.76, 0.65);
  shape.quadraticCurveTo(0.72, -0.35, 0, -0.95);
  shape.quadraticCurveTo(-0.72, -0.35, -0.76, 0.65);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
  addMesh(shield, geom, mats.black, 0, 0, -0.06);
  addRing(shield, mats.plasma, 0.45, 0.035, 0, 0.05, 0.12);
  addBall(shield, mats.plasma, 0.12, 0.12, 0.08, 0, 0.05, 0.14);
  return shield;
}

export function createHologramMap3D(mats: ArenaMaterials): THREE.Group {
  const map = new THREE.Group();
  addBox(map, mats.glass, 1.8, 1.2, 0.05, 0.03, 0, 0, 0, 1);
  const edge = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.82, 1.22, 0.06)),
    new THREE.LineBasicMaterial({ color: 0xff8239 }),
  );
  map.add(edge);
  addTube(map, mats.plasma, [[-0.65, -0.35, 0.06], [-0.25, -0.05, 0.06], [0.15, 0.15, 0.06], [0.55, 0.32, 0.06]], 0.028);
  addBall(map, mats.highlight, 0.09, 0.09, 0.09, 0.55, 0.32, 0.08);
  return map;
}

export function createMagnifyingGlass3D(mats: ArenaMaterials): THREE.Group {
  const mag = new THREE.Group();
  addRing(mag, mats.copper, 0.34, 0.055, 0, 0, 0);
  addCyl(mag, mats.black, 0.045, 0.055, 0.52, 0.36, -0.36, 0).rotation.z = Math.PI / 4;
  return mag;
}

export function createDigitalCalendar3D(mats: ArenaMaterials): THREE.Group {
  const cal = new THREE.Group();
  addBox(cal, mats.black, 1.15, 1.05, 0.12, 0.08, 0, 0, 0, 2);
  addBox(cal, mats.plasma, 1.15, 0.24, 0.14, 0.05, 0, 0.4, 0, 1);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      addBox(cal, row === 1 && col === 1 ? mats.plasma : mats.pearl, 0.2, 0.16, 0.06, 0.02, (col - 1) * 0.32, -0.04 - row * 0.26, 0.07, 1);
    }
  }
  return cal;
}

export function createLocationPin3D(mats: ArenaMaterials): THREE.Group {
  const pin = new THREE.Group();
  addBall(pin, mats.alloy, 0.34, 0.34, 0.22, 0, 0.28, 0);
  addBall(pin, mats.black, 0.14, 0.14, 0.25, 0, 0.28, 0.02);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 24), mats.copper);
  cone.position.set(0, -0.06, 0);
  cone.rotation.x = Math.PI;
  pin.add(cone);
  return pin;
}

export function disposeThreeResources(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.LineSegments) {
      obj.geometry?.dispose();
      const mat = obj.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else {
        mat?.dispose();
      }
    }
    if (obj instanceof THREE.Sprite) {
      obj.material.map?.dispose();
      obj.material.dispose();
    }
  });
  renderer.dispose();
}
