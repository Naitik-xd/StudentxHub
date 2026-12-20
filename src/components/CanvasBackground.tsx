import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

type RGBTriplet = [string, string, string];

interface LayerPaletteStages {
  dark: [RGBTriplet, RGBTriplet, RGBTriplet];
  light: [RGBTriplet, RGBTriplet, RGBTriplet];
  darkOpacity: number;
  lightOpacity: number;
}

const RIGHT_BACK_PALETTE: LayerPaletteStages = {
  dark: [
    ['#00d4ff', '#2563eb', '#6d28d9'],
    ['#00f5a0', '#06b6d4', '#4f46e5'],
    ['#f43f8e', '#ff6b2b', '#fbbf24'],
  ],
  light: [
    ['#00a3cc', '#1d4ed8', '#5b21b6'],
    ['#00b87a', '#0891b2', '#4338ca'],
    ['#db2777', '#ea580c', '#d97706'],
  ],
  darkOpacity: 0.62,
  lightOpacity: 0.84,
};

const RIGHT_FRONT_PALETTE: LayerPaletteStages = {
  dark: [
    ['#38bdf8', '#4f46e5', '#a855f7'],
    ['#34d399', '#22d3ee', '#818cf8'],
    ['#ff4fa3', '#ff7b00', '#ffd000'],
  ],
  light: [
    ['#0284c7', '#4338ca', '#9333ea'],
    ['#059669', '#06b6d4', '#6366f1'],
    ['#e11d74', '#ea580c', '#eab308'],
  ],
  darkOpacity: 0.78,
  lightOpacity: 0.92,
};

const LEFT_BACK_PALETTE: LayerPaletteStages = {
  dark: [
    ['#f43f8e', '#ff6b2b', '#fbbf24'],
    ['#6366f1', '#c026d3', '#38bdf8'],
    ['#00f5a0', '#00d4ff', '#fbbf24'],
  ],
  light: [
    ['#db2777', '#ea580c', '#d97706'],
    ['#4f46e5', '#a21caf', '#0284c7'],
    ['#00b87a', '#0099c2', '#d97706'],
  ],
  darkOpacity: 0.6,
  lightOpacity: 0.82,
};

const LEFT_FRONT_PALETTE: LayerPaletteStages = {
  dark: [
    ['#ff4fa3', '#ff7b00', '#ffd000'],
    ['#818cf8', '#e879f9', '#22d3ee'],
    ['#34d399', '#38bdf8', '#fde047'],
  ],
  light: [
    ['#e11d74', '#ea580c', '#eab308'],
    ['#6366f1', '#c026d3', '#0891b2'],
    ['#059669', '#0284c7', '#ca8a04'],
  ],
  darkOpacity: 0.76,
  lightOpacity: 0.91,
};

