import * as THREE from 'three';
import { SceneMaterials, createSignTexture } from '../materials';
import {
  AnimatedPropRefs,
  buildBananaTree,
  buildLowPolyTree,
  buildPottedFlowerBush,
  buildPottedLimeTree,
  tagClickable,
} from './natureBuilders';

function addGlowSprite(
  parent: THREE.Object3D,
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  x: number,
  y: number,
  z: number,
  scale = 2.6,
  color = 0xffcf70
) {
  const spriteMat = new THREE.SpriteMaterial({
    map: mats.glowTexture,
    color,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.position.set(x, y, z);
  sprite.scale.set(scale, scale, 1);
  parent.add(sprite);
  animRefs.glowSprites.push(sprite);
}

/** 1. ซุ้มป้ายทางเข้า วิทยาลัยเทคโนโลยีพะเยา (ด้านหน้าทิศใต้) */
export function buildEntranceGate(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  maxAnisotropy: number,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Stone platform base
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.25, 2.4), mats.pathStone);
  plinth.position.y = 0.125;
  group.add(plinth);

  // Twin brick/cream gate pillars
  [-4.3, 4.3].forEach((px) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.8, 1.15), mats.stoneGray);
    base.position.set(px, 0.5, 0);
    group.add(base);

    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.6, 0.9), mats.creamWall);
    pillar.position.set(px, 2.5, 0);
    group.add(pillar);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.65, 4), mats.terracottaRoof);
    cap.position.set(px, 4.6, 0);
    cap.rotation.y = Math.PI / 4;
    group.add(cap);

    // Pillar lantern
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mats.lampBulbGlow);
    lantern.position.set(px, 4.98, 0);
    group.add(lantern);
    addGlowSprite(group, mats, animRefs, px, 5.0, 0, 3.0);
  });

  // Main overhead timber beam + pitched gable roof
  const beam = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.35, 0.45), mats.woodDark);
  beam.position.set(0, 3.9, 0);
  group.add(beam);

  const roofL = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.2, 1.6), mats.terracottaRoof);
  roofL.position.set(-2.4, 4.85, 0);
  roofL.rotation.z = 0.2;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.2, 1.6), mats.terracottaRoof);
  roofR.position.set(2.4, 4.85, 0);
  roofR.rotation.z = -0.2;
  group.add(roofL, roofR);

  // College Signboard (Front & Back)
  const signTex = createSignTexture(
    'วิทยาลัยเทคโนโลยีพะเยา',
    'PHAYAO TECHNOLOGICAL COLLEGE',
    '#14532d',
    '#facc15',
    '#fefce8',
    maxAnisotropy,
    768,
    220
  );
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.5 });
  const signFront = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 1.15), signMat);
  signFront.position.set(0, 3.9, 0.24);
  const signBack = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 1.15), signMat);
  signBack.position.set(0, 3.9, -0.24);
  signBack.rotation.y = Math.PI;
  group.add(signFront, signBack);

  // Sign spotlights
  [-2.6, 0, 2.6].forEach((sx) => {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), mats.spotGlow);
    lamp.position.set(sx, 3.18, 0.48);
    group.add(lamp);
    addGlowSprite(group, mats, animRefs, sx, 3.18, 0.55, 2.0, 0xfde68a);
  });

  // Flanking potted flowers
  [-5.6, 5.6].forEach((fx) => {
    const pot = buildPottedFlowerBush(mats, 0.85);
    pot.position.set(fx, 0, 0.4);
    group.add(pot);
  });

  tagClickable(group, 'entrance');
  return group;
}

