import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CAMPUS_LOCATIONS, CampusLocation, OVERVIEW_CAMERA } from '../data/locations';
import { createSceneMaterials, SceneMaterials } from './materials';
import {
  AnimatedPropRefs,
  buildLowPolyTree,
  buildPond,
  buildStreetLamp,
  buildSwaleCanal,
} from './builders/natureBuilders';
import {
  buildBananaGrove,
  buildChickenCoop,
  buildChrysanthemumPlot,
  buildCoralVineArch,
  buildEmPlot,
  buildEntranceGate,
  buildLemongrassPlot,
  buildLimeGrove,
  buildMicrobialBank,
  buildNursery,
  buildPigPen,
  buildReceptionHouse,
  buildRestroom,
  buildSingleBananaSpot,
  buildSufficiencySign,
  buildVeggiePlot,
  buildWelcomeSign,
} from './builders/buildingBuilders';

// Pre-allocated math helpers outside render loop (Zero GC)
const _projVec = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3(...OVERVIEW_CAMERA.position);
const _targetLookAt = new THREE.Vector3(...OVERVIEW_CAMERA.target);
const _skyDay = new THREE.Color(0x8be0ff);
const _skySunset = new THREE.Color(0xff9b6a);
const _skyNight = new THREE.Color(0x0b152b);
const _skyDawn = new THREE.Color(0xfdba74);
const _skyWork = new THREE.Color();

const _sunDay = new THREE.Color(0xfff5d6);
const _sunSunset = new THREE.Color(0xff8c42);
const _moonColor = new THREE.Color(0x93c5fd);
const _sunWork = new THREE.Color();

const _hemiSkyDay = new THREE.Color(0xbce8ff);
const _hemiSkyNight = new THREE.Color(0x1e293b);
const _hemiGroundDay = new THREE.Color(0x6ea843);
const _hemiGroundNight = new THREE.Color(0x0f1f18);
const _hemiWorkA = new THREE.Color();
const _hemiWorkB = new THREE.Color();

const _grassDayTint = new THREE.Color(0xffffff);
const _grassNightTint = new THREE.Color(0x3a5a48);

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export interface LabelProjection {
  id: string;
  x: number;
  y: number;
  visible: boolean;
  distance: number;
}

export interface CampusSceneCallbacks {
  onSelectLocation: (locationId: string | null) => void;
  onUpdateLabels: (projections: LabelProjection[]) => void;
  onContextLostChange?: (lost: boolean) => void;
}

export class CampusScene {
  private container: HTMLElement;
  private callbacks: CampusSceneCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private mats: SceneMaterials;
  private animRefs: AnimatedPropRefs;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private zonePointLights: THREE.PointLight[] = [];
  private starPoints: THREE.Points;
  private starMat: THREE.PointsMaterial;
  private moonMesh: THREE.Mesh;
  private fireflyPoints: THREE.Points;
  private fireflyMat: THREE.PointsMaterial;
  private fireflyBasePositions: Float32Array;

