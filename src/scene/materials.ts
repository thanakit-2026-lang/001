import * as THREE from 'three';

export interface SceneMaterials {
  // Ground & Paths
  grassBase: THREE.MeshStandardMaterial;
  grassPatch: THREE.MeshStandardMaterial;
  pathStone: THREE.MeshStandardMaterial;
  soilDark: THREE.MeshStandardMaterial;
  sandBank: THREE.MeshStandardMaterial;
  waterPond: THREE.MeshStandardMaterial;
  waterCanal: THREE.MeshStandardMaterial;

  // Wood & Building Materials
  woodWarm: THREE.MeshStandardMaterial;
  woodDark: THREE.MeshStandardMaterial;
  woodLight: THREE.MeshStandardMaterial;
  creamWall: THREE.MeshStandardMaterial;
  whiteWall: THREE.MeshStandardMaterial;
  barnRed: THREE.MeshStandardMaterial;
  terracottaRoof: THREE.MeshStandardMaterial;
  coopRoof: THREE.MeshStandardMaterial;
  greenhouseFrame: THREE.MeshStandardMaterial;
  glassPanel: THREE.MeshPhysicalMaterial;
  stoneGray: THREE.MeshStandardMaterial;
  doorBlue: THREE.MeshStandardMaterial;
  doorCoral: THREE.MeshStandardMaterial;
  metalIron: THREE.MeshStandardMaterial;

  // Foliage & Crops
  leafBright: THREE.MeshStandardMaterial;
  leafDeep: THREE.MeshStandardMaterial;
  leafBanana: THREE.MeshStandardMaterial;
  leafLime: THREE.MeshStandardMaterial;
  flowerPink: THREE.MeshStandardMaterial;
  flowerYellow: THREE.MeshStandardMaterial;
  flowerWhite: THREE.MeshStandardMaterial;
  fruitYellow: THREE.MeshStandardMaterial;
  fruitLime: THREE.MeshStandardMaterial;
  fruitRed: THREE.MeshStandardMaterial;
  terracottaPot: THREE.MeshStandardMaterial;

  // Animals & Props
  pigPink: THREE.MeshStandardMaterial;
  pigSnout: THREE.MeshStandardMaterial;
  chickenWhite: THREE.MeshStandardMaterial;
  chickenBrown: THREE.MeshStandardMaterial;
  chickenComb: THREE.MeshStandardMaterial;
  frogGreen: THREE.MeshStandardMaterial;
  koiOrange: THREE.MeshStandardMaterial;
  fishBlue: THREE.MeshStandardMaterial;
  birdDark: THREE.MeshStandardMaterial;
  barrelBlue: THREE.MeshStandardMaterial;
  barrelOrange: THREE.MeshStandardMaterial;

  // Night-reactive Emissive Materials
  windowGlow: THREE.MeshStandardMaterial;
  lampBulbGlow: THREE.MeshStandardMaterial;
  fairyPinkGlow: THREE.MeshStandardMaterial;
  fairyWarmGlow: THREE.MeshStandardMaterial;
  spotGlow: THREE.MeshStandardMaterial;

  // Glow Sprite Texture
  glowTexture: THREE.CanvasTexture;
}