/** 2. ป้ายศูนย์การเรียนรู้เศรษฐกิจพอเพียง */
export function buildSufficiencySign(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  maxAnisotropy: number,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Twin thick wooden posts
  [-2.6, 2.6].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.4, 8), mats.woodDark);
    post.position.set(px, 1.7, 0);
    group.add(post);
  });

  // Main wooden signboard
  const board = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.2, 0.32), mats.woodWarm);
  board.position.set(0, 2.25, 0);
  group.add(board);

  // Curved top crest
  const crest = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 0.3, 14, 1, false, -Math.PI * 0.25, Math.PI * 0.5), mats.woodWarm);
  crest.rotation.x = Math.PI / 2;
  crest.rotation.z = Math.PI / 2;
  crest.scale.set(0.35, 1, 1);
  crest.position.set(0, 2.55, 0);
  group.add(crest);

  const tex = createSignTexture(
    'ศูนย์การเรียนรู้',
    'เศรษฐกิจพอเพียง',
    '#7c4421',
    '#eab308',
    '#fef3c7',
    maxAnisotropy,
    640,
    256
  );
  const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.68 });
  const faceF = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.95), faceMat);
  faceF.position.set(0, 2.25, 0.17);
  const faceB = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.95), faceMat);
  faceB.position.set(0, 2.25, -0.17);
  faceB.rotation.y = Math.PI;
  group.add(faceF, faceB);

  // Uplight globes at base of sign
  [-1.8, 1.8].forEach((lx) => {
    const fixture = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), mats.spotGlow);
    fixture.position.set(lx, 0.2, 0.7);
    group.add(fixture);
    addGlowSprite(group, mats, animRefs, lx, 0.35, 0.7, 2.1, 0xfde68a);
  });

  tagClickable(group, 'sufficiency-sign');
  return group;
}

/** 3. ป้ายยินดีต้อนรับ (โซนกลาง) */
export function buildWelcomeSign(
  mats: SceneMaterials,
  maxAnisotropy: number,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = -0.18;

  [-1.0, 1.0].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.85, 6), mats.woodDark);
    post.position.set(px, 0.92, 0);
    group.add(post);
  });

  const board = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.05, 0.18), mats.woodWarm);
  board.position.set(0, 1.45, 0);
  group.add(board);

  const tex = createSignTexture(
    'ยินดีต้อนรับ',
    'สู่ฐานเรียนรู้ชีววิถี',
    '#854d27',
    '#facc15',
    '#fffbeb',
    maxAnisotropy,
    512,
    192
  );
  const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 });
  const faceF = new THREE.Mesh(new THREE.PlaneGeometry(2.62, 0.92), faceMat);
  faceF.position.set(0, 1.45, 0.1);
  const faceB = new THREE.Mesh(new THREE.PlaneGeometry(2.62, 0.92), faceMat);
  faceB.position.set(0, 1.45, -0.1);
  faceB.rotation.y = Math.PI;
  group.add(faceF, faceB);

  // Leaf cluster accent on right side
  const leaf1 = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.75, 4), mats.leafBright);
  leaf1.position.set(1.48, 1.5, 0.06);
  leaf1.rotation.z = -0.45;
  const leaf2 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.65, 4), mats.leafDeep);
  leaf2.position.set(1.55, 1.15, 0.06);
  leaf2.rotation.z = -0.8;
  group.add(leaf1, leaf2);

  tagClickable(group, 'welcome-sign');
  return group;
}

/** 4. ซุ้มพวงชมพู + แนวกระถางดอกไม้เหลือง (โซนกลาง) */
export function buildCoralVineArch(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Wooden pergola columns
  const colPositions = [
    [-2.0, -0.8],
    [2.0, -0.8],
    [-2.0, 0.8],
    [2.0, 0.8],
  ];
  colPositions.forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.4, 0.22), mats.woodLight);
    col.position.set(cx, 1.7, cz);
    group.add(col);
  });

  // Overhead pergola crossbeams
  for (let b = -1; b <= 1; b++) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.2, 0.24), mats.woodWarm);
    beam.position.set(0, 3.45, b * 0.75);
    group.add(beam);
  }
  [-2.0, 2.0].forEach((sx) => {
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 2.2), mats.woodWarm);
    sideBeam.position.set(sx, 3.35, 0);
    group.add(sideBeam);
  });

  // Lush green vines & vibrant pink coral-vine flower clusters
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const vx = (t - 0.5) * 4.2;
    const vz = Math.sin(i * 1.9) * 0.65;
    const vineLeaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), mats.leafBright);
    vineLeaf.position.set(vx, 3.6 + (i % 2) * 0.14, vz);
    group.add(vineLeaf);

    const pinkCluster = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.28 + (i % 3) * 0.06, 0),
      mats.flowerPink
    );
    pinkCluster.position.set(vx + 0.15, 3.42 + (i % 3) * 0.12, vz + 0.22);
    group.add(pinkCluster);
  }

  // Climbing vines & pink blooms down both sides
  [-2.05, 2.05].forEach((sx, sIdx) => {
    for (let h = 0.7; h <= 3.1; h += 0.55) {
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), mats.leafDeep);
      leaf.position.set(sx, h, sIdx === 0 ? 0.3 : -0.3);
      const bloom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), mats.flowerPink);
      bloom.position.set(sx + (sIdx === 0 ? 0.15 : -0.15), h + 0.12, 0.45);
      group.add(leaf, bloom);
    }
  });

  // Warm fairy lights along archway top (glow at night!)
  for (let f = -3; f <= 3; f++) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 6, 5),
      f % 2 === 0 ? mats.fairyWarmGlow : mats.fairyPinkGlow
    );
    bulb.position.set(f * 0.62, 3.24, 0.85);
    group.add(bulb);
    if (f % 2 === 0) {
      addGlowSprite(group, mats, animRefs, f * 0.62, 3.24, 0.88, 1.8, 0xfbcfe8);
    }
  }

  // Flanking rows of 3 terracotta yellow flower pots on left and right (matching image!)
  [-4.2, 4.2].forEach((px) => {
    [-2.4, 0.4, 3.2].forEach((pz) => {
      const pot = buildPottedFlowerBush(mats, 0.92);
      pot.position.set(px, 0, pz);
      group.add(pot);
    });
  });

  tagClickable(group, 'coral-vine-arch');
  return group;
}

