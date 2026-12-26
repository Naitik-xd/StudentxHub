import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface StudioWorld3DProps {
  scrollProgressRef: MutableRefObject<number>;
  scrollVelocityRef: MutableRefObject<number>;
  introStartedRef: MutableRefObject<boolean>;
  onHoverTotem?: (index: number | null) => void;
  onSelectTotem?: (index: number) => void;
  onReadyStage?: (stage: 'env' | 'compiled' | 'frame' | 'fallback') => void;
}

// Reusable scratch objects at module scope (zero GC inside animation loop)
const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _currentPos = new THREE.Vector3(0.0, 0.7, 14.5);
const _currentTarget = new THREE.Vector3(0, 0, -2);
const _bgColor = new THREE.Color();
const _tempColor = new THREE.Color();
const _dummy = new THREE.Object3D();
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2(9, 9);

const CHAPTER_BG = [
  new THREE.Color('#F4F5F8'), // Arrival porcelain
  new THREE.Color('#EBF0F8'), // Portal glacial pearl
  new THREE.Color('#ECEEF6'), // Sculpture platinum mist
  new THREE.Color('#EEF3F9'), // Studio airy sky
  new THREE.Color('#F6F3EC'), // Finale gallery ivory
];

function createGalleryFloorTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F2F4F8';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(29, 78, 216, 0.045)';
    ctx.lineWidth = 1;
    const step = size / 4;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 0);
      ctx.lineTo(i * step, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * step);
      ctx.lineTo(size, i * step);
      ctx.stroke();
    }

    // Precision crosshair mark at tile intersections
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.arc(size, 0, 3.5, 0, Math.PI * 2);
    ctx.arc(0, size, 3.5, 0, Math.PI * 2);
    ctx.arc(size, size, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 34);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildRoundedBarGeometry(
  length: number,
  width: number,
  depth: number,
  bevel: number,
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hl = length / 2;
  const r = Math.min(hw * 0.42, 0.16);
  const shape = new THREE.Shape();
  shape.moveTo(-hl + r, -hw);
  shape.lineTo(hl - r, -hw);
  shape.quadraticCurveTo(hl, -hw, hl, -hw + r);
  shape.lineTo(hl, hw - r);
  shape.quadraticCurveTo(hl, hw, hl - r, hw);
  shape.lineTo(-hl + r, hw);
  shape.quadraticCurveTo(-hl, hw, -hl, hw - r);
  shape.lineTo(-hl, -hw + r);
  shape.quadraticCurveTo(-hl, -hw, -hl + r, -hw);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

function buildArrowChevronGeometry(): THREE.ExtrudeGeometry {
  // Symmetrical chevron pointing along +X, then rotated +45deg to align with X diagonal
  const s = new THREE.Shape();
  s.moveTo(0.68, 0.0);
  s.lineTo(-0.34, 0.56);
  s.lineTo(-0.34, 0.24);
  s.lineTo(0.14, 0.0);
  s.lineTo(-0.34, -0.24);
  s.lineTo(-0.34, -0.56);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

export function StudioWorld3D({
  scrollProgressRef,
  scrollVelocityRef,
  introStartedRef,
  onHoverTotem,
  onSelectTotem,
  onReadyStage,
}: StudioWorld3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const hoverCbRef = useRef(onHoverTotem);
  const selectCbRef = useRef(onSelectTotem);
  const readyCbRef = useRef(onReadyStage);
  hoverCbRef.current = onHoverTotem;
  selectCbRef.current = onSelectTotem;
  readyCbRef.current = onReadyStage;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const contextAttrs: WebGLContextAttributes = {
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
    };

    // Acquire ONLY ONE WebGL context upfront (never create a probe canvas or call loseContext)
    const gl =
      (canvas.getContext('webgl2', contextAttrs) as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl', contextAttrs) as WebGLRenderingContext | null);

    if (!gl) {
      readyCbRef.current?.('fallback');
      container.removeChild(canvas);
      return;
    }

    let isSoftwareGl = false;
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rendererStr = String(
        gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '',
      );
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
        rendererStr,
      );
    } catch {
      isSoftwareGl = false;
    }

    const renderer = new THREE.WebGLRenderer({
      canvas,
      context: gl,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5),
    );
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    scene.background = CHAPTER_BG[0].clone();
    scene.fog = new THREE.Fog('#F4F5F8', 14, 56);

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      110,
    );
    camera.position.copy(_currentPos);

    // Studio Environment Map (RoomEnvironment) for realistic chrome & iridescent glass
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();
    readyCbRef.current?.('env');

    // Balanced warm/cool 3-point gallery lighting
    const hemi = new THREE.HemisphereLight('#E0EEFF', '#D8DAE0', 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF5E6', 2.4);
    keyLight.position.set(10, 14, 12);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#2563EB', 1.85);
    rimLight.position.set(-12, 8, -14);
    scene.add(rimLight);

    const warmAccent = new THREE.PointLight('#FB923C', 14, 34, 1.4);
    warmAccent.position.set(5, -1, -20);
    scene.add(warmAccent);

    const coolAccent = new THREE.PointLight('#38BDF8', 16, 36, 1.4);
    coolAccent.position.set(-5, 3, -34);
    scene.add(coolAccent);

    // Disposal trackers
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Crisp studio PBR Material Library (lean single-layer shaders for instant first frame!)
    const matChrome = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#E6EAF2',
        metalness: 0.94,
        roughness: 0.14,
        envMapIntensity: 1.32,
      }),
    );

    const matObsidian = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#111827',
        metalness: 0.86,
        roughness: 0.22,
        envMapIntensity: 1.18,
      }),
    );

    const matCobalt = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1D4ED8',
        metalness: 0.8,
        roughness: 0.19,
        envMapIntensity: 1.28,
      }),
    );

    // Lightweight iridescent optical glass (no double-pass transmission or stacked clearcoat)
    const matIridescentGlass = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#DCEBFF',
        metalness: 0.14,
        roughness: 0.08,
        iridescence: 0.85,
        iridescenceIOR: 1.38,
        iridescenceThicknessRange: [180, 480],
        envMapIntensity: 1.45,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    );

    const matPearl = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FAF7F2',
        metalness: 0.24,
        roughness: 0.19,
        envMapIntensity: 1.22,
      }),
    );

    const matWarmCopper = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#EA580C',
        metalness: 0.88,
        roughness: 0.2,
        envMapIntensity: 1.2,
      }),
    );

    // ------------------------------------------------------------------
    // 1. HERO MONUMENT — Composite 8-Part Liquid Chrome & Glass "X"
    // ------------------------------------------------------------------
    const heroGroup = new THREE.Group();
    heroGroup.position.set(0, 0.1, 0);
    scene.add(heroGroup);

    const barGeoA = trackGeo(buildRoundedBarGeometry(5.1, 0.82, 0.46, 0.1));
    const barMeshA = new THREE.Mesh(barGeoA, matChrome);
    barMeshA.rotation.z = Math.PI / 4;
    barMeshA.position.z = -0.14;
    heroGroup.add(barMeshA);

    const barGeoB = trackGeo(buildRoundedBarGeometry(5.1, 0.9, 0.58, 0.12));
    const barMeshB = new THREE.Mesh(barGeoB, matIridescentGlass);
    barMeshB.rotation.z = -Math.PI / 4;
    barMeshB.position.z = 0.18;
    barMeshB.renderOrder = 2;
    heroGroup.add(barMeshB);

    const coreSpineGeo = trackGeo(buildRoundedBarGeometry(4.45, 0.22, 0.18, 0.04));
    const coreSpine = new THREE.Mesh(coreSpineGeo, matCobalt);
    coreSpine.rotation.z = -Math.PI / 4;
    coreSpine.position.z = 0.18;
    heroGroup.add(coreSpine);

    const arrowGeo = trackGeo(buildArrowChevronGeometry());
    const arrowMesh = new THREE.Mesh(arrowGeo, matCobalt);
    arrowMesh.position.set(1.94, 1.94, -0.14);
    arrowMesh.rotation.z = Math.PI / 4;
    arrowMesh.scale.setScalar(1.06);
    heroGroup.add(arrowMesh);

    const heroRingOuter = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.8, 0.048, 12, 52)),
      matChrome,
    );
    heroRingOuter.rotation.set(Math.PI * 0.36, 0.25, 0);
    heroGroup.add(heroRingOuter);

    const heroRingInner = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.15, 0.032, 10, 46)),
      matWarmCopper,
    );
    heroRingInner.rotation.set(-Math.PI * 0.32, 0.48, 0.18);
    heroGroup.add(heroRingInner);

    // Floating gimbal nodes orbiting the hero monument
    const nodeGeo = trackGeo(new THREE.OctahedronGeometry(0.18, 0));
    const heroNodes: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(
        nodeGeo,
        i % 2 === 0 ? matObsidian : matCobalt,
      );
      const a = (i / 4) * Math.PI * 2;
      m.position.set(Math.cos(a) * 3.8, Math.sin(a) * 3.8, 0);
      heroRingOuter.add(m);
      heroNodes.push(m);
    }

    // ------------------------------------------------------------------
    // 2. FLY-THROUGH PORTAL TUNNEL (Camera zooms straight through!)
    // ------------------------------------------------------------------
    const portalGroup = new THREE.Group();
    scene.add(portalGroup);
    const portalRings: THREE.Mesh[] = [];
    const portalSpecs = [
      { z: -6.5, r: 5.2, tube: 0.13, mat: matChrome },
      { z: -11.5, r: 4.8, tube: 0.11, mat: matIridescentGlass },
      { z: -18.5, r: 5.6, tube: 0.08, mat: matCobalt },
      { z: -26.5, r: 5.4, tube: 0.12, mat: matPearl },
      { z: -34.5, r: 6.0, tube: 0.09, mat: matChrome },
      { z: -49.0, r: 6.8, tube: 0.18, mat: matCobalt },
    ];
    for (let i = 0; i < portalSpecs.length; i++) {
      const sp = portalSpecs[i];
      const mesh = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(sp.r, sp.tube, 12, 52)),
        sp.mat,
      );
      mesh.position.set(0, 0.15, sp.z);
      mesh.rotation.z = i * 0.4;
      portalGroup.add(mesh);
      portalRings.push(mesh);
    }

    // ------------------------------------------------------------------
    // 3. GALLERY SCULPTURE TOTEMS (Wider left/right framing so text stays crystal clear!)
    // ------------------------------------------------------------------
    const totems: THREE.Group[] = [];

    // Totem 0: Quizzes — Faceted crystal icosahedron inside gyro rings
    const tQuizzes = new THREE.Group();
    tQuizzes.position.set(-3.7, 0.15, -15.5);
    const icoCore = new THREE.Mesh(
      trackGeo(new THREE.IcosahedronGeometry(1.18, 0)),
      matIridescentGlass,
    );
    const icoInner = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.68, 0)),
      matCobalt,
    );
    const gyroA = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.75, 0.055, 10, 44)),
      matChrome,
    );
    gyroA.rotation.x = Math.PI * 0.42;
    const gyroB = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.05, 0.032, 10, 44)),
      matWarmCopper,
    );
    gyroB.rotation.y = Math.PI * 0.35;
    tQuizzes.add(icoCore, icoInner, gyroA, gyroB);
    scene.add(tQuizzes);
    totems.push(tQuizzes);

    // Totem 1: Hackathons — Interlocking TorusKnot & pearl sphere
    const tHack = new THREE.Group();
    tHack.position.set(3.7, 0.25, -23.5);
    const knot = new THREE.Mesh(
      trackGeo(new THREE.TorusKnotGeometry(1.02, 0.25, 64, 10, 2, 3)),
      matCobalt,
    );
    const knotOrb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.55, 16, 16)),
      matChrome,
    );
    const hackHalo = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.92, 0.04, 10, 44)),
      matPearl,
    );
    hackHalo.rotation.set(0.9, 0.4, 0);
    tHack.add(knot, knotOrb, hackHalo);
    scene.add(tHack);
    totems.push(tHack);

    // Totem 2: Perks & Swag — LatheGeometry sculptural crystal capsule
    const tSwag = new THREE.Group();
    tSwag.position.set(-3.6, -0.05, -31.5);
    const lathePts: THREE.Vector2[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const y = (t - 0.5) * 3.1;
      const r = Math.sin(t * Math.PI) * 1.05 + 0.02;
      lathePts.push(new THREE.Vector2(r, y));
    }
    const capsuleGeo = trackGeo(new THREE.LatheGeometry(lathePts, 20));
    const capsuleMesh = new THREE.Mesh(capsuleGeo, matPearl);
    capsuleMesh.rotation.z = 0.22;
    const collar = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.07, 0.095, 10, 40)),
      matWarmCopper,
    );
    collar.rotation.set(Math.PI / 2, 0.22, 0);
    const crownRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.55, 0.036, 10, 42)),
      matChrome,
    );
    crownRing.position.y = 0.85;
    crownRing.rotation.set(Math.PI * 0.4, -0.35, 0);
    tSwag.add(capsuleMesh, collar, crownRing);
    scene.add(tSwag);
    totems.push(tSwag);

    // Totem 3: Builders & AI — Kinetic architectural cube constellation
    const tBuild = new THREE.Group();
    tBuild.position.set(3.6, 0.15, -39.5);
    const centerSphere = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.66, 16, 16)),
      matIridescentGlass,
    );
    tBuild.add(centerSphere);
    const cubeGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.46, 0.46));
    const cubeMats = [matChrome, matCobalt, matObsidian];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const elev = (i % 3 - 1) * 0.92;
      const rad = i % 2 === 0 ? 1.55 : 1.18;
      const c = new THREE.Mesh(cubeGeo, cubeMats[i % cubeMats.length]);
      c.position.set(Math.cos(a) * rad, elev, Math.sin(a) * rad);
      c.rotation.set(a, a * 0.6, 0.3);
      tBuild.add(c);
    }
    scene.add(tBuild);
    totems.push(tBuild);
    const totemBaseY = totems.map((g) => g.position.y);
    const totemScales = totems.map(() => 1);
    const totemAngles = totems.map(() => 0);

    // Invisible forgiving hit spheres for fast raycasting on all 4 totems
    const hitGeo = trackGeo(new THREE.SphereGeometry(2.35, 10, 10));
    const hitMat = trackMat(
      new THREE.MeshBasicMaterial({
        visible: false,
      }),
    );
    const hitProxies: THREE.Mesh[] = totems.map((totem, idx) => {
      const proxy = new THREE.Mesh(hitGeo, hitMat);
      proxy.userData.totemIndex = idx;
      totem.add(proxy);
      return proxy;
    });

    // ------------------------------------------------------------------
    // 4. SWEEPING IRIDESCENT SILK-GLASS ARCHES (Custom GLSL Fresnel)
    // ------------------------------------------------------------------
    const archShaderMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColorA: { value: new THREE.Color('#1D4ED8') },
          uColorB: { value: new THREE.Color('#38BDF8') },
          uColorC: { value: new THREE.Color('#FB923C') },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewPos;
          varying vec2 vUv;
          uniform float uTime;

          void main() {
            vUv = uv;
            vec3 pos = position;
            pos.y += sin(uv.x * 10.0 + uTime * 0.65) * 0.16;
            vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
            vViewPos = mvPos.xyz;
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          varying vec3 vNormal;
          varying vec3 vViewPos;
          varying vec2 vUv;
          uniform float uTime;
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          uniform vec3 uColorC;

          void main() {
            vec3 viewDir = normalize(-vViewPos);
            float fresnel = pow(1.0 - max(0.0, abs(dot(viewDir, vNormal))), 2.2);
            float wave = 0.5 + 0.5 * sin(vUv.x * 6.0 - uTime * 0.4);
            vec3 grad = mix(uColorA, uColorB, smoothstep(0.15, 0.85, wave));
            grad = mix(grad, uColorC, pow(fresnel, 1.8) * 0.55);
            float alpha = mix(0.08, 0.62, fresnel);
            gl_FragColor = vec4(grad, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.FrontSide,
      }),
    );

    const archCurveLeft = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-8.5, -2.5, 4),
      new THREE.Vector3(-6.2, 3.8, -10),
      new THREE.Vector3(-7.4, -1.8, -26),
      new THREE.Vector3(-5.8, 3.2, -40),
      new THREE.Vector3(-8.2, -0.5, -54),
    ]);
    const archCurveRight = new THREE.CatmullRomCurve3([
      new THREE.Vector3(8.5, 2.8, 4),
      new THREE.Vector3(6.6, -2.4, -12),
      new THREE.Vector3(7.6, 3.2, -28),
      new THREE.Vector3(6.2, -1.8, -42),
      new THREE.Vector3(8.6, 1.6, -54),
    ]);
    scene.add(
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(archCurveLeft, 44, 0.5, 8, false)),
        archShaderMat,
      ),
    );
    scene.add(
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(archCurveRight, 44, 0.42, 8, false)),
        archShaderMat,
      ),
    );

    // ------------------------------------------------------------------
    // 5. INSTANCED OPTICAL MICRO-PRISMS (Depth speed cues down corridor)
    // ------------------------------------------------------------------
    const PRISM_COUNT = 140;
    const prismGeo = trackGeo(new THREE.OctahedronGeometry(0.095, 0));
    const prismMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FFFFFF',
        metalness: 0.72,
        roughness: 0.16,
      }),
    );
    const prisms = new THREE.InstancedMesh(prismGeo, prismMat, PRISM_COUNT);
    prisms.frustumCulled = false;

    const prismSeeds = new Float32Array(PRISM_COUNT * 4);
    for (let i = 0; i < PRISM_COUNT; i++) {
      const ang = (i * 2.399963) % (Math.PI * 2);
      const rad = 2.6 + ((i * 73) % 100) / 100 * 9.5;
      const x = Math.cos(ang) * rad;
      const y = ((i * 37) % 100) / 100 * 11.0 - 4.2;
      const z = 9.0 - (i / PRISM_COUNT) * 64.0;
      const sc = 0.55 + ((i * 19) % 100) / 100 * 1.45;
      prismSeeds[i * 4] = x;
      prismSeeds[i * 4 + 1] = y;
      prismSeeds[i * 4 + 2] = z;
      prismSeeds[i * 4 + 3] = sc;

      _dummy.position.set(x, y, z);
      _dummy.rotation.set(i * 0.4, i * 0.7, 0);
      _dummy.scale.setScalar(sc);
      _dummy.updateMatrix();
      prisms.setMatrixAt(i, _dummy.matrix);

      // Subtle tint variation across chrome, sapphire, and warm ivory
      if (i % 7 === 0) _tempColor.set('#2563EB');
      else if (i % 11 === 0) _tempColor.set('#FB923C');
      else if (i % 5 === 0) _tempColor.set('#38BDF8');
      else _tempColor.set('#E2E8F0');
      prisms.setColorAt(i, _tempColor);
    }
    prisms.instanceMatrix.needsUpdate = true;
    if (prisms.instanceColor) prisms.instanceColor.needsUpdate = true;
    scene.add(prisms);

    // ------------------------------------------------------------------
    // 6. ARCHITECTURAL PERSPECTIVE FLOOR (Blends seamlessly into Fog)
    // ------------------------------------------------------------------
    const floorTex = createGalleryFloorTexture();
    floorTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    textures.push(floorTex);
    const floorMesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(110, 140)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: floorTex,
          roughness: 0.9,
          metalness: 0.04,
        }),
      ),
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, -5.8, -28);
    scene.add(floorMesh);

    // ------------------------------------------------------------------
    // CAMERA FLIGHT RAILS (Scroll-Choreographed Zoom, Fly-Through & Orbit)
    // ------------------------------------------------------------------
    const camRail = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.35, 9.0),     // 0.00 Hero arrival
      new THREE.Vector3(0.0, 0.1, 3.3),      // 0.18 Zoom IN on chrome X
      new THREE.Vector3(0.4, 0.25, -7.8),    // 0.32 Portal tunnel fly-through
      new THREE.Vector3(1.5, 0.2, -14.2),    // 0.45 Sweeping past Quizzes totem
      new THREE.Vector3(-1.45, 0.3, -22.2),  // 0.58 Sweeping past Hackathons totem
      new THREE.Vector3(1.45, -0.05, -30.2), // 0.70 Sweeping past Swag totem
      new THREE.Vector3(-1.25, 0.25, -38.0), // 0.82 Sweeping past Builders totem
      new THREE.Vector3(0.0, 1.5, -45.5),    // 1.00 Grand finale wide pullback
    ]);

    const lookRail = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.1, 0.0),      // 0.00 Lock hero X
      new THREE.Vector3(0.0, 0.1, -6.0),     // 0.18 Aim into tunnel
      new THREE.Vector3(0.0, 0.1, -18.0),    // 0.32 Straight through portals
      new THREE.Vector3(-1.85, 0.05, -16.2), // 0.45 Tilt toward Quizzes totem
      new THREE.Vector3(1.85, 0.1, -24.2),   // 0.58 Tilt toward Hackathons totem
      new THREE.Vector3(-1.75, 0.0, -32.2),  // 0.70 Tilt toward Swag totem
      new THREE.Vector3(1.75, 0.05, -40.2),  // 0.82 Tilt toward Builders totem
      new THREE.Vector3(0.0, 0.3, -55.0),    // 1.00 Horizon zenith
    ]);

    // Pre-warm shaders once on GPU devices
    if (!isSoftwareGl) {
      try {
        renderer.compile(scene, camera);
      } catch {
        /* ignore */
      }
    }
    readyCbRef.current?.('compiled');

    // Pointer tracking + throttled raycasting against interactive 3D totems
    let viewWidth = window.innerWidth;
    let viewHeight = Math.max(window.innerHeight, 1);
    let isNarrow = viewWidth < 768;
    let targetPtrX = 0;
    let targetPtrY = 0;
    let ptrX = 0;
    let ptrY = 0;
    let hoveredTotem: number | null = null;
    let lastRaycastTime = 0;
    let smoothProgress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

    const updateHit = (clientX: number, clientY: number): number | null => {
      // Skip raycasting while far away in hero arrival or finale
      if (smoothProgress < 0.22 || smoothProgress > 0.92) return null;
      _pointerNdc.x = (clientX / viewWidth) * 2 - 1;
      _pointerNdc.y = -(clientY / viewHeight) * 2 + 1;
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(hitProxies, false);
      if (hits.length > 0 && hits[0].distance < 22) {
        const idx = hits[0].object.userData.totemIndex;
        return typeof idx === 'number' ? idx : null;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      targetPtrX = (e.clientX / viewWidth) * 2 - 1;
      targetPtrY = (e.clientY / viewHeight) * 2 - 1;

      if (smoothProgress < 0.22 || smoothProgress > 0.92) {
        if (hoveredTotem !== null) {
          hoveredTotem = null;
          hoverCbRef.current?.(null);
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button, input, aside, nav')) {
        if (hoveredTotem !== null) {
          hoveredTotem = null;
          hoverCbRef.current?.(null);
        }
        return;
      }

      const now = performance.now();
      if (now - lastRaycastTime < 48) return;
      lastRaycastTime = now;

      const hit = updateHit(e.clientX, e.clientY);
      if (hit !== hoveredTotem) {
        hoveredTotem = hit;
        hoverCbRef.current?.(hit);
      }
    };

    const onWindowClick = (e: MouseEvent) => {
      if (smoothProgress < 0.22 || smoothProgress > 0.92) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button, input, aside, nav, .studio-sheet')) {
        return;
      }
      const hit = updateHit(e.clientX, e.clientY);
      if (hit !== null) {
        selectCbRef.current?.(hit);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('click', onWindowClick);

    const onResize = () => {
      viewWidth = window.innerWidth;
      viewHeight = Math.max(window.innerHeight, 1);
      isNarrow = viewWidth < 768;
      camera.aspect = viewWidth / viewHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5),
      );
      renderer.setSize(viewWidth, viewHeight, false);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const reducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let frameId = 0;
    let disposed = false;
    let warmFrameCount = 0;
    let firstFrameEmitted = false;
    let smoothVel = 0;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const wgl2 = renderer.getContext() as WebGL2RenderingContext;
      if (typeof wgl2.fenceSync === 'function') {
        const sync = wgl2.fenceSync(wgl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        wgl2.flush();
        const poll = () => {
          if (disposed) {
            if (sync) wgl2.deleteSync(sync);
            return;
          }
          const state = sync && wgl2.getSyncParameter(sync, wgl2.SYNC_STATUS);
          if (state === wgl2.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) wgl2.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    }

    function renderFrame(now: number) {
      if (disposed) return;

      if (document.hidden || contextLost) {
        if (isSoftwareGl) {
          frameId = window.setTimeout(() => renderFrame(performance.now()), 200);
        } else {
          frameId = requestAnimationFrame(renderFrame);
        }
        return;
      }

      const safeNow = Number.isFinite(now) ? now : performance.now();
      const dt = Math.max(0, Math.min((safeNow - lastTime) / 1000, 0.08));
      lastTime = safeNow;
      const t = safeNow * 0.001;

      const rawVal = Number.isFinite(scrollProgressRef.current)
        ? scrollProgressRef.current
        : 0;
      const rawProgress = THREE.MathUtils.clamp(rawVal, 0, 1);
      smoothProgress = THREE.MathUtils.clamp(
        THREE.MathUtils.damp(smoothProgress, rawProgress, 4.6, dt),
        0,
        1,
      );
      if (!Number.isFinite(smoothProgress)) smoothProgress = rawProgress;

      const rawVel = Number.isFinite(scrollVelocityRef.current)
        ? scrollVelocityRef.current
        : 0;
      smoothVel = THREE.MathUtils.damp(smoothVel, rawVel, 5.2, dt);

      ptrX = THREE.MathUtils.damp(ptrX, targetPtrX, 3.6, dt);
      ptrY = THREE.MathUtils.damp(ptrY, targetPtrY, 3.6, dt);

      // Update camera flight rail (+ cinematic intro push-in offset)
      camRail.getPointAt(smoothProgress, _camPos);
      lookRail.getPointAt(smoothProgress, _camTarget);

      if (!introStartedRef.current && !reducedMotion) {
        _camPos.z += 5.2;
        _camPos.y += 0.35;
      }

      // Mobile slight pullback for cleaner framing (cached resize flag)
      if (isNarrow) {
        _camPos.z += 2.2 * (1 - smoothProgress * 0.65);
        _camPos.x *= 0.45;
      }

      // Layer subtle magnetic pointer parallax & breathing motion
      const breatheX = reducedMotion ? 0 : Math.sin(t * 0.45) * 0.1;
      const breatheY = reducedMotion ? 0 : Math.cos(t * 0.36) * 0.08;
      _camPos.x += ptrX * 0.65 + breatheX;
      _camPos.y += -ptrY * 0.4 + breatheY;

      _currentPos.lerp(_camPos, 1 - Math.exp(-5.2 * dt));
      _currentTarget.lerp(_camTarget, 1 - Math.exp(-7.5 * dt));

      camera.position.copy(_currentPos);
      camera.lookAt(_currentTarget);

      // Dynamic velocity-linked FOV warp (only recompute projection matrix on visible delta)
      const velBoost = Math.min(Math.abs(smoothVel) * 0.32, 13);
      const targetFov = (isNarrow ? 50 : 45) + velBoost;
      if (Math.abs(camera.fov - targetFov) > 0.15) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 5.0, dt);
        camera.updateProjectionMatrix();
      }

      // Morph sunlit studio background & fog smoothly across chapters
      const scaled = smoothProgress * (CHAPTER_BG.length - 1);
      const i0 = Math.max(
        0,
        Math.min(Math.floor(scaled), CHAPTER_BG.length - 2),
      );
      const frac = THREE.MathUtils.clamp(scaled - i0, 0, 1);
      _bgColor.copy(CHAPTER_BG[i0]).lerp(CHAPTER_BG[i0 + 1], frac);
      (scene.background as THREE.Color).copy(_bgColor);
      if (scene.fog) scene.fog.color.copy(_bgColor);

      // Animate Hero Monument (responsive gyro tilt & idle sculpt float)
      const heroSpin = reducedMotion ? 0 : t * 0.22;
      heroGroup.rotation.y =
        ptrX * 0.36 + smoothProgress * Math.PI * 1.4 + Math.sin(heroSpin) * 0.25;
      heroGroup.rotation.x = ptrY * 0.24 + Math.cos(heroSpin * 0.8) * 0.1;
      heroGroup.position.y = 0.1 + (reducedMotion ? 0 : Math.sin(t * 0.7) * 0.14);
      heroRingOuter.rotation.z = reducedMotion ? 0 : t * 0.18 + smoothProgress * 3.2;
      heroRingInner.rotation.z = reducedMotion ? 0 : -t * 0.26 - smoothProgress * 2.4;

      // Animate portal rings (spin surges slightly with scroll velocity)
      for (let i = 0; i < portalRings.length; i++) {
        const ring = portalRings[i];
        if (!reducedMotion) {
          ring.rotation.z +=
            (i % 2 === 0 ? 1 : -1) * (0.09 + velBoost * 0.028) * dt;
          ring.rotation.x = Math.sin(t * 0.25 + i) * 0.08;
        }
      }

      // Animate sculpture gallery totems (anchored to base Y + hover turbo spin & scale!)
      for (let i = 0; i < totems.length; i++) {
        const totem = totems[i];
        const isHovered = hoveredTotem === i;
        const targetScale = isHovered ? 1.18 : 1.0;
        totemScales[i] = THREE.MathUtils.damp(totemScales[i], targetScale, 8, dt);
        totem.scale.setScalar(totemScales[i]);

        if (!reducedMotion) {
          const spinRate = isHovered ? 1.85 : 0.3 + i * 0.05;
          totemAngles[i] += spinRate * dt;
          totem.rotation.y = totemAngles[i] + smoothProgress * 2.6;
          totem.rotation.x = Math.sin(t * 0.4 + i * 1.3) * (isHovered ? 0.28 : 0.16);
          totem.position.y = totemBaseY[i] + Math.sin(t * 0.85 + i * 1.7) * 0.22;
        }
      }

      // Update iridescent arch shader time
      archShaderMat.uniforms.uTime.value = t;

      // Gentle optical prism drift
      if (!reducedMotion) {
        prisms.rotation.z = Math.sin(t * 0.06) * 0.05;
      }

      renderer.render(scene, camera);

      warmFrameCount += 1;
      if (!firstFrameEmitted && (warmFrameCount >= 2 || reducedMotion || isSoftwareGl)) {
        firstFrameEmitted = true;
        readyCbRef.current?.('frame');
      }

      if (reducedMotion) return;
      if (isSoftwareGl) afterDraw(() => renderFrame(performance.now()));
      else frameId = requestAnimationFrame(renderFrame);
    }

    if (reducedMotion) {
      renderFrame(performance.now());
    } else if (isSoftwareGl) {
      frameId = window.setTimeout(() => renderFrame(performance.now()), 20);
    } else {
      frameId = requestAnimationFrame(renderFrame);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onWindowClick);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((tx) => tx.dispose());
      envTarget.dispose();
      renderer.dispose();

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [scrollProgressRef, scrollVelocityRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      style={{
        background:
          'radial-gradient(circle at 22% 18%, #FFFFFF 0%, #EFF2F8 52%, #E8EDF6 100%)',
      }}
    />
  );
}
