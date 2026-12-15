import * as THREE from 'three';
import { SceneMaterials, createSignTexture } from '../materials';

export interface AnimatedPropRefs {
  fishGroups: Array<{ mesh: THREE.Object3D; centerX: number; centerZ: number; radius: number; speed: number; phase: number }>;
  frogs: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }>;
  chickens: Array<{ mesh: THREE.Object3D; baseY: number; baseRotY: number; phase: number }>;
  pigs: Array<{ mesh: THREE.Object3D; baseZ: number; phase: number }>;
  butterflies: Array<{ mesh: THREE.Object3D; center: THREE.Vector3; radius: number; speed: number; phase: number }>;
  smokePuffs: Array<{ mesh: THREE.Object3D; basePos: THREE.Vector3; phase: number }>;
  swayingLeaves: Array<{ mesh: THREE.Object3D; baseRotZ: number; phase: number }>;
  waterBird: { mesh: THREE.Object3D; basePos: THREE.Vector3 } | null;
  glowSprites: THREE.Sprite[];
}

export function tagClickable(group: THREE.Object3D, locationId: string) {
  group.userData.locationId = locationId;
  group.traverse((child) => {
    child.userData.locationId = locationId;
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

export function buildLowPolyTree(
  mats: SceneMaterials,
  scale = 1,
  variant: 'round' | 'tall' | 'fruit' = 'round'
): THREE.Group {
  const tree = new THREE.Group();

  const trunkMat = mats.woodDark;
  const trunkH = variant === 'tall' ? 3.2 : 2.1;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2 * scale, 0.36 * scale, trunkH * scale, 7),
    trunkMat
  );
  trunk.position.y = (trunkH * scale) / 2;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  // Branch nub
  const branch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08 * scale, 0.14 * scale, 1.0 * scale, 5),
    trunkMat
  );
  branch.position.set(0.32 * scale, trunkH * 0.65 * scale, 0);
  branch.rotation.z = -0.65;
  branch.castShadow = true;
  tree.add(branch);

  const canopyMat = variant === 'tall' ? mats.leafDeep : mats.leafBright;

  if (variant === 'tall') {
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45 * scale, 0), canopyMat);
    c1.position.set(0, trunkH * scale + 0.5 * scale, 0);
    c1.scale.set(1.15, 0.85, 1.15);
    c1.castShadow = true;
    tree.add(c1);

    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05 * scale, 0), mats.leafBright);
    c2.position.set(0.6 * scale, trunkH * scale + 1.0 * scale, 0.3 * scale);
    c2.castShadow = true;
    tree.add(c2);
  } else {
    const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35 * scale, 0), canopyMat);
    c1.position.set(0, trunkH * scale + 0.55 * scale, 0);
    c1.castShadow = true;
    tree.add(c1);

    const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95 * scale, 0), mats.leafDeep);
    c2.position.set(-0.75 * scale, trunkH * scale + 0.25 * scale, 0.45 * scale);
    c2.castShadow = true;
    tree.add(c2);

    const c3 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 * scale, 0), mats.leafLime);
    c3.position.set(0.7 * scale, trunkH * scale + 0.3 * scale, -0.35 * scale);
    c3.castShadow = true;
    tree.add(c3);

    if (variant === 'fruit') {
      const offsets = [
        [0.85, 2.5, 0.6],
        [-0.75, 2.7, 0.7],
        [0.2, 3.3, -0.8],
        [-0.4, 2.3, -0.65],
        [0.6, 3.0, 0.2],
      ];
      offsets.forEach(([ox, oy, oz]) => {
        const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.14 * scale, 6, 5), mats.fruitRed);
        fruit.position.set(ox * scale, oy * scale, oz * scale);
        tree.add(fruit);
      });
    }
  }

  return tree;
}