/** 5. ซุ้มรับรอง (โซนซ้าย) */
export function buildReceptionHouse(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = 0.2;

  // Stone foundation
  const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.35, 4.4), mats.stoneGray);
  base.position.y = 0.175;
  group.add(base);

  // Main cottage walls
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.7, 3.8), mats.creamWall);
  body.position.y = 1.7;
  group.add(body);

  // Side lean-to annex
  const annex = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.9, 2.5), mats.creamWall);
  annex.position.set(-2.9, 1.3, 0.2);
  group.add(annex);

  const annexRoof = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.2, 2.8), mats.terracottaRoof);
  annexRoof.position.set(-2.95, 2.38, 0.2);
  annexRoof.rotation.z = 0.28;
  group.add(annexRoof);

  // Gable pitched roof (triangular prism via 4-sided cylinder or extruded)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-2.75, 0);
  roofShape.lineTo(0, 2.1);
  roofShape.lineTo(2.75, 0);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 4.3,
    bevelEnabled: false,
  });
  roofGeo.translate(0, 0, -2.15);
  const roof = new THREE.Mesh(roofGeo, mats.terracottaRoof);
  roof.position.y = 3.05;
  group.add(roof);

  // Stone chimney + animated smoke puffs
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.4, 0.65), mats.stoneGray);
  chimney.position.set(1.55, 4.35, -0.9);
  group.add(chimney);

  for (let s = 0; s < 3; s++) {
    const puff = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.24 + s * 0.06, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.65 - s * 0.15,
        roughness: 0.9,
      })
    );
    puff.position.set(1.55, 5.75 + s * 0.45, -0.9);
    group.add(puff);
    animRefs.smokePuffs.push({
      mesh: puff,
      basePos: new THREE.Vector3(1.55, 5.75, -0.9),
      phase: s * 2.1,
    });
  }

  // Front double barn-style wooden door with white X-trim
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.85, 0.14), mats.whiteWall);
  doorFrame.position.set(0.35, 1.25, 1.9);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.68, 0.18), mats.terracottaRoof);
  doorPanel.position.set(0.35, 1.22, 1.91);
  group.add(doorFrame, doorPanel);

  // Glowing windows (front & side & gable)
  const winPositions: Array<[number, number, number, number]> = [
    [-1.25, 1.8, 1.92, 0],
    [-1.25, 2.65, 1.92, 0],
    [0.35, 2.65, 1.92, 0],
    [0, 3.85, 2.16, 0],
    [2.32, 1.8, 0.7, Math.PI / 2],
    [2.32, 1.8, -0.7, Math.PI / 2],
  ];
  winPositions.forEach(([wx, wy, wz, ry]) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.1), mats.whiteWall);
    frame.position.set(wx, wy, wz);
    frame.rotation.y = ry;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.13), mats.windowGlow);
    glass.position.set(wx, wy, wz);
    glass.rotation.y = ry;
    group.add(frame, glass);
  });

  // Porch warm lamp
  const porchBulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 5), mats.lampBulbGlow);
  porchBulb.position.set(0.35, 2.28, 2.1);
  group.add(porchBulb);
  addGlowSprite(group, mats, animRefs, 0.35, 2.28, 2.2, 2.6);

  // Fruit tree right next to reception cottage (matching image)
  const fruitTree = buildLowPolyTree(mats, 1.05, 'fruit');
  fruitTree.position.set(3.4, 0, -0.4);
  group.add(fruitTree);

  tagClickable(group, 'reception');
  return group;
}

