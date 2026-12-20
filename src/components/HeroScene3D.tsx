import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BrandMark } from './BrandMark';

interface HeroScene3DProps {
  theme: 'dark' | 'light';
}

/* Pre-allocated module-scope helpers (zero GC inside the animation loop) */
const _dummy = new THREE.Object3D();
const _targetBg = new THREE.Color();
const _targetPrimary = new THREE.Color();
const _targetAccent = new THREE.Color();
const _targetRing = new THREE.Color();
const _targetKey = new THREE.Color();
const _targetRim = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();
const _targetHighlight = new THREE.Color();

const THEME_PALETTES = {
  dark: {
    bg: 0x070b10,
    primary: 0xdbe6ef,
    accent: 0x19e6c1,
    highlight: 0xf2a93b,
    ring: 0x3b4f64,
    key: 0xfff3de,
    rim: 0x38bdf8,
    hemiSky: 0x1f3548,
    hemiGround: 0x0a1017,
    shadowOpacity: 0.42,
  },
  light: {
    bg: 0xf5f8fa,
    primary: 0x182633,
    accent: 0x0a8476,
    highlight: 0xb4690e,
    ring: 0x8ea3b5,
    key: 0xfff8eb,
    rim: 0x0284c7,
    hemiSky: 0xe6f0f7,
    hemiGround: 0xc2d0dc,
    shadowOpacity: 0.2,
  },
};

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.48,
    );
    grad.addColorStop(0, 'rgba(6, 16, 24, 0.72)');
    grad.addColorStop(0.55, 'rgba(6, 16, 24, 0.22)');
    grad.addColorStop(1, 'rgba(6, 16, 24, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function HeroScene3D({ theme }: HeroScene3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<'dark' | 'light'>(theme);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Single upfront WebGL context acquisition — no throwaway probe canvas or loseContext() */
    const canvas = document.createElement('canvas');
    let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
    try {
      gl = (canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' }) ||
        canvas.getContext('webgl', { antialias: true, powerPreference: 'high-performance' })) as
        | WebGL2RenderingContext
        | WebGLRenderingContext
        | null;
    } catch {
      setFallbackMode(true);
      return;
    }

    if (!gl) {
      setFallbackMode(true);
      return;
    }

    let isSoftwareGl = false;
    try {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      isSoftwareGl = false;
    }

    const initialPalette = THEME_PALETTES[themeRef.current];

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 280);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D Student X Hub geometric emblem');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialPalette.bg);
    scene.fog = new THREE.FogExp2(initialPalette.bg, 0.045);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(0, 0.65, 8.6);
    camera.lookAt(0, 0.05, 0);

    /* Procedural Studio Environment Map for crisp metallic/glass reflections */
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    /* Balanced Three-Point Studio Lighting Rig */
    const hemiLight = new THREE.HemisphereLight(
      initialPalette.hemiSky,
      initialPalette.hemiGround,
      1.05,
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initialPalette.key, 2.2);
    keyLight.position.set(5.5, 6.2, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initialPalette.rim, 1.5);
    rimLight.position.set(-5.2, 2.4, -4.5);
    scene.add(rimLight);

    const accentFill = new THREE.PointLight(initialPalette.accent, 2.6, 14, 1.6);
    accentFill.position.set(2.4, -1.6, 3.8);
    scene.add(accentFill);

    /* Material Library (varied roughness & metalness across adjacent parts) */
    const primaryMetalMat = new THREE.MeshStandardMaterial({
      color: initialPalette.primary,
      metalness: 0.88,
      roughness: 0.22,
    });

    const matteGraphiteMat = new THREE.MeshStandardMaterial({
      color: themeRef.current === 'dark' ? 0x151e29 : 0x334454,
      metalness: 0.28,
      roughness: 0.64,
    });

    const accentCoreMat = new THREE.MeshPhysicalMaterial({
      color: initialPalette.accent,
      emissive: initialPalette.accent,
      emissiveIntensity: themeRef.current === 'dark' ? 0.32 : 0.14,
      metalness: 0.15,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      transmission: isSoftwareGl ? 0 : 0.32,
      ior: 1.58,
      thickness: 0.8,
    });

    const highlightBeaconMat = new THREE.MeshStandardMaterial({
      color: initialPalette.highlight,
      metalness: 0.72,
      roughness: 0.26,
      emissive: initialPalette.highlight,
      emissiveIntensity: themeRef.current === 'dark' ? 0.24 : 0.08,
    });

    const orbitalRingMat = new THREE.MeshStandardMaterial({
      color: initialPalette.ring,
      metalness: 0.82,
      roughness: 0.36,
    });

    /* Track disposables for clean React unmount */
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [
      primaryMetalMat,
      matteGraphiteMat,
      accentCoreMat,
      highlightBeaconMat,
      orbitalRingMat,
    ];

    /* Composite Hero Sculpture: Multi-part Geometric Student X Hub Emblem */
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.48,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 4,
    };

    // Part 1: Primary beveled diagonal bar (\)
    const barShapeA = new THREE.Shape();
    barShapeA.moveTo(-1.32, 1.38);
    barShapeA.lineTo(-0.76, 1.38);
    barShapeA.lineTo(1.32, -1.38);
    barShapeA.lineTo(0.76, -1.38);
    barShapeA.closePath();

    const barGeoA = new THREE.ExtrudeGeometry(barShapeA, extrudeSettings);
    barGeoA.center();
    geometries.push(barGeoA);
    const bladeA = new THREE.Mesh(barGeoA, primaryMetalMat);
    bladeA.position.z = -0.1;
    bladeA.castShadow = !isSoftwareGl;
    bladeA.receiveShadow = !isSoftwareGl;
    sculpture.add(bladeA);

    // Part 2: Interlocking upward growth blade (/)
    const barShapeB = new THREE.Shape();
    barShapeB.moveTo(-1.32, -1.38);
    barShapeB.lineTo(-0.76, -1.38);
    barShapeB.lineTo(1.32, 1.38);
    barShapeB.lineTo(0.76, 1.38);
    barShapeB.closePath();

    const barGeoB = new THREE.ExtrudeGeometry(barShapeB, {
      ...extrudeSettings,
      depth: 0.34,
    });
    barGeoB.center();
    geometries.push(barGeoB);
    const bladeB = new THREE.Mesh(barGeoB, matteGraphiteMat);
    bladeB.position.z = 0.22;
    bladeB.castShadow = !isSoftwareGl;
    bladeB.receiveShadow = !isSoftwareGl;
    sculpture.add(bladeB);

    // Part 3: Center optical prism core locking the X together
    const coreGeo = new THREE.OctahedronGeometry(0.46, 0);
    geometries.push(coreGeo);
    const corePrism = new THREE.Mesh(coreGeo, accentCoreMat);
    corePrism.scale.set(1.05, 1.05, 0.72);
    corePrism.position.z = 0.16;
    sculpture.add(corePrism);

    // Part 4: Upward growth vector chevron arrow mounted cleanly on upper-right blade
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(0, 0.56);
    arrowShape.lineTo(0.44, 0.04);
    arrowShape.lineTo(0.18, 0.04);
    arrowShape.lineTo(0.18, -0.34);
    arrowShape.lineTo(-0.18, -0.34);
    arrowShape.lineTo(-0.18, 0.04);
    arrowShape.lineTo(-0.44, 0.04);
    arrowShape.closePath();
    const arrowGeo = new THREE.ExtrudeGeometry(arrowShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    arrowGeo.center();
    geometries.push(arrowGeo);
    const growthArrow = new THREE.Mesh(arrowGeo, accentCoreMat);
    growthArrow.position.set(1.36, 1.46, 0.34);
    growthArrow.rotation.z = -Math.PI * 0.22;
    sculpture.add(growthArrow);

    // Part 5: Faceted graduation cap apex diamond crowning the emblem
    const capGroup = new THREE.Group();
    const mortarGeo = new THREE.BoxGeometry(1.18, 0.08, 1.18);
    geometries.push(mortarGeo);
    const mortarBoard = new THREE.Mesh(mortarGeo, primaryMetalMat);
    mortarBoard.rotation.y = Math.PI / 4;
    capGroup.add(mortarBoard);

    const skullGeo = new THREE.CylinderGeometry(0.32, 0.38, 0.24, 6);
    geometries.push(skullGeo);
    const skullMesh = new THREE.Mesh(skullGeo, matteGraphiteMat);
    skullMesh.position.y = -0.14;
    capGroup.add(skullMesh);

    const tasselPinGeo = new THREE.SphereGeometry(0.085, 16, 16);
    geometries.push(tasselPinGeo);
    const tasselPin = new THREE.Mesh(tasselPinGeo, highlightBeaconMat);
    tasselPin.position.set(0.46, -0.02, 0.26);
    capGroup.add(tasselPin);

    capGroup.position.set(0, 1.88, 0.06);
    capGroup.rotation.z = 0.08;
    capGroup.rotation.x = 0.16;
    sculpture.add(capGroup);

    // Part 6: Dual calibrated orbital gyroscope rings
    const outerRingGeo = new THREE.TorusGeometry(2.58, 0.028, 12, 96);
    geometries.push(outerRingGeo);
    const outerRing = new THREE.Mesh(outerRingGeo, orbitalRingMat);
    outerRing.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
    sculpture.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(2.12, 0.02, 12, 84);
    geometries.push(innerRingGeo);
    const innerRing = new THREE.Mesh(innerRingGeo, primaryMetalMat);
    innerRing.rotation.set(-Math.PI * 0.28, Math.PI * 0.34, 0.22);
    sculpture.add(innerRing);

    // Part 7: Instanced orbit nodes (32 tiny calibrated markers representing student roles/channels)
    const nodeCount = 32;
    const nodeGeo = new THREE.OctahedronGeometry(0.055, 0);
    geometries.push(nodeGeo);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: initialPalette.accent,
      metalness: 0.6,
      roughness: 0.25,
    });
    materials.push(nodeMat);
    const nodesMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const nodeColors = [
      new THREE.Color(initialPalette.accent),
      new THREE.Color(initialPalette.rim),
      new THREE.Color(initialPalette.highlight),
    ];

    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 2;
      const radius = 2.58;
      _dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      const scale = i % 4 === 0 ? 1.38 : 0.72;
      _dummy.scale.setScalar(scale);
      _dummy.rotation.set(angle, angle * 0.5, 0);
      _dummy.updateMatrix();
      nodesMesh.setMatrixAt(i, _dummy.matrix);
      nodesMesh.setColorAt(i, nodeColors[i % 3]);
    }
    nodesMesh.instanceMatrix.needsUpdate = true;
    if (nodesMesh.instanceColor) nodesMesh.instanceColor.needsUpdate = true;
    nodesMesh.computeBoundingSphere();
    outerRing.add(nodesMesh);

    // Grounded soft radial contact shadow plane beneath the floating emblem
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(5.6, 5.6);
    geometries.push(shadowGeo);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: initialPalette.shadowOpacity,
      depthWrite: false,
    });
    materials.push(shadowMat);
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.65;
    scene.add(shadowPlane);

    /* Subtle precision corner reticle brackets behind sculpture for builder aesthetic */
    const bracketMat = new THREE.MeshBasicMaterial({
      color: initialPalette.ring,
      transparent: true,
      opacity: 0.4,
    });
    materials.push(bracketMat);
    const bracketGeo = new THREE.BoxGeometry(0.45, 0.024, 0.024);
    geometries.push(bracketGeo);
    const bracketPositions: [number, number, number][] = [
      [-2.85, 2.35, -1.5],
      [2.85, 2.35, -1.5],
      [-2.85, -2.15, -1.5],
      [2.85, -2.15, -1.5],
    ];
    bracketPositions.forEach(([bx, by, bz]) => {
      const hBar = new THREE.Mesh(bracketGeo, bracketMat);
      hBar.position.set(bx, by, bz);
      scene.add(hBar);
      const vBar = new THREE.Mesh(bracketGeo, bracketMat);
      vBar.rotation.z = Math.PI / 2;
      vBar.position.set(bx + (bx < 0 ? -0.21 : 0.21), by + (by < 0 ? 0.21 : -0.21), bz);
      scene.add(vBar);
    });

    /* Pointer tracking + click spin impulse */
    let pointerX = 0;
    let pointerY = 0;
    let spinImpulse = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerX = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      pointerY = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    };

    const handlePointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };

    const handleClick = () => {
      if (!prefersReducedMotion) {
        spinImpulse = Math.min(spinImpulse + 2.4, 5.2);
      }
    };

    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);
    container.addEventListener('click', handleClick);

    /* ResizeObserver for responsive container sizing */
    const handleResize = () => {
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    /* WebGL context loss / restore handling */
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
    };
    const handleContextRestored = () => {
      if (!disposed) tick();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    /* Animation loop with software WebGL pacing & exponential damping */
    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let idleAngle = 0;
    let rotX = 0.08;
    let rotY = -0.22;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      /* Live theme color interpolation without tearing down WebGL context */
      const pal = THEME_PALETTES[themeRef.current];
      const lerpAlpha = 1 - Math.exp(-5.5 * dt);

      _targetBg.setHex(pal.bg);
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(_targetBg, lerpAlpha);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_targetBg, lerpAlpha);
      }

      _targetPrimary.setHex(pal.primary);
      primaryMetalMat.color.lerp(_targetPrimary, lerpAlpha);

      _targetAccent.setHex(pal.accent);
      accentCoreMat.color.lerp(_targetAccent, lerpAlpha);
      accentCoreMat.emissive.lerp(_targetAccent, lerpAlpha);
      accentCoreMat.emissiveIntensity = THREE.MathUtils.damp(
        accentCoreMat.emissiveIntensity,
        themeRef.current === 'dark' ? 0.34 : 0.14,
        5,
        dt,
      );
      nodeMat.color.lerp(_targetAccent, lerpAlpha);
      accentFill.color.lerp(_targetAccent, lerpAlpha);

      _targetHighlight.setHex(pal.highlight);
      highlightBeaconMat.color.lerp(_targetHighlight, lerpAlpha);
      highlightBeaconMat.emissive.lerp(_targetHighlight, lerpAlpha);

      _targetRing.setHex(pal.ring);
      orbitalRingMat.color.lerp(_targetRing, lerpAlpha);
      bracketMat.color.lerp(_targetRing, lerpAlpha);

      _targetKey.setHex(pal.key);
      keyLight.color.lerp(_targetKey, lerpAlpha);

      _targetRim.setHex(pal.rim);
      rimLight.color.lerp(_targetRim, lerpAlpha);

      _targetHemiSky.setHex(pal.hemiSky);
      _targetHemiGround.setHex(pal.hemiGround);
      hemiLight.color.lerp(_targetHemiSky, lerpAlpha);
      hemiLight.groundColor.lerp(_targetHemiGround, lerpAlpha);

      shadowMat.opacity = THREE.MathUtils.damp(shadowMat.opacity, pal.shadowOpacity, 5, dt);

      matteGraphiteMat.color.lerp(
        _targetBg.setHex(themeRef.current === 'dark' ? 0x16202b : 0x334454),
        lerpAlpha,
      );

      /* Motion choreography */
      if (!prefersReducedMotion) {
        spinImpulse = THREE.MathUtils.damp(spinImpulse, 0, 2.2, dt);
        idleAngle += dt * (0.28 + spinImpulse);

        rotY = THREE.MathUtils.damp(rotY, pointerX * 0.48 + Math.sin(idleAngle * 0.72) * 0.24, 4.2, dt);
        rotX = THREE.MathUtils.damp(rotX, pointerY * 0.3 + Math.cos(elapsed * 0.55) * 0.08, 4.2, dt);

        sculpture.rotation.y = rotY + spinImpulse * 0.35;
        sculpture.rotation.x = rotX;
        sculpture.position.y = Math.sin(elapsed * 1.15) * 0.14;

        corePrism.rotation.y = elapsed * 0.85;
        corePrism.rotation.x = elapsed * 0.45;
        outerRing.rotation.z = elapsed * 0.16;
        innerRing.rotation.z = -elapsed * 0.22;
        capGroup.position.y = 1.88 + Math.sin(elapsed * 1.8) * 0.05;
        growthArrow.position.y = 1.46 + Math.sin(elapsed * 1.6 + 0.6) * 0.05;
      } else {
        sculpture.rotation.set(0.1, -0.24, 0);
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      container.removeEventListener('click', handleClick);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      shadowTex.dispose();
      envTarget.texture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallbackMode) {
    return (
      <div className="flex h-full min-h-[340px] w-full flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10">
        <BrandMark className="h-32 w-32" />
        <p className="mt-5 font-mono text-xs text-[var(--fg-muted)]">
          Student X Hub · Grow Together
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-[320px] w-full sm:h-[370px] lg:h-[420px]">
      <div
        ref={mountRef}
        className="h-full w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)] shadow-[var(--shadow-card)]"
      />
      <p className="mt-2 inline-flex w-full items-center justify-end gap-1.5 font-mono text-[11px] text-[var(--fg-soft)]">
        <span className="rounded-md bg-[var(--surface)] px-2 py-0.5 border border-[var(--border)]">
          🖱️ Move cursor to tilt · Click to spin
        </span>
      </p>
    </div>
  );
}