const RIBBON_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uScrollVel;
  uniform vec2 uPointer;
  uniform float uPhase;
  uniform float uWaveAmp;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vCrest;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float along = uv.x;
    float across = uv.y - 0.5;
    float velBoost = 1.0 + min(abs(uScrollVel) * 0.45, 0.85);

    // Liquid flowing Z-wave + subtle lateral breathe
    float waveA = sin(along * 7.5 - uTime * (0.72 + min(abs(uScrollVel) * 0.25, 0.5)) + uScroll * 4.2 + uPhase);
    float waveB = cos(along * 13.0 + uTime * 0.45 - uScroll * 2.8 + uPhase * 1.7 + across * 2.4);
    float breathe = sin(along * 5.2 + uTime * 0.55 + uPhase * 0.8) * 0.14;

    pos.z += (waveA * 0.46 + waveB * 0.18) * uWaveAmp * velBoost;
    pos.x += breathe * (0.5 + abs(across)) * (1.0 + min(abs(uScrollVel) * 0.2, 0.35));

    // Gentle cursor parallax tilt
    pos.x += uPointer.x * (0.14 + across * 0.18);
    pos.y += uPointer.y * 0.12;
    pos.z += (uPointer.x * across * 0.28) + (uPointer.y * (along - 0.5) * 0.22);

    vCrest = waveA * 0.5 + 0.5;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const RIBBON_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uScrollVel;
  uniform vec2 uPointer;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uSoftLeft;
  uniform float uSoftRight;
  uniform float uStrandFreq;
  uniform float uOpacity;
  uniform float uLightMix;
  uniform float uPhase;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vCrest;

  void main() {
    float u = vUv.x;
    float v = vUv.y;

    // Asymmetric outer-crisp / inner-soft edge masking
    float leftMask = smoothstep(0.0, uSoftLeft, v);
    float rightMask = smoothstep(0.0, uSoftRight, 1.0 - v);
    float topBottomFade = smoothstep(0.0, 0.05, u) * smoothstep(0.0, 0.05, 1.0 - u);
    float edgeMask = leftMask * rightMask * topBottomFade;

    if (edgeMask < 0.002) discard;

    // 3-stop saturated gradient sweeping across width and drifting slowly along length
    float gradPos = clamp(
      v * 0.86 + 0.07 + sin(u * 3.8 - uTime * 0.28 + uPhase + uScroll * 2.2) * 0.14,
      0.0,
      1.0
    );

    vec3 baseCol = mix(uColorA, uColorB, smoothstep(0.0, 0.54, gradPos));
    baseCol = mix(baseCol, uColorC, smoothstep(0.46, 1.0, gradPos));

    // Fine parallel silk filaments — sharp ridges & clean luminous troughs (zero muddy gray)
    float strandCoord = v * uStrandFreq + sin(u * 5.4 + uTime * 0.35 + uPhase) * 0.55;
    float sWave = sin(strandCoord * 6.2831853);
    float ridge = pow(max(sWave * 0.5 + 0.5, 0.0), 2.1);
    float fineRidge = pow(max(sin((strandCoord * 2.0 + 0.4) * 6.2831853) * 0.5 + 0.5, 0.0), 3.0);

    vec3 liftedCol = mix(baseCol * (uLightMix > 0.5 ? 0.94 : 0.82), baseCol * 1.24 + vec3(0.06), ridge * 0.65 + fineRidge * 0.25);

    // Kinetic running light streaks gliding along individual filament tracks
    float laneIdx = floor(v * uStrandFreq * 0.5);
    float laneSeed = fract(sin(laneIdx * 127.1 + uPhase * 31.7) * 43758.5453);
    float streakSpeed = 0.22 + laneSeed * 0.32 + min(abs(uScrollVel) * 0.22, 0.5);
    float streakCoord = fract(u * 1.4 - uTime * streakSpeed + laneSeed * 6.0);
    float streak = smoothstep(0.0, 0.09, streakCoord) * smoothstep(0.28, 0.09, streakCoord);
    float streakMask = smoothstep(0.45, 0.92, sWave * 0.5 + 0.5);
    float streakBoost = (0.32 + min(abs(uScrollVel) * 0.35, 0.65)) * streak * streakMask;

    vec3 streakColor = mix(baseCol * 1.35 + vec3(0.18), vec3(1.0), 0.38);
    vec3 color = liftedCol + streakColor * streakBoost;

    // Subtle optical rim glow along sculpted edges
    float outerRim = (1.0 - smoothstep(0.0, 0.12, v)) * step(uSoftLeft, uSoftRight)
                   + (1.0 - smoothstep(0.0, 0.12, 1.0 - v)) * step(uSoftRight, uSoftLeft);
    color += mix(uColorA, uColorC, 0.5) * outerRim * (0.28 + uLightMix * 0.12);

    // Pointer-responsive specular shimmer
    vec2 pDelta = (vWorldPos.xy * 0.12) - uPointer;
    float spec = exp(-dot(pDelta, pDelta) * 2.6) * (0.22 + ridge * 0.25);
    color += (baseCol * 0.6 + vec3(0.45)) * spec * (1.0 - uLightMix * 0.35);

    // Gentle crest illumination (never gray!)
    color *= 0.94 + vCrest * 0.16;

    // Slightly modulate alpha with filament richness so layered ribbons weave visibly
    float alpha = edgeMask * uOpacity * (0.76 + ridge * 0.24 + streakBoost * 0.2);
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.96));
  }