/** 6. คอกหมู (โซนซ้าย) */
export function buildPigPen(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Barn base
  const slab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.25, 4.4), mats.stoneGray);
  slab.position.y = 0.125;
  group.add(slab);

  // Bright barn-red walls
  const walls = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.4, 3.6), mats.barnRed);
  walls.position.set(0, 1.4, -0.2);
  group.add(walls);

  // Gambrel-style roof
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-2.8, 0);
  roofShape.lineTo(-1.8, 1.2);
  roofShape.lineTo(0, 1.85);
  roofShape.lineTo(1.8, 1.2);
  roofShape.lineTo(2.8, 0);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 4.0, bevelEnabled: false });
  roofGeo.translate(0, 0, -2.0);
  const roof = new THREE.Mesh(roofGeo, mats.terracottaRoof);
  roof.position.set(0, 2.55, -0.2);
  group.add(roof);

  // White barn doors
  [-1.3, 1.3].forEach((dx) => {
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.14), mats.whiteWall);
    door.position.set(dx, 1.0, 1.6);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.26, 0.17), mats.barnRed);
    inner.position.set(dx, 1.0, 1.61);
    group.add(door, inner);
  });

  // Glowing upper barn windows
  [-0.95, 0.95].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.14), mats.windowGlow);
    win.position.set(wx, 3.05, 1.81);
    group.add(win);
  });
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), mats.lampBulbGlow);
  lantern.position.set(0, 2.35, 1.75);
  group.add(lantern);
  addGlowSprite(group, mats, animRefs, 0, 2.35, 1.9, 2.5);

  // Wooden front pen fence
  for (let fx = -2.6; fx <= 2.6; fx += 1.3) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.14), mats.woodWarm);
    post.position.set(fx, 0.48, 2.6);
    group.add(post);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.12, 0.1), mats.woodLight);
  rail.position.set(0, 0.78, 2.6);
  group.add(rail);

  // Cute Low-Poly Pigs!
  const pigOffsets: Array<[number, number, number]> = [
    [-1.0, 2.05, 0.25],
    [1.1, 2.05, -0.3],
  ];
  pigOffsets.forEach(([px, pz, ry], idx) => {
    const pig = new THREE.Group();
    pig.position.set(px, 0.45, pz);
    pig.rotation.y = ry;

    const pBody = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), mats.pigPink);
    pBody.scale.set(0.95, 0.85, 1.28);
    pig.add(pBody);

    const pHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), mats.pigPink);
    pHead.position.set(0, 0.15, 0.5);
    pig.add(pHead);

    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 7), mats.pigSnout);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.1, 0.8);
    pig.add(snout);

    [-0.16, 0.16].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 4), mats.pigSnout);
      ear.position.set(ex, 0.42, 0.45);
      pig.add(ear);
    });

    [
      [-0.2, -0.3, 0.28],
      [0.2, -0.3, 0.28],
      [-0.2, -0.3, -0.28],
      [0.2, -0.3, -0.28],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.3, 5), mats.pigSnout);
      leg.position.set(lx, ly, lz);
      pig.add(leg);
    });

    group.add(pig);
    animRefs.pigs.push({ mesh: pig, baseZ: pz, phase: idx * 2.4 });
  });

  tagClickable(group, 'pig-pen');
  return group;
}