export function buildBananaTree(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  scale = 1,
  withFruit = true
): THREE.Group {
  const group = new THREE.Group();

  // Pseudostem (layered tapered trunk)
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16 * scale, 0.26 * scale, 2.3 * scale, 7),
    mats.leafLime
  );
  stem.position.y = 1.15 * scale;
  stem.castShadow = true;
  group.add(stem);

  // Broad arching banana leaves
  const leafCount = 7;
  for (let i = 0; i < leafCount; i++) {
    const angle = (i / leafCount) * Math.PI * 2;
    const leafPivot = new THREE.Group();
    leafPivot.position.y = 2.15 * scale;
    leafPivot.rotation.y = angle;

    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.55 * scale, 0.05 * scale, 1.9 * scale),
      i % 2 === 0 ? mats.leafBanana : mats.leafBright
    );
    blade.position.set(0, 0.15 * scale, 0.95 * scale);
    blade.rotation.x = 0.28 + (i % 3) * 0.12;
    blade.castShadow = true;

    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.27 * scale, 0.6 * scale, 4),
      mats.leafBanana
    );
    tip.rotation.x = Math.PI / 2 + 0.35;
    tip.scale.set(1, 1, 0.18);
    tip.position.set(0, -0.22 * scale, 2.05 * scale);

    leafPivot.add(blade, tip);
    group.add(leafPivot);

    animRefs.swayingLeaves.push({
      mesh: leafPivot,
      baseRotZ: leafPivot.rotation.z,
      phase: i * 0.9 + scale,
    });
  }

  if (withFruit) {
    // Banana bunch stalk + golden bananas + purple blossom
    const bunch = new THREE.Group();
    bunch.position.set(0.32 * scale, 1.75 * scale, 0.1 * scale);

    for (let b = 0; b < 5; b++) {
      const hand = new THREE.Mesh(
        new THREE.TorusGeometry(0.18 * scale, 0.06 * scale, 5, 8, Math.PI * 1.1),
        mats.fruitYellow
      );
      hand.position.y = -b * 0.12 * scale;
      hand.rotation.x = Math.PI / 2;
      bunch.add(hand);
    }

    const blossom = new THREE.Mesh(
      new THREE.ConeGeometry(0.12 * scale, 0.34 * scale, 6),
      mats.barnRed
    );
    blossom.position.y = -0.72 * scale;
    blossom.rotation.x = Math.PI;
    bunch.add(blossom);

    group.add(bunch);
  }

  return group;
}

export function buildPottedLimeTree(mats: SceneMaterials, scale = 1): THREE.Group {
  const group = new THREE.Group();

  // Terracotta pot
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42 * scale, 0.3 * scale, 0.56 * scale, 8),
    mats.terracottaPot
  );
  pot.position.y = 0.28 * scale;
  pot.castShadow = true;
  group.add(pot);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38 * scale, 0.38 * scale, 0.08 * scale, 8),
    mats.soilDark
  );
  soil.position.y = 0.54 * scale;
  group.add(soil);

  // Trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08 * scale, 0.12 * scale, 1.15 * scale, 6),
    mats.woodDark
  );
  trunk.position.y = 1.05 * scale;
  trunk.castShadow = true;
  group.add(trunk);

  // Lush canopy
  const canopy = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.75 * scale, 0),
    mats.leafLime
  );
  canopy.position.y = 1.85 * scale;
  canopy.castShadow = true;
  group.add(canopy);

  // Bright yellow-green limes
  const limePos = [
    [0.52, 1.75, 0.35],
    [-0.5, 1.9, 0.38],
    [0.25, 2.25, -0.45],
    [-0.3, 1.65, -0.48],
    [0.45, 2.1, -0.15],
  ];
  limePos.forEach(([lx, ly, lz]) => {
    const lime = new THREE.Mesh(
      new THREE.SphereGeometry(0.11 * scale, 6, 5),
      mats.fruitLime
    );
    lime.position.set(lx * scale, ly * scale, lz * scale);
    group.add(lime);
  });

  return group;
}

export function buildPottedFlowerBush(mats: SceneMaterials, scale = 1): THREE.Group {
  const group = new THREE.Group();

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.44 * scale, 0.32 * scale, 0.58 * scale, 8),
    mats.terracottaPot
  );
  pot.position.y = 0.29 * scale;
  pot.castShadow = true;
  group.add(pot);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48 * scale, 0.46 * scale, 0.1 * scale, 8),
    mats.terracottaPot
  );
  rim.position.y = 0.56 * scale;
  group.add(rim);

  const bush = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.62 * scale, 0),
    mats.leafBright
  );
  bush.position.y = 0.92 * scale;
  bush.castShadow = true;
  group.add(bush);

  const flowerCoords = [
    [0.35, 1.2, 0.32],
    [-0.36, 1.15, 0.28],
    [0.05, 1.45, 0.1],
    [0.32, 0.95, -0.35],
    [-0.34, 1.05, -0.32],
    [0.0, 1.12, 0.5],
  ];
  flowerCoords.forEach(([fx, fy, fz]) => {
    const flower = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16 * scale, 0),
      mats.flowerYellow
    );
    flower.position.set(fx * scale, fy * scale, fz * scale);
    group.add(flower);
  });

  return group;
}