export function createSignTexture(
  title: string,
  subtitle: string | undefined,
  bgColor: string,
  borderColor: string,
  textColor: string,
  maxAnisotropy: number,
  width = 512,
  height = 192
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Wood or signboard background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  // Subtle wood grain lines
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 3;
  for (let y = 14; y < height; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(width * 0.33, y + 4, width * 0.66, y - 4, width, y + 2);
    ctx.stroke();
  }

  // Border frame
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, width - 20, height - 20);

  // Inner subtle highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  // Text
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (subtitle) {
    ctx.font = '700 42px "Prompt", "Noto Sans Thai", sans-serif';
    ctx.fillText(title, width / 2, height * 0.41, width - 52);
    ctx.font = '600 26px "Noto Sans Thai", sans-serif';
    ctx.fillText(subtitle, width / 2, height * 0.72, width - 52);
  } else {
    const fontSize = title.length > 20 ? 34 : title.length > 12 ? 42 : 52;
    ctx.font = `700 ${fontSize}px "Prompt", "Noto Sans Thai", sans-serif`;
    ctx.fillText(title, width / 2, height / 2, width - 48);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createGrassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#9be364';
  ctx.fillRect(0, 0, size, size);

  // Soft low-poly dappled lawn patches
  const colors = ['#92dc5b', '#a5eb6e', '#8cd454', '#b0f07b'];
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = colors[i % colors.length];
    const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * size;
    const y = (Math.cos(i * 78.233) * 0.5 + 0.5) * size;
    const r = 4 + (i % 7) * 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 244, 196, 1.0)');
  grad.addColorStop(0.28, 'rgba(255, 210, 115, 0.72)');
  grad.addColorStop(0.65, 'rgba(255, 178, 70, 0.22)');
  grad.addColorStop(1, 'rgba(255, 160, 40, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSceneMaterials(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): SceneMaterials {
  const grassMap = createGrassTexture(maxAnisotropy);
  const glowTexture = createGlowTexture();

  const flat = (color: number, roughness = 0.82, metalness = 0.04) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      flatShading: true,
    });

  return {
    grassBase: new THREE.MeshStandardMaterial({
      map: grassMap,
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.0,
    }),
    grassPatch: flat(0x4cb83c, 0.88),
    pathStone: flat(0xe7dcc8, 0.9, 0.02),
    soilDark: flat(0x6b442a, 0.94, 0.0),
    sandBank: flat(0xd8c38a, 0.9, 0.0),
    waterPond: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.14,
      metalness: 0.12,
      transparent: true,
      opacity: 0.86,
      flatShading: true,
    }),
    waterCanal: new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.18,
      metalness: 0.1,
      transparent: true,
      opacity: 0.88,
      flatShading: true,
    }),

    woodWarm: flat(0x9a5b32, 0.78, 0.04),
    woodDark: flat(0x63371b, 0.82, 0.04),
    woodLight: flat(0xc68b59, 0.75, 0.04),
    creamWall: flat(0xfaf2df, 0.86, 0.02),
    whiteWall: flat(0xf8fafc, 0.8, 0.04),
    barnRed: flat(0xd94848, 0.72, 0.05),
    terracottaRoof: flat(0xc95b3b, 0.74, 0.06),
    coopRoof: flat(0x94a3b8, 0.55, 0.28),
    greenhouseFrame: flat(0x134e4a, 0.48, 0.35),
    glassPanel: new THREE.MeshPhysicalMaterial({
      color: 0xcffafe,
      roughness: 0.12,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.68,
      transparent: true,
      opacity: isSoftwareGl ? 0.42 : 0.75,
      ior: 1.45,
      depthWrite: false,
    }),
    stoneGray: flat(0x788594, 0.88, 0.05),
    doorBlue: flat(0x0284c7, 0.6, 0.08),
    doorCoral: flat(0xef4444, 0.6, 0.08),
    metalIron: flat(0x27303f, 0.38, 0.72),

    leafBright: flat(0x52c43b, 0.78, 0.02),
    leafDeep: flat(0x2d8a3e, 0.8, 0.02),
    leafBanana: flat(0x65b832, 0.72, 0.02),
    leafLime: flat(0x4ca62b, 0.74, 0.02),
    flowerPink: flat(0xf472b6, 0.68, 0.02),
    flowerYellow: flat(0xfacc15, 0.65, 0.02),
    flowerWhite: flat(0xfefce8, 0.7, 0.02),
    fruitYellow: flat(0xfbbf24, 0.55, 0.04),
    fruitLime: flat(0xa3e635, 0.48, 0.05),
    fruitRed: flat(0xef4444, 0.52, 0.04),
    terracottaPot: flat(0xc8643c, 0.82, 0.02),

    pigPink: flat(0xfba4b8, 0.72, 0.02),
    pigSnout: flat(0xf472b6, 0.68, 0.02),
    chickenWhite: flat(0xffffff, 0.78, 0.02),
    chickenBrown: flat(0xb45309, 0.78, 0.02),
    chickenComb: flat(0xdc2626, 0.65, 0.02),
    frogGreen: flat(0x65a30d, 0.62, 0.04),
    koiOrange: flat(0xf97316, 0.45, 0.08),
    fishBlue: flat(0x38bdf8, 0.45, 0.1),
    birdDark: flat(0x334155, 0.7, 0.06),
    barrelBlue: flat(0x2563eb, 0.42, 0.16),
    barrelOrange: flat(0xea580c, 0.42, 0.16),

    windowGlow: new THREE.MeshStandardMaterial({
      color: 0xbfdbfe,
      emissive: 0xffc864,
      emissiveIntensity: 0.0,
      roughness: 0.25,
      metalness: 0.1,
    }),
    lampBulbGlow: new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xffb84d,
      emissiveIntensity: 0.05,
      roughness: 0.2,
      metalness: 0.0,
    }),
    fairyPinkGlow: new THREE.MeshStandardMaterial({
      color: 0xf9a8d4,
      emissive: 0xf472b6,
      emissiveIntensity: 0.1,
      roughness: 0.3,
    }),
    fairyWarmGlow: new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 0.1,
      roughness: 0.3,
    }),
    spotGlow: new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.05,
      roughness: 0.25,
    }),

    glowTexture,
  };
}