/** 7. เล้าไก่ (โซนซ้าย) */
export function buildChickenCoop(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Base pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.24, 3.8), mats.stoneGray);
  pad.position.y = 0.12;
  group.add(pad);

  // Timber frame posts
  [
    [-2.0, -1.4],
    [2.0, -1.4],
    [-2.0, 1.4],
    [2.0, 1.4],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.5, 0.22), mats.woodDark);
    post.position.set(px, 1.35, pz);
    group.add(post);
  });

  // Lower wooden walls & wire-mesh upper section
  const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.9, 2.9), mats.woodWarm);
  lowerWall.position.y = 0.65;
  group.add(lowerWall);

  // Glowing coop interior core
  const interiorGlow = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.2, 2.4), mats.windowGlow);
  interiorGlow.position.y = 1.65;
  group.add(interiorGlow);

  // Slanted tin roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 3.6), mats.coopRoof);
  roof.position.set(0, 2.75, 0);
  roof.rotation.x = 0.14;
  group.add(roof);

  // Coop light bulb
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), mats.lampBulbGlow);
  bulb.position.set(0, 2.35, 1.5);
  group.add(bulb);
  addGlowSprite(group, mats, animRefs, 0, 2.35, 1.6, 2.4);

  // Cute Low-Poly Chickens (on roof & ground!)
  const makeChicken = (cx: number, cy: number, cz: number, bodyMat: THREE.Material, scale = 1, phase = 0) => {
    const ch = new THREE.Group();
    ch.position.set(cx, cy, cz);
    ch.scale.setScalar(scale);

    const cBody = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), bodyMat);
    cBody.scale.set(0.85, 0.85, 1.2);
    cBody.position.y = 0.26;
    ch.add(cBody);

    const cHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 6, 5), bodyMat);
    cHead.position.set(0, 0.5, 0.24);
    ch.add(cHead);

    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.16), mats.chickenComb);
    comb.position.set(0, 0.68, 0.24);
    ch.add(comb);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 4), mats.fruitYellow);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.48, 0.44);
    ch.add(beak);

    group.add(ch);
    animRefs.chickens.push({ mesh: ch, baseY: cy, baseRotY: ch.rotation.y, phase });
  };

  makeChicken(-0.9, 2.9, 0.2, mats.chickenBrown, 1.05, 0.2);
  makeChicken(0.95, 2.84, -0.3, mats.chickenComb, 0.95, 1.5);
  makeChicken(2.45, 0.24, 0.8, mats.chickenBrown, 0.9, 2.8);
  makeChicken(-0.8, 0.24, 2.05, mats.chickenWhite, 0.85, 3.6);
  makeChicken(0.7, 0.24, 2.15, mats.chickenWhite, 0.85, 4.4);

  tagClickable(group, 'chicken-coop');
  return group;
}

/** 8. ห้องน้ำ (โซนบนซ้าย) */
export function buildRestroom(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  maxAnisotropy: number,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.25, 3.2), mats.stoneGray);
  plinth.position.y = 0.125;
  group.add(plinth);

  const walls = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.6, 2.8), mats.whiteWall);
  walls.position.y = 1.55;
  group.add(walls);

  // Clean curved/stepped roof cornice
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.35, 3.3), mats.coopRoof);
  roof.position.y = 3.0;
  group.add(roof);

  // Distinct Blue (Men) and Red/Coral (Women) Doors matching map image
  const blueDoor = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.95, 0.14), mats.doorBlue);
  blueDoor.position.set(-1.0, 1.22, 1.41);
  const redDoor = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.95, 0.14), mats.doorCoral);
  redDoor.position.set(1.0, 1.22, 1.41);
  group.add(blueDoor, redDoor);

  // Thai header sign "ห้องน้ำ"
  const tex = createSignTexture('ห้องน้ำ', undefined, '#f8fafc', '#64748b', '#0f172a', maxAnisotropy, 384, 128);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 0.62),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })
  );
  sign.position.set(0, 2.55, 1.43);
  group.add(sign);

  // Porch wall lights
  [-1.85, 1.85].forEach((lx) => {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), mats.lampBulbGlow);
    bulb.position.set(lx, 2.35, 1.52);
    group.add(bulb);
    addGlowSprite(group, mats, animRefs, lx, 2.35, 1.6, 2.1);
  });

  tagClickable(group, 'restroom');
  return group;
}