export function buildPond(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  locationId: string,
  type: 'koi' | 'tilapia' | 'frog',
  worldX: number,
  worldZ: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(worldX, 0, worldZ);

  // Lush outer green ring bank
  const bank = new THREE.Mesh(
    new THREE.CylinderGeometry(3.4, 3.7, 0.22, 14),
    mats.grassPatch
  );
  bank.scale.set(1.25, 1, 0.85);
  bank.position.y = 0.08;
  bank.receiveShadow = true;
  group.add(bank);

  // Water basin
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(2.65, 2.55, 0.16, 14),
    mats.waterPond
  );
  water.scale.set(1.22, 1, 0.82);
  water.position.y = 0.16;
  water.receiveShadow = true;
  group.add(water);

  // Rock rim stones
  const rockCount = 16;
  for (let i = 0; i < rockCount; i++) {
    const angle = (i / rockCount) * Math.PI * 2;
    const rx = Math.cos(angle) * 3.15;
    const rz = Math.sin(angle) * 2.15;
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32 + (i % 3) * 0.08, 0),
      mats.stoneGray
    );
    rock.position.set(rx, 0.24, rz);
    rock.rotation.set(i * 0.4, i * 0.7, 0);
    rock.scale.set(1.2, 0.75, 1.0);
    rock.castShadow = true;
    group.add(rock);
  }

  // Tall reeds / cattails around pond edge
  for (let r = 0; r < 6; r++) {
    const angle = (r < 3 ? 0.3 + r * 0.35 : 2.6 + (r - 3) * 0.35);
    const rx = Math.cos(angle) * 3.3;
    const rz = Math.sin(angle) * 2.3;
    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.05, 1.15, 5),
      mats.leafDeep
    );
    stalk.position.set(rx, 0.65, rz);
    stalk.rotation.z = (r % 2 === 0 ? 1 : -1) * 0.12;
    group.add(stalk);
  }

  if (type === 'frog') {
    // Lily pads
    const padPositions = [
      [0, 0],
      [-1.1, 0.55],
      [1.25, -0.45],
    ];
    padPositions.forEach(([px, pz], idx) => {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.58, 0.05, 10, 1, false, 0.25, Math.PI * 1.82),
        mats.leafBright
      );
      pad.position.set(px, 0.27, pz);
      pad.rotation.y = idx * 1.5;
      group.add(pad);
    });

    // Cute low-poly frog sitting on main lily pad
    const frog = new THREE.Group();
    frog.position.set(0, 0.3, 0);

    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), mats.frogGreen);
    body.scale.set(1.1, 0.75, 1.2);
    body.position.y = 0.22;
    frog.add(body);

    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), mats.chickenWhite);
    eyeL.position.set(-0.16, 0.44, 0.22);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.16;
    frog.add(eyeL, eyeR);

    const pupilL = new THREE.Mesh(new THREE.SphereGeometry(0.05, 5, 4), mats.metalIron);
    pupilL.position.set(-0.16, 0.46, 0.3);
    const pupilR = pupilL.clone();
    pupilR.position.x = 0.16;
    frog.add(pupilL, pupilR);

    group.add(frog);
    animRefs.frogs.push({ mesh: frog, baseY: 0.3, phase: 0.5 });
  } else {
    // Swimming low-poly fish
    const fishColors = type === 'koi' ? [mats.koiOrange, mats.chickenWhite] : [mats.fishBlue, mats.koiOrange];
    fishColors.forEach((fMat, idx) => {
      const fish = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 6), fMat);
      body.rotation.x = Math.PI / 2;
      fish.add(body);

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.25, 4), fMat);
      tail.rotation.x = -Math.PI / 2;
      tail.position.z = -0.35;
      fish.add(tail);

      fish.position.set(0, 0.24, 0);
      group.add(fish);

      animRefs.fishGroups.push({
        mesh: fish,
        centerX: 0,
        centerZ: 0,
        radius: 1.05 + idx * 0.45,
        speed: 0.85 + idx * 0.35,
        phase: idx * Math.PI + (type === 'tilapia' ? 1.2 : 0),
      });
    });
  }

  tagClickable(group, locationId);
  return group;
}