  private clickableRoots: THREE.Object3D[] = [];
  private raycaster = new THREE.Raycaster();
  private pointerVec = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };

  private isFlying = false;
  private timeOfDay = 10.5;
  private nightFactor = 0;

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  constructor(container: HTMLElement, callbacks: CampusSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = _skyDay.clone();
    this.scene.fog = new THREE.FogExp2(0x8be0ff, 0.0052);

    // Studio procedural environment reflection
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.3, 260);
    this.camera.position.set(...OVERVIEW_CAMERA.position);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = true;
    this.controls.enableZoom = true;
    this.controls.screenSpacePanning = false;
    this.controls.minDistance = 4.5;
    this.controls.maxDistance = 88;
    this.controls.minPolarAngle = 0.18;
    this.controls.maxPolarAngle = Math.PI * 0.455;
    this.controls.target.set(...OVERVIEW_CAMERA.target);
    this.controls.update();

    this.controls.addEventListener('start', () => {
      this.isFlying = false;
    });

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.mats = createSceneMaterials(this.isSoftwareGl, maxAniso);
    this.animRefs = {
      fishGroups: [],
      frogs: [],
      chickens: [],
      pigs: [],
      butterflies: [],
      smokePuffs: [],
      swayingLeaves: [],
      waterBird: null,
      glowSprites: [],
    };

    // Primary Hemisphere & Sun Directional Light
    this.hemiLight = new THREE.HemisphereLight(0xbce8ff, 0x6ea843, 0.82);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff5d6, 1.85);
    this.sunLight.position.set(28, 42, 24);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 140;
    const d = 42;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);

    // Subtle cool rim light
    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.35);
    rimLight.position.set(-30, 18, -32);
    this.scene.add(rimLight);

    // Night Sky Stars & Moon
    const { points, mat } = this.createStarDome();
    this.starPoints = points;
    this.starMat = mat;
    this.scene.add(this.starPoints);

    this.moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.8, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
    );
    this.moonMesh.position.set(-45, 55, -55);
    this.scene.add(this.moonMesh);

    // Night Fireflies
    const ff = this.createFireflies();
    this.fireflyPoints = ff.points;
    this.fireflyMat = ff.mat;
    this.fireflyBasePositions = ff.basePositions;
    this.scene.add(this.fireflyPoints);

    // Build Campus Environment & Landmarks
    this.buildTerrainAndPaths();
    this.buildAllLandmarks(maxAniso);
    this.buildDecorativeNatureAndLamps();
    this.setupNightZoneLights();

    // Pre-warm shaders on GPU devices
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.setTimeOfDay(this.timeOfDay);
    this.bindEvents();
    this.startLoop();
  }

  private createStarDome() {
    const count = 420;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      const r = 115;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) + 6;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.75,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    return { points: new THREE.Points(geo, mat), mat };
  }

  private createFireflies() {
    const count = 45;
    const pos = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    const anchors = [
      [0, 6.5],
      [-12, -1.6],
      [-12, 6.2],
      [20.5, 6.8],
      [17.5, 16.5],
    ];
    for (let i = 0; i < count; i++) {
      const [ax, az] = anchors[i % anchors.length];
      const x = ax + (Math.random() - 0.5) * 8;
      const y = 0.8 + Math.random() * 2.4;
      const z = az + (Math.random() - 0.5) * 8;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xfde047,
      size: 0.28,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    return { points: new THREE.Points(geo, mat), mat, basePositions: base };
  }

  private buildTerrainAndPaths() {
    // Expansive continuous grass ground plane
    const ground = new THREE.Mesh(new THREE.CircleGeometry(140, 48), this.mats.grassBase);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Distant Phayao low-poly hill ring (natural outdoor perimeter)
    const hillMat = new THREE.MeshStandardMaterial({
      color: 0x5aa84f,
      roughness: 0.92,
      flatShading: true,
    });
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      const dist = 76 + (i % 3) * 8;
      const radius = 14 + (i % 4) * 5;
      const height = 7 + (i % 5) * 2.5;
      const hill = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 6), hillMat);
      hill.position.set(Math.cos(angle) * dist, height * 0.42, Math.sin(angle) * dist);
      hill.rotation.y = i * 0.5;
      this.scene.add(hill);
    }

    // Winding stone-paved footpaths connecting entrance -> center -> left & right zones
    const addPathSegment = (x1: number, z1: number, x2: number, z2: number, width = 2.0) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.06, len + width * 0.4),
        this.mats.pathStone
      );
      seg.position.set((x1 + x2) / 2, 0.03, (z1 + z2) / 2);
      seg.rotation.y = Math.atan2(dx, dz);
      seg.receiveShadow = true;
      this.scene.add(seg);
    };

    // Main central walkway from gate northwards
    addPathSegment(0, 32, 0, 20.5, 3.2);
    addPathSegment(0, 20.5, 0, 6.5, 2.4);
    addPathSegment(0, 6.5, 0, -11.5, 2.0);
    // Lateral paths to Left Zone
    addPathSegment(0, 17.5, -12, 17.5, 1.8);
    addPathSegment(-12, 17.5, -22, 17.5, 1.7);
    addPathSegment(-18, 17.5, -18, -15, 1.6);
    addPathSegment(-18, -5, -27, -5, 1.5);
    addPathSegment(-18, 6.5, -27, 6.5, 1.5);
    addPathSegment(-18, -18, -14, -18, 1.5);
    // Lateral paths to Right Zone
    addPathSegment(0, 17.5, 15, 17.5, 1.8);
    addPathSegment(15, 17.5, 15, -12, 1.6);
    addPathSegment(15, -4.5, 22, -4.5, 1.5);
    addPathSegment(0, 6.5, 13.5, 6.5, 1.6);
  }

  private buildAllLandmarks(maxAnisotropy: number) {
    const locMap = new Map<string, CampusLocation>();
    CAMPUS_LOCATIONS.forEach((loc) => locMap.set(loc.id, loc));

    const add = (group: THREE.Group) => {
      this.scene.add(group);
      this.clickableRoots.push(group);
    };

    // Front (South)
    const entrance = locMap.get('entrance')!;
    add(buildEntranceGate(this.mats, this.animRefs, maxAnisotropy, entrance.position[0], entrance.position[2]));

    const suff = locMap.get('sufficiency-sign')!;
    add(buildSufficiencySign(this.mats, this.animRefs, maxAnisotropy, suff.position[0], suff.position[2]));

    // Center Zone
    const welcome = locMap.get('welcome-sign')!;
    add(buildWelcomeSign(this.mats, maxAnisotropy, welcome.position[0], welcome.position[2]));

    const arch = locMap.get('coral-vine-arch')!;
    add(buildCoralVineArch(this.mats, this.animRefs, arch.position[0], arch.position[2]));

    const bananaGrove = locMap.get('banana-grove')!;
    add(buildBananaGrove(this.mats, this.animRefs, bananaGrove.position[0], bananaGrove.position[2]));

    // Left Zone
    const rec = locMap.get('reception')!;
    add(buildReceptionHouse(this.mats, this.animRefs, rec.position[0], rec.position[2]));

    const nursery = locMap.get('nursery')!;
    add(buildNursery(this.mats, this.animRefs, nursery.position[0], nursery.position[2]));

    const chrys = locMap.get('chrysanthemum-plot')!;
    add(buildChrysanthemumPlot(this.mats, chrys.position[0], chrys.position[2]));

    const pig = locMap.get('pig-pen')!;
    add(buildPigPen(this.mats, this.animRefs, pig.position[0], pig.position[2]));

    const bank = locMap.get('microbial-bank')!;
    add(buildMicrobialBank(this.mats, this.animRefs, maxAnisotropy, bank.position[0], bank.position[2]));

    const frogPond = locMap.get('frog-pond')!;
    add(buildPond(this.mats, this.animRefs, 'frog-pond', 'frog', frogPond.position[0], frogPond.position[2]));

    const pond2 = locMap.get('fish-pond-2')!;
    add(buildPond(this.mats, this.animRefs, 'fish-pond-2', 'tilapia', pond2.position[0], pond2.position[2]));

    const pond1 = locMap.get('fish-pond-1')!;
    add(buildPond(this.mats, this.animRefs, 'fish-pond-1', 'koi', pond1.position[0], pond1.position[2]));

    const coop = locMap.get('chicken-coop')!;
    add(buildChickenCoop(this.mats, this.animRefs, coop.position[0], coop.position[2]));

    const veg = locMap.get('veggie-plot')!;
    add(buildVeggiePlot(this.mats, 'veggie-plot', veg.position[0], veg.position[2], false));

    const rest = locMap.get('restroom')!;
    add(buildRestroom(this.mats, this.animRefs, maxAnisotropy, rest.position[0], rest.position[2]));

    // Right Zone
    const rightVeg = locMap.get('assorted-veggies')!;
    add(buildVeggiePlot(this.mats, 'assorted-veggies', rightVeg.position[0], rightVeg.position[2], true));

    const lime = locMap.get('lime-grove')!;
    add(buildLimeGrove(this.mats, lime.position[0], lime.position[2]));

    const em = locMap.get('em-plot')!;
    add(buildEmPlot(this.mats, maxAnisotropy, em.position[0], em.position[2]));

    const bananaRight = locMap.get('banana-tree-right')!;
    add(buildSingleBananaSpot(this.mats, this.animRefs, bananaRight.position[0], bananaRight.position[2]));

    const canal = locMap.get('swale-canal')!;
    add(buildSwaleCanal(this.mats, this.animRefs, canal.position[0], canal.position[2]));

    const lemongrass = locMap.get('lemongrass-plot')!;
    add(buildLemongrassPlot(this.mats, this.animRefs, lemongrass.position[0], lemongrass.position[2]));
  }

  private buildDecorativeNatureAndLamps() {
    // Key shade trees matching the attached map illustration
    const treePlacements: Array<[number, number, number, 'round' | 'tall' | 'fruit']> = [
      [-28, -14, 1.25, 'tall'],     // far-left tree beside chicken coop
      [25, -16, 1.55, 'round'],     // top-right big shade tree
      [27.5, 16, 1.65, 'round'],    // bottom-right big shade tree
      [7.2, 16.5, 1.15, 'round'],   // small tree right of welcome sign
      [-33, 14, 1.2, 'tall'],
      [32, 3, 1.3, 'tall'],
    ];
    treePlacements.forEach(([tx, tz, sc, variant]) => {
      const tree = buildLowPolyTree(this.mats, sc, variant);
      tree.position.set(tx, 0, tz);
      this.scene.add(tree);
    });

    // Instanced Perimeter Forest Trees (>25 trees efficiently instanced!)
    const perimeterCount = 46;
    const trunkGeo = new THREE.CylinderGeometry(0.28, 0.42, 2.6, 6);
    trunkGeo.translate(0, 1.3, 0);
    const canopyGeo = new THREE.IcosahedronGeometry(1.65, 0);
    canopyGeo.translate(0, 3.4, 0);

    const trunks = new THREE.InstancedMesh(trunkGeo, this.mats.woodDark, perimeterCount);
    const canopies = new THREE.InstancedMesh(canopyGeo, this.mats.leafDeep, perimeterCount);
    trunks.castShadow = !this.isSoftwareGl;
    canopies.castShadow = !this.isSoftwareGl;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < perimeterCount; i++) {
      const angle = (i / perimeterCount) * Math.PI * 2;
      // Leave southern entrance corridor open
      const southGap = Math.abs(Math.sin(angle - Math.PI / 2)) < 0.25 && Math.sin(angle) > 0;
      const dist = southGap ? 48 + (i % 3) * 4 : 40 + (i % 5) * 4.5;
      dummy.position.set(Math.cos(angle) * dist, 0, Math.sin(angle) * dist);
      const sc = 0.85 + ((i * 37) % 10) * 0.05;
      dummy.scale.setScalar(sc);
      dummy.rotation.y = i * 0.7;
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);
      canopies.setMatrixAt(i, dummy.matrix);

      color.setHSL(0.28 + (i % 5) * 0.02, 0.56, 0.38 + (i % 3) * 0.06);
      canopies.setColorAt(i, color);
    }
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    canopies.computeBoundingSphere();
    this.scene.add(trunks, canopies);

    // Instanced Southern Front Marigold Flower Border (matching bottom border in image!)
    const flowerCount = 84;
    const bushGeo = new THREE.DodecahedronGeometry(0.42, 0);
    bushGeo.translate(0, 0.32, 0);
    const bloomGeo = new THREE.OctahedronGeometry(0.18, 0);
    bloomGeo.translate(0, 0.65, 0);

    const bushes = new THREE.InstancedMesh(bushGeo, this.mats.leafBright, flowerCount);
    const blooms = new THREE.InstancedMesh(bloomGeo, this.mats.flowerYellow, flowerCount);

    for (let i = 0; i < flowerCount; i++) {
      const side = i < flowerCount / 2 ? -1 : 1;
      const idx = i % (flowerCount / 2);
      const fx = side * (4.6 + idx * 0.72);
      const fz = 23.6 + (idx % 2) * 0.65;
      dummy.position.set(fx, 0, fz);
      dummy.scale.setScalar(0.85 + (i % 3) * 0.14);
      dummy.rotation.y = i * 0.5;
      dummy.updateMatrix();
      bushes.setMatrixAt(i, dummy.matrix);
      blooms.setMatrixAt(i, dummy.matrix);
    }
    bushes.instanceMatrix.needsUpdate = true;
    blooms.instanceMatrix.needsUpdate = true;
    bushes.computeBoundingSphere();
    blooms.computeBoundingSphere();
    this.scene.add(bushes, blooms);

    // Campus Garden Street Lamps along paths (light up warmly at night!)
    const lampCoords: Array<[number, number, number]> = [
      [-3.2, 24.5, 0],
      [3.2, 24.5, Math.PI],
      [-2.5, 16.5, 0],
      [2.5, 16.5, Math.PI],
      [-2.5, 9.5, 0],
      [2.5, 9.5, Math.PI],
      [-2.5, -2.5, 0],
      [2.5, -2.5, Math.PI],
      [-7.5, 17.8, Math.PI / 2],
      [-17.8, 10.5, 0],
      [-17.8, 0.5, 0],
      [-17.8, -11.5, 0],
      [8.5, 17.8, Math.PI / 2],
      [15.2, 10.5, Math.PI],
      [15.2, 0.5, Math.PI],
      [15.2, -8.5, Math.PI],
    ];
    lampCoords.forEach(([lx, lz, rot]) => {
      this.scene.add(buildStreetLamp(this.mats, this.animRefs, lx, lz, rot));
    });
  }

  private setupNightZoneLights() {
    // 6 strategic warm PointLights that illuminate surrounding geometry at night
    const zones: Array<[number, number, number]> = [
      [0, 4.5, 25],     // Entrance & Sufficiency Sign
      [0, 3.8, 7],      // Coral Vine Arch & Center
      [-13, 3.5, 13],   // Reception & Frog Pond
      [-22, 3.5, 1],    // Pig Pen, Nursery & Chicken Coop
      [-27, 3.5, -5],   // Microbial Bank
      [16, 3.8, 4],     // Right Gardens, Canal & Lime Grove
    ];
    zones.forEach(([x, y, z]) => {
      const pl = new THREE.PointLight(0xffbe5c, 0, 24, 1.5);
      pl.position.set(x, y, z);
      this.scene.add(pl);
      this.zonePointLights.push(pl);
    });
  }

  public setTimeOfDay(hour: number) {
    this.timeOfDay = ((hour % 24) + 24) % 24;
    const h = this.timeOfDay;

    // Night factor: 0 during full day (7.5..17), 1 during full night (19.5..5)
    let night = 0;
    if (h >= 17.0 && h < 19.5) {
      night = THREE.MathUtils.smoothstep(h, 17.0, 19.5);
    } else if (h >= 19.5 || h < 5.0) {
      night = 1;
    } else if (h >= 5.0 && h < 7.5) {
      night = 1 - THREE.MathUtils.smoothstep(h, 5.0, 7.5);
    }
    this.nightFactor = night;

    // Sky color interpolation
    if (h >= 5 && h < 8) {
      const t = THREE.MathUtils.smoothstep(h, 5, 8);
      _skyWork.copy(_skyNight).lerp(_skyDawn, Math.min(t * 1.8, 1));
      if (t > 0.5) _skyWork.lerp(_skyDay, (t - 0.5) * 2);
    } else if (h >= 8 && h < 16.5) {
      _skyWork.copy(_skyDay);
    } else if (h >= 16.5 && h < 19.5) {
      const t = THREE.MathUtils.smoothstep(h, 16.5, 19.5);
      _skyWork.copy(_skyDay).lerp(_skySunset, Math.min(t * 1.7, 1));
      if (t > 0.45) _skyWork.lerp(_skyNight, (t - 0.45) / 0.55);
    } else {
      _skyWork.copy(_skyNight);
    }

    (this.scene.background as THREE.Color).copy(_skyWork);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(_skyWork);
      this.scene.fog.density = THREE.MathUtils.lerp(0.0046, 0.0072, night);
    }

    // Sun position arc
    const sunAngle = ((h - 6) / 12) * Math.PI;
    const sunElevation = Math.sin(sunAngle);
    if (sunElevation > -0.05) {
      this.sunLight.position.set(
        Math.cos(sunAngle) * -45,
        Math.max(sunElevation * 52, 4),
        22
      );
      const golden = 1 - THREE.MathUtils.clamp(sunElevation * 2.2, 0, 1);
      _sunWork.copy(_sunDay).lerp(_sunSunset, golden);
      this.sunLight.color.copy(_sunWork);
      this.sunLight.intensity = THREE.MathUtils.lerp(1.9, 0.3, night);
    } else {
      // Moonlight from opposite high angle
      this.sunLight.position.set(-24, 38, -22);
      this.sunLight.color.copy(_moonColor);
      this.sunLight.intensity = 0.48;
    }

    // Hemisphere ambient balance
    _hemiWorkA.copy(_hemiSkyDay).lerp(_hemiSkyNight, night);
    _hemiWorkB.copy(_hemiGroundDay).lerp(_hemiGroundNight, night);
    this.hemiLight.color.copy(_hemiWorkA);
    this.hemiLight.groundColor.copy(_hemiWorkB);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.85, 0.34, night);
    this.scene.environmentIntensity = THREE.MathUtils.lerp(0.55, 0.16, night);

    // Subtle ground tint shift at night so green lawn reads naturally under moonlight
    this.mats.grassBase.color.copy(_grassDayTint).lerp(_grassNightTint, night * 0.85);

    // Building windows, street lamps, spotlights, and fairy lights turn ON at night!
    this.mats.windowGlow.emissiveIntensity = night * 2.1;
    this.mats.lampBulbGlow.emissiveIntensity = 0.08 + night * 2.8;
    this.mats.spotGlow.emissiveIntensity = 0.05 + night * 2.2;
    this.mats.fairyPinkGlow.emissiveIntensity = 0.1 + night * 2.2;
    this.mats.fairyWarmGlow.emissiveIntensity = 0.1 + night * 2.4;

    this.zonePointLights.forEach((pl) => {
      pl.intensity = night * 14.5;
    });

    this.animRefs.glowSprites.forEach((sprite) => {
      (sprite.material as THREE.SpriteMaterial).opacity = night * 0.72;
    });

    this.starMat.opacity = THREE.MathUtils.smoothstep(night, 0.25, 0.9) * 0.92;
    this.moonMesh.visible = night > 0.15;
    this.fireflyMat.opacity = THREE.MathUtils.smoothstep(night, 0.4, 0.95) * 0.9;
  }

  public flyToLocation(locationId: string) {
    const loc = CAMPUS_LOCATIONS.find((l) => l.id === locationId);
    if (!loc) return;
    const [lx, ly, lz] = loc.position;
    const [ox, oy, oz] = loc.cameraOffset;
    _targetLookAt.set(lx, ly + (loc.targetYOffset ?? 1.4), lz);
    _targetCamPos.set(lx + ox, ly + oy, lz + oz);
    this.isFlying = true;
    this.callbacks.onSelectLocation(loc.id);
  }

  public resetCamera() {
    _targetLookAt.set(...OVERVIEW_CAMERA.target);
    _targetCamPos.set(...OVERVIEW_CAMERA.position);
    this.isFlying = true;
    this.callbacks.onSelectLocation(null);
  }

  public zoomStep(direction: 'in' | 'out') {
    this.isFlying = false;
    const offset = _projVec.copy(this.camera.position).sub(this.controls.target);
    const factor = direction === 'in' ? 0.78 : 1.28;
    const newLen = THREE.MathUtils.clamp(offset.length() * factor, this.controls.minDistance, this.controls.maxDistance);
    offset.setLength(newLen);
    this.camera.position.copy(this.controls.target).add(offset);
  }

  private bindEvents() {
    const dom = this.renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      this.pointerDownPos.x = e.clientX;
      this.pointerDownPos.y = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist > 6) return; // Was a drag/orbit gesture

      const rect = dom.getBoundingClientRect();
      this.pointerVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointerVec, this.camera);
      const hits = this.raycaster.intersectObjects(this.clickableRoots, true);
      if (hits.length > 0) {
        const hitLoc = hits[0].object.userData.locationId as string | undefined;
        if (hitLoc) {
          this.flyToLocation(hitLoc);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      this.pointerVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerVec, this.camera);
      const hits = this.raycaster.intersectObjects(this.clickableRoots, true);
      dom.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    const onResize = () => {
      if (this.disposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLostChange?.(true);
    };

    const onContextRestored = () => {
      this.callbacks.onContextLostChange?.(false);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('webglcontextlost', onContextLost);
    dom.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('resize', onResize);

    // Store cleanup callback
    this.cleanupListeners = () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('webglcontextlost', onContextLost);
      dom.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('resize', onResize);
    };
  }

  private cleanupListeners: () => void = () => {};

  private updateAnimations(elapsed: number, delta: number) {
    // 1. Camera fly-to smooth damping
    if (this.isFlying) {
      const lambda = 4.5;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _targetCamPos.x, lambda, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _targetCamPos.y, lambda, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _targetCamPos.z, lambda, delta);

      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, _targetLookAt.x, lambda, delta);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, _targetLookAt.y, lambda, delta);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, _targetLookAt.z, lambda, delta);

      if (
        this.camera.position.distanceTo(_targetCamPos) < 0.08 &&
        this.controls.target.distanceTo(_targetLookAt) < 0.08
      ) {
        this.isFlying = false;
      }
    }

    // 2. Swimming fish
    for (const f of this.animRefs.fishGroups) {
      const a = elapsed * f.speed + f.phase;
      const nx = f.centerX + Math.cos(a) * f.radius;
      const nz = f.centerZ + Math.sin(a) * f.radius * 0.72;
      f.mesh.position.x = nx;
      f.mesh.position.z = nz;
      f.mesh.rotation.y = -a;
    }

    // 3. Frogs hopping gently
    for (const fr of this.animRefs.frogs) {
      const hop = Math.max(0, Math.sin(elapsed * 2.2 + fr.phase));
      fr.mesh.position.y = fr.baseY + Math.pow(hop, 3) * 0.28;
    }

    // 4. Chickens bobbing & looking
    for (const ch of this.animRefs.chickens) {
      ch.mesh.position.y = ch.baseY + Math.abs(Math.sin(elapsed * 3.1 + ch.phase)) * 0.06;
      ch.mesh.rotation.y = ch.baseRotY + Math.sin(elapsed * 1.1 + ch.phase) * 0.35;
    }

    // 5. Pigs gentle waddle
    for (const p of this.animRefs.pigs) {
      p.mesh.position.z = p.baseZ + Math.sin(elapsed * 1.4 + p.phase) * 0.14;
    }

    // 6. Butterflies orbiting & flapping
    for (const bf of this.animRefs.butterflies) {
      const a = elapsed * bf.speed + bf.phase;
      bf.mesh.position.x = bf.center.x + Math.cos(a) * bf.radius;
      bf.mesh.position.y = bf.center.y + Math.sin(elapsed * 3.2 + bf.phase) * 0.2;
      bf.mesh.position.z = bf.center.z + Math.sin(a) * bf.radius;
      bf.mesh.rotation.y = -a + Math.PI / 2;
      const flap = Math.sin(elapsed * 14 + bf.phase) * 0.55;
      if (bf.mesh.children[0]) bf.mesh.children[0].rotation.z = flap;
      if (bf.mesh.children[1]) bf.mesh.children[1].rotation.z = -flap;
    }

    // 7. Reception chimney smoke
    for (const sm of this.animRefs.smokePuffs) {
      const cycle = ((elapsed * 0.45 + sm.phase) % 3) / 3;
      sm.mesh.position.y = sm.basePos.y + cycle * 1.9;
      sm.mesh.position.x = sm.basePos.x + Math.sin(elapsed * 1.2 + sm.phase) * 0.25;
      sm.mesh.scale.setScalar(0.7 + cycle * 0.8);
      (sm.mesh as THREE.Mesh).material &&
        ((sm.mesh as THREE.Mesh).material as THREE.MeshStandardMaterial).setValues({
          opacity: (1 - cycle) * 0.65,
        });
    }

    // 8. Swaying banana leaves
    for (const lf of this.animRefs.swayingLeaves) {
      lf.mesh.rotation.z = lf.baseRotZ + Math.sin(elapsed * 1.5 + lf.phase) * 0.045;
    }

    // 9. Canal waterbird bobbing
    if (this.animRefs.waterBird) {
      this.animRefs.waterBird.mesh.position.z =
        this.animRefs.waterBird.basePos.z + Math.sin(elapsed * 0.8) * 0.6;
      this.animRefs.waterBird.mesh.position.y =
        this.animRefs.waterBird.basePos.y + Math.sin(elapsed * 2.4) * 0.03;
    }

    // 10. Night fireflies drifting
    if (this.nightFactor > 0.3) {
      const posAttr = this.fireflyPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = this.fireflyBasePositions[i * 3];
        const by = this.fireflyBasePositions[i * 3 + 1];
        const bz = this.fireflyBasePositions[i * 3 + 2];
        posAttr.setXYZ(
          i,
          bx + Math.sin(elapsed * 1.1 + i) * 0.7,
          by + Math.sin(elapsed * 1.7 + i * 1.3) * 0.35,
          bz + Math.cos(elapsed * 0.9 + i * 0.7) * 0.7
        );
      }
      posAttr.needsUpdate = true;
    }
  }

  private projectLabels() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const projections: LabelProjection[] = [];

    for (const loc of CAMPUS_LOCATIONS) {
      _projVec.set(loc.position[0], loc.position[1] + loc.labelHeight, loc.position[2]);
      const dist = _projVec.distanceTo(this.camera.position);
      _projVec.project(this.camera);

      const inFront = _projVec.z >= -1 && _projVec.z <= 1;
      const sx = ((_projVec.x + 1) / 2) * w;
      const sy = ((-_projVec.y + 1) / 2) * h;
      const inBounds = sx > -80 && sx < w + 80 && sy > -40 && sy < h + 40;

      projections.push({
        id: loc.id,
        x: sx,
        y: sy,
        visible: inFront && inBounds,
        distance: dist,
      });
    }

    this.callbacks.onUpdateLabels(projections);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop() {
    const tick = () => {
      if (this.disposed) return;
      const delta = Math.min(this.clock.getDelta(), 0.1);
      const elapsed = this.clock.elapsedTime;

      this.updateAnimations(elapsed, delta);
      this.controls.update();
      this.projectLabels();
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.frameId = window.setTimeout(tick, 16);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.cleanupListeners();
    this.controls.dispose();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