/** 9. โรงเพาะชำ (โซนล่างซ้าย) */
export function buildNursery(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Dark green steel base & pillars
  const floor = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.25, 4.0), mats.stoneGray);
  floor.position.y = 0.125;
  group.add(floor);

  const lowerTrim = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.55, 3.8), mats.greenhouseFrame);
  lowerTrim.position.y = 0.5;
  group.add(lowerTrim);

  // Rows of potted seedlings INSIDE greenhouse (visible through glass!)
  for (let sx = -1.6; sx <= 1.6; sx += 0.8) {
    for (let sz = -1.0; sz <= 1.0; sz += 1.0) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.28, 6), mats.terracottaPot);
      pot.position.set(sx, 0.92, sz);
      const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mats.leafBright);
      plant.position.set(sx, 1.22, sz);
      group.add(pot, plant);
    }
  }

  // Translucent glass enclosure
  const glassWalls = new THREE.Mesh(new THREE.BoxGeometry(4.65, 2.0, 3.65), mats.glassPanel);
  glassWalls.position.y = 1.75;
  glassWalls.renderOrder = 2;
  group.add(glassWalls);

  // Gable glass roof
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-2.45, 0);
  roofShape.lineTo(0, 1.45);
  roofShape.lineTo(2.45, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 3.8, bevelEnabled: false });
  roofGeo.translate(0, 0, -1.9);
  const glassRoof = new THREE.Mesh(roofGeo, mats.glassPanel);
  glassRoof.position.y = 2.75;
  glassRoof.renderOrder = 3;
  group.add(glassRoof);

  // Frame ribs
  [-2.35, 0, 2.35].forEach((rx) => {
    const colF = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.12), mats.greenhouseFrame);
    colF.position.set(rx, 1.75, 1.84);
    const colB = colF.clone();
    colB.position.z = -1.84;
    group.add(colF, colB);
  });
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 3.9), mats.greenhouseFrame);
  ridge.position.set(0, 4.2, 0);
  group.add(ridge);

  // Warm grow lights inside greenhouse (glow brightly at night!)
  [-1.2, 1.2].forEach((lx) => {
    const growBulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 5), mats.lampBulbGlow);
    growBulb.position.set(lx, 2.9, 0);
    group.add(growBulb);
    addGlowSprite(group, mats, animRefs, lx, 2.9, 0, 3.0, 0xfef08a);
  });

  tagClickable(group, 'nursery');
  return group;
}

/** 10. ธนาคารจุลินทรีย์ (โซนซ้าย) */
export function buildMicrobialBank(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  maxAnisotropy: number,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = 0.25;

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.25, 3.6), mats.stoneGray);
  base.position.y = 0.125;
  group.add(base);

  // Open timber pavilion posts
  [
    [-1.9, -1.4],
    [1.9, -1.4],
    [-1.9, 1.4],
    [1.9, 1.4],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.5, 6), mats.woodDark);
    post.position.set(px, 1.35, pz);
    group.add(post);
  });

  // Back wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.3, 0.18), mats.creamWall);
  backWall.position.set(0, 1.35, -1.4);
  group.add(backWall);

  // Pitched wooden roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.45, 4), mats.terracottaRoof);
  roof.position.y = 3.25;
  roof.rotation.y = Math.PI / 4;
  group.add(roof);

  // Fermentation barrels (Blue & Orange) + glass culture jars on shelf
  [-1.25, -0.45].forEach((bx, idx) => {
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.92, 8),
      idx === 0 ? mats.barrelBlue : mats.barrelOrange
    );
    barrel.position.set(bx, 0.7, 0.3);
    group.add(barrel);
  });

  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.65), mats.woodWarm);
  shelf.position.set(0.95, 1.0, -0.8);
  group.add(shelf);

  for (let j = 0; j < 4; j++) {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.36, 7),
      j % 2 === 0 ? mats.fruitRed : mats.leafBright
    );
    jar.position.set(0.35 + j * 0.4, 1.24, -0.8);
    group.add(jar);
  }

  // Signboard "ธนาคารจุลินทรีย์"
  const tex = createSignTexture('ธนาคารจุลินทรีย์', undefined, '#0c4a6e', '#38bdf8', '#f0f9ff', maxAnisotropy, 512, 140);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 0.68, 0.1),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 })
  );
  sign.position.set(0, 2.48, 1.52);
  group.add(sign);

  // Hanging bulb inside pavilion
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), mats.lampBulbGlow);
  bulb.position.set(0, 2.35, 0);
  group.add(bulb);
  addGlowSprite(group, mats, animRefs, 0, 2.35, 0.2, 2.8);

  tagClickable(group, 'microbial-bank');
  return group;
}