export function buildSwaleCanal(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  worldX: number,
  worldZ: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(worldX, 0, worldZ);

  // Sandy earthen berm curve
  const bankCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.2, 0.05, -5.5),
    new THREE.Vector3(0.6, 0.05, -2.5),
    new THREE.Vector3(-0.7, 0.05, 0.5),
    new THREE.Vector3(0.9, 0.05, 3.6),
    new THREE.Vector3(-0.3, 0.05, 6.0),
  ]);

  const bankGeo = new THREE.TubeGeometry(bankCurve, 22, 2.35, 6, false);
  bankGeo.scale(1, 0.1, 1);
  const bankMesh = new THREE.Mesh(bankGeo, mats.sandBank);
  bankMesh.position.y = 0.04;
  bankMesh.receiveShadow = true;
  group.add(bankMesh);

  // Water channel
  const waterGeo = new THREE.TubeGeometry(bankCurve, 24, 1.55, 6, false);
  waterGeo.scale(1, 0.08, 1);
  const waterMesh = new THREE.Mesh(waterGeo, mats.waterCanal);
  waterMesh.position.y = 0.14;
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  // Bamboo footbridge arching across canal
  const bridge = new THREE.Group();
  bridge.position.set(-0.1, 0.22, 0.4);
  bridge.rotation.y = 0.15;

  for (let p = -3; p <= 3; p++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.1, 0.34), mats.woodLight);
    plank.position.set(0, Math.cos(p * 0.28) * 0.25, p * 0.42);
    plank.castShadow = true;
    bridge.add(plank);
  }
  [-1.6, 1.6].forEach((bx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 2.9), mats.woodWarm);
    rail.position.set(bx, 0.85, 0);
    bridge.add(rail);
    [-1.2, 0, 1.2].forEach((bz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.85, 6), mats.woodDark);
      post.position.set(bx, 0.42, bz);
      bridge.add(post);
    });
  });
  group.add(bridge);

  // Reeds along banks
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const pt = bankCurve.getPoint(t);
    const side = i % 2 === 0 ? 1.85 : -1.85;
    const clump = new THREE.Group();
    clump.position.set(pt.x + side, 0.15, pt.z);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.95, 4), mats.leafDeep);
      blade.position.set((b - 1) * 0.12, 0.45, 0);
      blade.rotation.z = (b - 1) * 0.22;
      clump.add(blade);
    }
    group.add(clump);
  }

  // Cute waterbird swimming in canal
  const bird = new THREE.Group();
  bird.position.set(0.3, 0.24, -2.1);
  const bBody = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), mats.birdDark);
  bBody.scale.set(0.9, 0.75, 1.35);
  const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), mats.birdDark);
  bHead.position.set(0, 0.2, 0.22);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 4), mats.fruitYellow);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.18, 0.38);
  bird.add(bBody, bHead, beak);
  group.add(bird);
  animRefs.waterBird = { mesh: bird, basePos: bird.position.clone() };

  // Small wooden sign "คลองไส้ไก่"
  const signTex = createSignTexture('คลองไส้ไก่', undefined, '#7c4a26', '#f4d58d', '#fffbeb', 4, 384, 128);
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.3, 6), mats.woodDark);
  signPost.position.set(-2.3, 0.65, 3.2);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.6, 0.08),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.75 })
  );
  signBoard.position.set(-2.3, 1.25, 3.2);
  signBoard.rotation.y = -0.35;
  group.add(signPost, signBoard);

  tagClickable(group, 'swale-canal');
  return group;
}

export function buildStreetLamp(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  x: number,
  z: number,
  rotY = 0
): THREE.Group {
  const lamp = new THREE.Group();
  lamp.position.set(x, 0, z);
  lamp.rotation.y = rotY;

  // Stone pedestal
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.4, 6), mats.stoneGray);
  base.position.y = 0.2;
  base.castShadow = true;
  lamp.add(base);

  // Iron pole
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.75, 6), mats.metalIron);
  pole.position.y = 1.65;
  pole.castShadow = true;
  lamp.add(pole);

  // Curved arm
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.07, 0.07), mats.metalIron);
  arm.position.set(0.25, 2.98, 0);
  lamp.add(arm);

  // Lantern cap
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.2, 6), mats.metalIron);
  cap.position.set(0.48, 2.95, 0);
  lamp.add(cap);

  // Glowing bulb
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mats.lampBulbGlow);
  bulb.position.set(0.48, 2.76, 0);
  lamp.add(bulb);

  // Soft additive glow sprite (visible at dusk/night)
  const spriteMat = new THREE.SpriteMaterial({
    map: mats.glowTexture,
    color: 0xffd27d,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.position.set(0.48, 2.76, 0);
  sprite.scale.set(2.8, 2.8, 1);
  lamp.add(sprite);
  animRefs.glowSprites.push(sprite);

  return lamp;
}