`;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function buildRibbonGeometry(
  points: THREE.Vector3[],
  maxWidth: number,
  lengthSegs: number,
  widthSegs: number,
  bankPhase: number,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.55);
  const vertexCount = (lengthSegs + 1) * (widthSegs + 1);
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  const forward = new THREE.Vector3(0, 0, 1);
  const side = new THREE.Vector3();
  const bankedSide = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const p = new THREE.Vector3();
  const tan = new THREE.Vector3();

  let ptr = 0;
  let uvPtr = 0;

  for (let i = 0; i <= lengthSegs; i++) {
    const u = i / lengthSegs;
    curve.getPointAt(u, p);
    curve.getTangentAt(u, tan).normalize();

    // Guaranteed view-facing pinch-free frame: force side.x > 0 so v=0 is left, v=1 is right
    side.crossVectors(tan, forward);
    if (side.lengthSq() < 1e-5) {
      side.set(1, 0, 0);
    } else {
      side.normalize();
    }
    if (side.x < 0) side.negate();

    normal.crossVectors(side, tan).normalize();

    // Subtle banking twist along the sweep without ever flipping edge-on
    const bank = Math.sin(u * Math.PI * 2.1 + bankPhase) * 0.24;
    const cb = Math.cos(bank);
    const sb = Math.sin(bank);
    bankedSide.copy(side).multiplyScalar(cb).addScaledVector(normal, sb).normalize();

    // Gently keep ribbons full & gracefully curved off-screen
    const widthProfile = maxWidth * (0.9 + Math.sin(u * Math.PI * 2.6 + bankPhase) * 0.14);

    for (let j = 0; j <= widthSegs; j++) {
      const v = j / widthSegs;
      const centered = v - 0.5;
      const arch = Math.sin(v * Math.PI) * maxWidth * 0.14;

      positions[ptr] = p.x + bankedSide.x * centered * widthProfile + normal.x * arch;
      positions[ptr + 1] = p.y + bankedSide.y * centered * widthProfile + normal.y * arch;
      positions[ptr + 2] = p.z + bankedSide.z * centered * widthProfile + normal.z * arch;

      normals[ptr] = normal.x;
      normals[ptr + 1] = normal.y;
      normals[ptr + 2] = normal.z;

      uvs[uvPtr] = u;
      uvs[uvPtr + 1] = v;

      ptr += 3;
      uvPtr += 2;
    }
  }

  const stride = widthSegs + 1;
  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < widthSegs; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

function getIsLightMode(): boolean {
  return (
    !document.documentElement.classList.contains('dark') ||
    document.body.classList.contains('light-mode')
  );
}

/* Pre-allocated color blending helpers */
const _cDark = new THREE.Color();
const _cLight = new THREE.Color();
const _cStageA = new THREE.Color();
const _cStageB = new THREE.Color();
const _cStageC = new THREE.Color();

function updatePaletteUniforms(
  material: THREE.ShaderMaterial,
  palette: LayerPaletteStages,
  scrollProg: number,
  lightMix: number,
  isMobile: boolean,
) {
  const s01 = smoothstep(0.0, 0.5, scrollProg);
  const s12 = smoothstep(0.5, 1.0, scrollProg);
  const targets = [
    material.uniforms.uColorA.value as THREE.Color,
    material.uniforms.uColorB.value as THREE.Color,
    material.uniforms.uColorC.value as THREE.Color,
  ];

  for (let idx = 0; idx < 3; idx++) {
    _cStageA.set(palette.dark[0][idx]);
    _cStageB.set(palette.dark[1][idx]);
    _cStageC.set(palette.dark[2][idx]);
    _cDark.copy(_cStageA).lerp(_cStageB, s01).lerp(_cStageC, s12);

    _cStageA.set(palette.light[0][idx]);
    _cStageB.set(palette.light[1][idx]);
    _cStageC.set(palette.light[2][idx]);
    _cLight.copy(_cStageA).lerp(_cStageB, s01).lerp(_cStageC, s12);

    targets[idx].copy(_cDark).lerp(_cLight, lightMix);
  }

  const baseOpacity = THREE.MathUtils.lerp(
    palette.darkOpacity,
    palette.lightOpacity,
    lightMix,
  );
  const mobileScale = isMobile ? THREE.MathUtils.lerp(0.86, 0.82, lightMix) : 1.0;

  material.uniforms.uOpacity.value = baseOpacity * mobileScale;
  material.uniforms.uLightMix.value = lightMix;
}

/* Matching HTML5 2D Canvas Silk-Ribbon Fallback */
function Canvas2DFallback() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let scrollTarget = 0;
    let scrollCur = 0;
    let lightMix = getIsLightMode() ? 1 : 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollTarget = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };
    onScroll();

    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });

    const samplePalette = (palette: LayerPaletteStages, prog: number, lMix: number): RGBTriplet => {
      const s01 = smoothstep(0, 0.5, prog);
      const s12 = smoothstep(0.5, 1, prog);
      const out: RGBTriplet = ['#00d4ff', '#2563eb', '#6d28d9'];
      for (let i = 0; i < 3; i++) {
        _cStageA.set(palette.dark[0][i]);
        _cStageB.set(palette.dark[1][i]);
        _cStageC.set(palette.dark[2][i]);
        _cDark.copy(_cStageA).lerp(_cStageB, s01).lerp(_cStageC, s12);

        _cStageA.set(palette.light[0][i]);
        _cStageB.set(palette.light[1][i]);
        _cStageC.set(palette.light[2][i]);
        _cLight.copy(_cStageA).lerp(_cStageB, s01).lerp(_cStageC, s12);

        out[i] = `#${_cDark.lerp(_cLight, lMix).getHexString()}`;
      }
      return out;
    };

    const drawRibbon = (
      side: 'left' | 'right',
      layer: 'back' | 'front',
      palette: LayerPaletteStages,
      w: number,
      h: number,
      t: number,
    ) => {
      const isMobile = w < 768;
      const anchorX =
        side === 'right'
          ? w * (isMobile ? 0.94 : 0.935)
          : w * (isMobile ? 0.06 : 0.065);
      const spread = (isMobile ? 54 : 95) * (layer === 'back' ? 1.15 : 0.85);
      const strands = isMobile ? 18 : 24;
      const colors = samplePalette(palette, scrollCur, lightMix);
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, colors[0]);
      grad.addColorStop(0.5, colors[1]);
      grad.addColorStop(1, colors[2]);

      const baseOpacity =
        THREE.MathUtils.lerp(palette.darkOpacity, palette.lightOpacity, lightMix) *
        (layer === 'back' ? 0.34 : 0.44) *
        (isMobile ? 0.86 : 1);

      ctx.strokeStyle = grad;
      ctx.lineCap = 'round';

      for (let s = 0; s < strands; s++) {
        const frac = s / Math.max(1, strands - 1);
        const offsetX = (frac - 0.5) * spread * (side === 'right' ? 1 : -1);
        const edgeFade =
          side === 'right'
            ? smoothstep(0, layer === 'back' ? 0.45 : 0.25, frac)
            : smoothstep(0, layer === 'back' ? 0.45 : 0.25, 1 - frac);

        ctx.globalAlpha = baseOpacity * (0.45 + 0.55 * edgeFade);
        ctx.lineWidth = layer === 'front' ? 2.2 : 1.7;
        ctx.beginPath();

        const steps = 28;
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          const y = u * (h + 120) - 60;
          const phase = (side === 'right' ? 0 : 2.1) + (layer === 'front' ? 1.1 : 0);
          const sway =
            Math.sin(u * Math.PI * 2.2 + t * 0.55 + scrollCur * 2.5 + phase) *
            (isMobile ? 18 : 34);
          const x = anchorX + offsetX + sway;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const renderFrame = () => {
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      scrollCur = THREE.MathUtils.damp(scrollCur, scrollTarget, 5, dt);
      lightMix = THREE.MathUtils.damp(lightMix, getIsLightMode() ? 1 : 0, 5, dt);

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      drawRibbon('left', 'back', LEFT_BACK_PALETTE, w, h, elapsed);
      drawRibbon('left', 'front', LEFT_FRONT_PALETTE, w, h, elapsed);
      drawRibbon('right', 'back', RIGHT_BACK_PALETTE, w, h, elapsed);
      drawRibbon('right', 'front', RIGHT_FRONT_PALETTE, w, h, elapsed);

      if (!prefersReducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onVisibility = () => {
      if (!document.hidden && !prefersReducedMotion) {
        lastTime = performance.now();
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    renderFrame();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="sxh-mobile-readability-scrim absolute inset-0 md:hidden" />
    </div>
  );
}

export function CanvasBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [useFallback2D, setUseFallback2D] = useState(false);

  useEffect(() => {
    if (useFallback2D) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    /* Single upfront WebGL context acquisition — NO probe canvas, NO loseContext() */
    const contextAttrs: WebGLContextAttributes = {
      alpha: true,
      antialias: true,
      depth: true,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    };

    let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
    try {
      gl = (canvas.getContext('webgl2', contextAttrs) ||
        canvas.getContext('webgl', contextAttrs)) as
        | WebGL2RenderingContext
        | WebGLRenderingContext
        | null;
    } catch {
      setUseFallback2D(true);
      return;
    }

    if (!gl) {
      setUseFallback2D(true);
      return;
    }

    /* Detect software WebGL strictly from the live context */
    let isSoftwareGl = false;
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const gpu = String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      isSoftwareGl = false;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl,
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setUseFallback2D(true);
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isMobile = window.innerWidth < 768;

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      60,
    );
    camera.position.set(0, 0, isMobile ? 11.8 : 9.8);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.ShaderMaterial[] = [];

    const createRibbonMesh = (
      points: THREE.Vector3[],
      maxWidth: number,
      lengthSegs: number,
      widthSegs: number,
      softLeft: number,
      softRight: number,
      strandFreq: number,
      phase: number,
      waveAmp: number,
      palette: LayerPaletteStages,
    ) => {
      const geo = buildRibbonGeometry(points, maxWidth, lengthSegs, widthSegs, phase);
      geometries.push(geo);

      const mat = new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERT,
        fragmentShader: RIBBON_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
        uniforms: {
          uTime: { value: 0 },
          uScroll: { value: 0 },
          uScrollVel: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uColorA: { value: new THREE.Color(palette.dark[0][0]) },
          uColorB: { value: new THREE.Color(palette.dark[0][1]) },
          uColorC: { value: new THREE.Color(palette.dark[0][2]) },
          uSoftLeft: { value: softLeft },
          uSoftRight: { value: softRight },
          uStrandFreq: { value: strandFreq },
          uOpacity: { value: palette.darkOpacity },
          uLightMix: { value: 0 },
          uPhase: { value: phase },
          uWaveAmp: { value: waveAmp },
        },
      });
      materials.push(mat);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      return mesh;
    };

    const lenSegs = isMobile ? 128 : 176;
    const widSegs = isMobile ? 14 : 20;
    const sw = isMobile ? 0.68 : 0.92;

    /* Right margin group (2 layered silk ribbons) */
    const rightGroup = new THREE.Group();
    const rightBackPts = [
      new THREE.Vector3(0.45, 13.5, -0.9),
      new THREE.Vector3(-0.35, 7.6, -0.3),
      new THREE.Vector3(0.55, 1.8, -1.1),
      new THREE.Vector3(-0.42, -3.6, -0.2),
      new THREE.Vector3(0.38, -8.8, -0.85),
      new THREE.Vector3(-0.2, -13.5, -0.4),
    ];
    const rightFrontPts = [
      new THREE.Vector3(-0.18, 13.5, 0.25),
      new THREE.Vector3(0.62, 7.1, 0.55),
      new THREE.Vector3(-0.28, 1.4, -0.15),
      new THREE.Vector3(0.48, -4.1, 0.5),
      new THREE.Vector3(-0.32, -9.2, 0.1),
      new THREE.Vector3(0.36, -13.5, 0.45),
    ];

    const rightBackMesh = createRibbonMesh(
      rightBackPts,
      2.6 * sw,
      lenSegs,
      widSegs,
      0.22,
      0.03,
      28.0,
      0.4,
      0.95,
      RIGHT_BACK_PALETTE,
    );
    const rightFrontMesh = createRibbonMesh(
      rightFrontPts,
      2.05 * sw,
      lenSegs,
      widSegs,
      0.13,
      0.024,
      38.0,
      1.85,
      1.08,
      RIGHT_FRONT_PALETTE,
    );
    rightGroup.add(rightBackMesh, rightFrontMesh);
    scene.add(rightGroup);

    /* Left margin group (2 layered silk ribbons — counter-phased palette) */
    const leftGroup = new THREE.Group();
    const leftBackPts = [
      new THREE.Vector3(-0.42, 13.5, -0.85),
      new THREE.Vector3(0.38, 7.4, -0.25),
      new THREE.Vector3(-0.52, 1.5, -1.05),
      new THREE.Vector3(0.44, -3.9, -0.2),
      new THREE.Vector3(-0.36, -9.1, -0.8),
      new THREE.Vector3(0.24, -13.5, -0.35),
    ];
    const leftFrontPts = [
      new THREE.Vector3(0.22, 13.5, 0.25),
      new THREE.Vector3(-0.58, 7.0, 0.52),
      new THREE.Vector3(0.32, 1.1, -0.18),
      new THREE.Vector3(-0.46, -4.4, 0.46),
      new THREE.Vector3(0.34, -9.4, 0.08),
      new THREE.Vector3(-0.32, -13.5, 0.42),
    ];

    const leftBackMesh = createRibbonMesh(
      leftBackPts,
      2.55 * sw,
      lenSegs,
      widSegs,
      0.03,
      0.22,
      30.0,
      2.6,
      0.92,
      LEFT_BACK_PALETTE,
    );
    const leftFrontMesh = createRibbonMesh(
      leftFrontPts,
      2.0 * sw,
      lenSegs,
      widSegs,
      0.024,
      0.13,
      42.0,
      4.15,
      1.05,
      LEFT_FRONT_PALETTE,
    );
    leftGroup.add(leftBackMesh, leftFrontMesh);
    scene.add(leftGroup);

    const meshPairs: Array<{ mesh: THREE.Mesh; palette: LayerPaletteStages }> = [
      { mesh: rightBackMesh, palette: RIGHT_BACK_PALETTE },
      { mesh: rightFrontMesh, palette: RIGHT_FRONT_PALETTE },
      { mesh: leftBackMesh, palette: LEFT_BACK_PALETTE },
      { mesh: leftFrontMesh, palette: LEFT_FRONT_PALETTE },
    ];

    /* Runtime state */
    let disposed = false;
    let contextLost = false;
    let fallbackTimer = 0;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    let lastScrollY = window.scrollY;
    let scrollTarget = 0;
    let scrollCur = 0;
    let scrollVelTarget = 0;
    let scrollVelCur = 0;

    const pointerTarget = { x: 0, y: 0 };
    const pointerCur = { x: 0, y: 0 };

    let lightTarget = getIsLightMode() ? 1 : 0;
    let lightMix = lightTarget;

    const computeScrollTarget = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollTarget = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };
    computeScrollTarget();

    const handleScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      scrollVelTarget = THREE.MathUtils.clamp(dy / 45, -2.5, 2.5);
      computeScrollTarget();
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerTarget.y = 1 - (e.clientY / Math.max(1, window.innerHeight)) * 2;
    };

    const handleResize = () => {
      isMobile = window.innerWidth < 768;
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.position.z = isMobile ? 11.8 : 9.8;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      computeScrollTarget();
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(() => {
        if (!disposed && contextLost) {
          setUseFallback2D(true);
        }
      }, 900);
    };

    const handleContextRestored = () => {
      contextLost = false;
      window.clearTimeout(fallbackTimer);
      lastTime = performance.now();
      if (!disposed) {
        if (prefersReducedMotion) renderSingleFrame(0);
        else tick();
      }
    };

    const themeObserver = new MutationObserver(() => {
      lightTarget = getIsLightMode() ? 1 : 0;
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const anchorGroups = () => {
      const fovRad = THREE.MathUtils.degToRad(camera.fov) * 0.5;
      const tanHalfFov = Math.tan(fovRad);

      const widthScale = isMobile ? 0.72 : 1.0;

      const rightZ = -0.35 + Math.sin(scrollCur * Math.PI * 1.5) * 0.28;
      const rightDist = camera.position.z - rightZ;
      const rightHalfW = tanHalfFov * rightDist * camera.aspect;
      rightGroup.scale.set(widthScale, 1, 1);
      rightGroup.position.set(
        rightHalfW * (isMobile ? 0.94 : 0.91),
        (scrollCur - 0.5) * 1.85,
        rightZ,
      );
      rightGroup.rotation.set(
        pointerCur.y * 0.05 + (scrollCur - 0.5) * 0.08,
        -0.18 + pointerCur.x * 0.08,
        0.04 + Math.sin(scrollCur * Math.PI) * 0.04,
      );

      const leftZ = -0.45 + Math.cos(scrollCur * Math.PI * 1.5) * 0.28;
      const leftDist = camera.position.z - leftZ;
      const leftHalfW = tanHalfFov * leftDist * camera.aspect;
      leftGroup.scale.set(widthScale, 1, 1);
      leftGroup.position.set(
        -leftHalfW * (isMobile ? 0.94 : 0.91),
        (0.5 - scrollCur) * 1.75,
        leftZ,
      );
      leftGroup.rotation.set(
        -pointerCur.y * 0.05 + (0.5 - scrollCur) * 0.08,
        0.18 + pointerCur.x * 0.08,
        -0.04 - Math.sin(scrollCur * Math.PI) * 0.04,
      );
    };

    const renderSingleFrame = (dt: number) => {
      elapsed += dt;
      scrollCur = THREE.MathUtils.damp(scrollCur, scrollTarget, 5.2, dt || 1);
      scrollVelTarget = THREE.MathUtils.damp(scrollVelTarget, 0, 5.5, dt || 1);
      scrollVelCur = THREE.MathUtils.damp(scrollVelCur, scrollVelTarget, 6.2, dt || 1);
      pointerCur.x = THREE.MathUtils.damp(pointerCur.x, pointerTarget.x, 4.0, dt || 1);
      pointerCur.y = THREE.MathUtils.damp(pointerCur.y, pointerTarget.y, 4.0, dt || 1);
      lightMix = THREE.MathUtils.damp(lightMix, lightTarget, 5.0, dt || 1);

      camera.position.x = pointerCur.x * (isMobile ? 0.04 : 0.14);
      camera.position.y = pointerCur.y * (isMobile ? 0.04 : 0.1);
      camera.lookAt(0, 0, 0);

      anchorGroups();

      for (let i = 0; i < meshPairs.length; i++) {
        const { mesh, palette } = meshPairs[i];
        const mat = mesh.material as THREE.ShaderMaterial;
        mat.uniforms.uTime.value = elapsed;
        mat.uniforms.uScroll.value = scrollCur;
        mat.uniforms.uScrollVel.value = scrollVelCur;
        mat.uniforms.uPointer.value.set(pointerCur.x, pointerCur.y);
        updatePaletteUniforms(mat, palette, scrollCur, lightMix, isMobile);
      }

      renderer.render(scene, camera);
    };

    function afterDraw(cb: () => void) {
      const gl2 = gl as WebGL2RenderingContext;
      if (typeof gl2.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl2.flush();
      const poll = () => {
        if (disposed || contextLost) {
          if (sync) gl2.deleteSync(sync);
          return;
        }
        const state = sync && gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
        if (state === gl2.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl2.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed || contextLost) return;
      if (document.hidden) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      renderSingleFrame(dt);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
      } else if (!disposed && !contextLost && !prefersReducedMotion) {
        lastTime = performance.now();
        tick();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    if (prefersReducedMotion) {
      renderSingleFrame(0);
    } else {
      tick();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.clearTimeout(fallbackTimer);
      themeObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [useFallback2D]);

  if (useFallback2D) {
    return <Canvas2DFallback />;
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      {/* Mobile center-column readability scrim so ribbons glow strictly along bezels */}
      <div className="sxh-mobile-readability-scrim absolute inset-0 md:hidden" />
    </div>
  );
}