/** 11. แปลงผัก (โซนซ้ายบน) & สวนผักต่างๆ (โซนขวาบน) */
export function buildVeggiePlot(
  mats: SceneMaterials,
  locationId: string,
  x: number,
  z: number,
  large = false
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const w = large ? 6.4 : 4.2;
  const d = large ? 4.8 : 3.4;

  // Raised wooden planter box
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w, 0.48, d), mats.woodWarm);
  frame.position.y = 0.24;
  group.add(frame);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 0.52, d - 0.3), mats.soilDark);
  soil.position.y = 0.26;
  group.add(soil);

  // Rows of low-poly cabbages, lettuce, red cabbages, and carrots
  const cols = large ? 5 : 4;
  const rows = large ? 4 : 3;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = -w * 0.36 + (c / Math.max(cols - 1, 1)) * (w * 0.72);
      const pz = -d * 0.34 + (r / Math.max(rows - 1, 1)) * (d * 0.68);
      if ((r + c) % 3 === 0) {
        const tomato = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mats.leafDeep);
        tomato.position.set(px, 0.72, pz);
        const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.1, 5, 5), mats.fruitRed);
        fruit.position.set(px + 0.14, 0.76, pz + 0.14);
        group.add(tomato, fruit);
      } else {
        const veg = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.28, 0),
          r % 2 === 0 ? mats.leafBright : mats.leafLime
        );
        veg.position.set(px, 0.62, pz);
        group.add(veg);
      }
    }
  }

  // Cute watering can on the corner
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.34, 7), mats.barrelOrange);
  can.position.set(w * 0.5 + 0.45, 0.17, d * 0.32);
  group.add(can);

  tagClickable(group, locationId);
  return group;
}

/** 12. แปลงเก๊กฮวย (โซนซ้าย) */
export function buildChrysanthemumPlot(
  mats: SceneMaterials,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Two parallel wooden beds of golden-yellow & white chrysanthemums
  [-1.05, 1.05].forEach((bz, rowIdx) => {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.34, 1.45), mats.woodLight);
    bed.position.set(0, 0.17, bz);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(4.15, 0.38, 1.2), mats.soilDark);
    soil.position.set(0, 0.18, bz);
    group.add(bed, soil);

    for (let fx = -1.7; fx <= 1.7; fx += 0.68) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mats.leafBright);
      bush.position.set(fx, 0.48, bz);
      const bloom = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.2, 0),
        rowIdx === 0 ? mats.flowerYellow : mats.flowerWhite
      );
      bloom.position.set(fx, 0.72, bz);
      group.add(bush, bloom);
    }
  });

  tagClickable(group, 'chrysanthemum-plot');
  return group;
}

/** 13. แปลงการใช้ EM (โซนขวา) */
export function buildEmPlot(
  mats: SceneMaterials,
  maxAnisotropy: number,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Organic soil bed
  const bed = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.38, 3.2), mats.woodWarm);
  bed.position.y = 0.19;
  const soil = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.42, 2.9), mats.soilDark);
  soil.position.y = 0.2;
  group.add(bed, soil);

  // Lush crops thriving with EM
  for (let cx = -1.4; cx <= 1.4; cx += 0.9) {
    for (let cz = -0.85; cz <= 0.85; cz += 0.85) {
      const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 0), mats.leafBright);
      plant.position.set(cx, 0.62, cz);
      group.add(plant);
    }
  }

  // EM fermentation drums next to the plot
  const drum1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 8), mats.barrelOrange);
  drum1.position.set(-2.7, 0.48, -0.5);
  const drum2 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 8), mats.barrelBlue);
  drum2.position.set(-2.7, 0.48, 0.5);
  group.add(drum1, drum2);

  // Sign "แปลงการใช้ EM"
  const tex = createSignTexture('แปลงการใช้ EM', undefined, '#115e59', '#5eead4', '#f0fdfa', maxAnisotropy, 384, 128);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.35, 6), mats.woodDark);
  post.position.set(2.55, 0.68, 1.2);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.62, 0.08),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })
  );
  sign.position.set(2.55, 1.35, 1.2);
  sign.rotation.y = -0.25;
  group.add(post, sign);

  tagClickable(group, 'em-plot');
  return group;
}

/** 14. สวนมะนาว (โซนขวา) */
export function buildLimeGrove(mats: SceneMaterials, x: number, z: number): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Staggered rows of potted lime trees matching image
  const coords: Array<[number, number, number]> = [
    [-0.7, -3.6, 0.95],
    [0.8, -1.3, 1.05],
    [-0.6, 1.1, 0.95],
    [0.7, 3.4, 1.0],
  ];
  coords.forEach(([lx, lz, sc]) => {
    const limeTree = buildPottedLimeTree(mats, sc);
    limeTree.position.set(lx, 0, lz);
    group.add(limeTree);
  });

  tagClickable(group, 'lime-grove');
  return group;
}

/** 15. แปลงตะไคร้ + ผีเสื้อ (โซนขวาล่าง) */
export function buildLemongrassPlot(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Two neat rows of 4 spiky lemongrass clumps (matching image!)
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const lx = (col - 1.5) * 1.45;
      const lz = (row - 0.5) * 1.85;

      const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.2, 7), mats.soilDark);
      mound.position.set(lx, 0.1, lz);
      group.add(mound);

      for (let b = 0; b < 7; b++) {
        const angle = (b / 7) * Math.PI * 2;
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.08, 1.35, 4), mats.leafBright);
        blade.position.set(lx + Math.cos(angle) * 0.12, 0.72, lz + Math.sin(angle) * 0.12);
        blade.rotation.z = Math.cos(angle) * 0.26;
        blade.rotation.x = Math.sin(angle) * 0.26;
        group.add(blade);
      }
    }
  }

  // Cute fluttering low-poly butterflies near flower bush
  for (let i = 0; i < 3; i++) {
    const bf = new THREE.Group();
    const wL = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.02, 0.16),
      i % 2 === 0 ? mats.flowerYellow : mats.flowerPink
    );
    wL.position.x = -0.11;
    const wR = wL.clone();
    wR.position.x = 0.11;
    bf.add(wL, wR);
    bf.position.set(x - 2.5, 1.3 + i * 0.25, z + 2.2);
    // Add to parent scene or local? Keep local to plot so coordinates stay clean:
    bf.position.set(-2.5, 1.3 + i * 0.25, 2.2);
    group.add(bf);
    animRefs.butterflies.push({
      mesh: bf,
      center: new THREE.Vector3(-2.5, 1.3 + i * 0.25, 2.2),
      radius: 0.7 + i * 0.2,
      speed: 1.6 + i * 0.35,
      phase: i * 2.1,
    });
  }

  tagClickable(group, 'lemongrass-plot');
  return group;
}

/** 16. สวนกล้วย (โซนกลางบน) & ต้นกล้วยเดี่ยว (โซนขวา) */
export function buildBananaGrove(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const b1 = buildBananaTree(mats, animRefs, 1.15, true);
  b1.position.set(-1.6, 0, 0.4);
  const b2 = buildBananaTree(mats, animRefs, 0.95, true);
  b2.position.set(1.2, 0, -0.5);
  const b3 = buildBananaTree(mats, animRefs, 0.85, false);
  b3.position.set(-0.2, 0, 1.5);
  group.add(b1, b2, b3);

  // Tall shade trees right behind/beside banana grove (matching top-center of image!)
  const t1 = buildLowPolyTree(mats, 1.35, 'round');
  t1.position.set(2.5, 0, 0.4);
  const t2 = buildLowPolyTree(mats, 1.45, 'tall');
  t2.position.set(5.2, 0, -0.5);
  group.add(t1, t2);

  tagClickable(group, 'banana-grove');
  return group;
}

export function buildSingleBananaSpot(
  mats: SceneMaterials,
  animRefs: AnimatedPropRefs,
  x: number,
  z: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const tree = buildBananaTree(mats, animRefs, 1.25, true);
  group.add(tree);

  const sprout = buildBananaTree(mats, animRefs, 0.65, false);
  sprout.position.set(-1.1, 0, 0.8);
  group.add(sprout);

  tagClickable(group, 'banana-tree-right');
  return group;
}
