import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface StudioWorld3DProps {
  scrollProgressRef: MutableRefObject<number>;
  scrollVelocityRef: MutableRefObject<number>;
  onReadyStage?: (stage: 'env' | 'compiled' | 'frame' | 'fallback') => void;
}

// Reusable scratch objects at module scope (zero GC inside animation loop)
const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _currentPos = new THREE.Vector3(0.0, 0.25, 10.5);
const _currentTarget = new THREE.Vector3(0, 0.1, -6);
const _bgColor = new THREE.Color();
const _tempColor = new THREE.Color();
const _dummy = new THREE.Object3D();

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

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.065)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(29, 78, 216, 0.04)';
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
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(20, 32);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Silky-smooth 3D fly-through portal tunnel with orbital rings, wide-offset sculptural waypoints,
 * instanced depth prisms, and velocity-linked camera flight.
 * Zero heavy extruded X monument, zero blocky curved tubes, zero MeshPhysicalMaterial shaders,
 * zero raycasting overhead — engineered for smooth 60fps on both mobile and desktop.
 */
export function StudioWorld3D({
  scrollProgressRef,
  scrollVelocityRef,
  onReadyStage,
}: StudioWorld3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const readyCbRef = useRef(onReadyStage);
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

    let viewWidth = window.innerWidth;
    let viewHeight = Math.max(window.innerHeight, 1);
    let isNarrow = viewWidth < 768;
    renderer.setSize(viewWidth, viewHeight, false);

    const scene = new THREE.Scene();
    scene.background = CHAPTER_BG[0].clone();
    scene.fog = new THREE.Fog('#F4F5F8', 15, 58);

    const camera = new THREE.PerspectiveCamera(
      isNarrow ? 50 : 45,
      viewWidth / viewHeight,
      0.2,
      100,
    );
    camera.position.copy(_currentPos);

    // Lightweight studio environment reflections so chrome/cobalt/copper rings shimmer crisply
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();
    readyCbRef.current?.('env');

    // Clean warm/cool 3-point gallery lighting
    const hemi = new THREE.HemisphereLight('#E4F0FF', '#D8DAE2', 1.3);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF7EC', 2.3);
    keyLight.position.set(10, 14, 12);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#2563EB', 1.6);
    rimLight.position.set(-12, 8, -14);
    scene.add(rimLight);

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

    // Fast, crisp opaque PBR materials (zero heavy physical iridescence/transmission shaders!)
    const matChrome = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#E6EAF2',
        metalness: 0.94,
        roughness: 0.14,
        envMapIntensity: 1.35,
      }),
    );

    const matCobalt = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1D4ED8',
        metalness: 0.82,
        roughness: 0.18,
        envMapIntensity: 1.3,
      }),
    );

    const matSky = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#60A5FA',
        metalness: 0.72,
        roughness: 0.22,
        envMapIntensity: 1.2,
      }),
    );

    const matPearl = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FAF7F2',
        metalness: 0.22,
        roughness: 0.2,
        envMapIntensity: 1.18,
      }),
    );

    const matWarmCopper = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#EA580C',
        metalness: 0.88,
        roughness: 0.2,
        envMapIntensity: 1.22,
      }),
    );

    const matObsidian = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#0F172A',
        metalness: 0.86,
        roughness: 0.22,
        envMapIntensity: 1.15,
      }),
    );

    // ------------------------------------------------------------------
    // 1. SIGNATURE FLY-THROUGH PORTAL RING TUNNEL (wide & silky smooth!)
    // ------------------------------------------------------------------
    const portalGroup = new THREE.Group();
    scene.add(portalGroup);
    const portalRings: THREE.Mesh[] = [];
    const portalSpecs = [
      { z: 1.2, r: 5.4, tube: 0.095, mat: matChrome },
      { z: -4.8, r: 5.8, tube: 0.075, mat: matCobalt },
      { z: -11.5, r: 5.2, tube: 0.105, mat: matPearl },
      { z: -18.5, r: 6.0, tube: 0.08, mat: matSky },
      { z: -26.0, r: 5.5, tube: 0.11, mat: matChrome },
      { z: -33.5, r: 6.2, tube: 0.085, mat: matCobalt },
      { z: -41.5, r: 5.8, tube: 0.12, mat: matPearl },
      { z: -50.0, r: 6.6, tube: 0.16, mat: matChrome },
    ];

    const nodeGeo = trackGeo(new THREE.OctahedronGeometry(0.16, 0));
    for (let i = 0; i < portalSpecs.length; i++) {
      const sp = portalSpecs[i];
      const ring = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(sp.r, sp.tube, 14, 72)),
        sp.mat,
      );
      ring.position.set(0, 0.15, sp.z);
      ring.rotation.z = i * 0.45;

      // Subtle orbiting satellite nodes on alternating rings for extra visual sparkle
      if (i % 2 === 0) {
        for (let k = 0; k < 2; k++) {
          const ang = k * Math.PI;
          const node = new THREE.Mesh(nodeGeo, i % 4 === 0 ? matCobalt : matWarmCopper);
          node.position.set(Math.cos(ang) * sp.r, Math.sin(ang) * sp.r, 0);
          ring.add(node);
        }
      }

      portalGroup.add(ring);
      portalRings.push(ring);
    }

    // Hero arrival thin inner accent halo (lightweight, replaces heavy X monument!)
    const heroHalo = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.65, 0.032, 12, 68)),
      matWarmCopper,
    );
    heroHalo.position.set(0, 0.18, 0.4);
    heroHalo.rotation.set(Math.PI * 0.34, 0.28, 0);
    scene.add(heroHalo);

    const heroHaloSecond = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(4.15, 0.024, 10, 68)),
      matSky,
    );
    heroHaloSecond.position.set(0, 0.18, 0.4);
    heroHaloSecond.rotation.set(-Math.PI * 0.28, -0.35, 0.2);
    scene.add(heroHaloSecond);

    // ------------------------------------------------------------------
    // 2. WIDE-OFFSET SCULPTURAL WAYPOINTS (flank the corridor, clear of text!)
    // ------------------------------------------------------------------
    const waypoints: THREE.Group[] = [];

    // Waypoint 0: Quizzes — clean geometric crystal + halo
    const wp0 = new THREE.Group();
    wp0.position.set(-4.8, 0.2, -14.5);
    wp0.add(new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.95, 0)), matCobalt));
    const wp0Ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.55, 0.04, 10, 48)),
      matChrome,
    );
    wp0Ring.rotation.x = Math.PI * 0.4;
    wp0.add(wp0Ring);
    scene.add(wp0);
    waypoints.push(wp0);

    // Waypoint 1: Hackathons — sleek metallic TorusKnot
    const wp1 = new THREE.Group();
    wp1.position.set(4.8, 0.3, -22.5);
    wp1.add(
      new THREE.Mesh(
        trackGeo(new THREE.TorusKnotGeometry(0.88, 0.2, 64, 12, 2, 3)),
        matCobalt,
      ),
    );
    scene.add(wp1);
    waypoints.push(wp1);

    // Waypoint 2: Perks — smooth pearl sphere + copper orbit ring
    const wp2 = new THREE.Group();
    wp2.position.set(-4.7, 0.05, -30.5);
    wp2.add(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.82, 20, 20)), matPearl));
    const wp2Ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.38, 0.06, 12, 48)),
      matWarmCopper,
    );
    wp2Ring.rotation.set(Math.PI * 0.38, 0.3, 0);
    wp2.add(wp2Ring);
    scene.add(wp2);
    waypoints.push(wp2);

    // Waypoint 3: Builders — interlocking chrome & obsidian gyro
    const wp3 = new THREE.Group();
    wp3.position.set(4.7, 0.2, -38.5);
    wp3.add(new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.65, 0)), matObsidian));
    const wp3RingA = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.32, 0.04, 10, 48)),
      matChrome,
    );
    wp3RingA.rotation.x = Math.PI * 0.42;
    const wp3RingB = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.62, 0.028, 10, 48)),
      matSky,
    );
    wp3RingB.rotation.y = Math.PI * 0.35;
    wp3.add(wp3RingA, wp3RingB);
    scene.add(wp3);
    waypoints.push(wp3);

    const wpBaseY = waypoints.map((w) => w.position.y);

    // ------------------------------------------------------------------
    // 3. INSTANCED OPTICAL MICRO-PRISMS (single draw call speed cues!)
    // ------------------------------------------------------------------
    const PRISM_COUNT = 80;
    const prismGeo = trackGeo(new THREE.OctahedronGeometry(0.085, 0));
    const prismMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FFFFFF',
        metalness: 0.72,
        roughness: 0.16,
      }),
    );
    const prisms = new THREE.InstancedMesh(prismGeo, prismMat, PRISM_COUNT);
    prisms.frustumCulled = false;

    for (let i = 0; i < PRISM_COUNT; i++) {
      const ang = (i * 2.399963) % (Math.PI * 2);
      const rad = 4.5 + ((i * 73) % 100) / 100 * 7.5;
      const x = Math.cos(ang) * rad;
      const y = ((i * 37) % 100) / 100 * 9.5 - 4.0;
      const z = 8.0 - (i / PRISM_COUNT) * 60.0;
      const sc = 0.55 + ((i * 19) % 100) / 100 * 1.25;

      _dummy.position.set(x, y, z);
      _dummy.rotation.set(i * 0.4, i * 0.7, 0);
      _dummy.scale.setScalar(sc);
      _dummy.updateMatrix();
      prisms.setMatrixAt(i, _dummy.matrix);

      if (i % 6 === 0) _tempColor.set('#2563EB');
      else if (i % 9 === 0) _tempColor.set('#EA580C');
      else if (i % 4 === 0) _tempColor.set('#60A5FA');
      else _tempColor.set('#E2E8F0');
      prisms.setColorAt(i, _tempColor);
    }
    prisms.instanceMatrix.needsUpdate = true;
    if (prisms.instanceColor) prisms.instanceColor.needsUpdate = true;
    scene.add(prisms);

    // ------------------------------------------------------------------
    // 4. LIGHTWEIGHT PERSPECTIVE HORIZON FLOOR (speed reference)
    // ------------------------------------------------------------------
    const floorTex = createGalleryFloorTexture();
    floorTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    textures.push(floorTex);
    const floorMesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(110, 140)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: floorTex,
          roughness: 0.92,
          metalness: 0.03,
        }),
      ),
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, -5.8, -28);
    scene.add(floorMesh);

    // ------------------------------------------------------------------
    // CAMERA FLIGHT RAILS (Scroll-Choreographed Ring Tunnel Zoom!)
    // ------------------------------------------------------------------
    const camRail = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.25, 10.5),     // 0.00 Hero arrival framed by outer rings
      new THREE.Vector3(0.0, 0.15, 2.2),      // 0.16 Zooming straight through hero halo
      new THREE.Vector3(0.45, 0.25, -7.8),    // 0.30 Portal tunnel fly-through
      new THREE.Vector3(1.15, 0.2, -15.0),    // 0.44 Past Quizzes waypoint
      new THREE.Vector3(-1.15, 0.25, -23.0),  // 0.58 Past Hackathons waypoint
      new THREE.Vector3(1.1, 0.05, -31.0),    // 0.72 Past Perks waypoint
      new THREE.Vector3(-1.05, 0.2, -39.0),   // 0.85 Past Builders waypoint
      new THREE.Vector3(0.0, 1.15, -46.5),    // 1.00 Wide sunlit finale horizon
    ]);

    const lookRail = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.12, -8.0),
      new THREE.Vector3(0.0, 0.12, -14.0),
      new THREE.Vector3(0.0, 0.1, -22.0),
      new THREE.Vector3(-0.7, 0.08, -24.0),
      new THREE.Vector3(0.7, 0.12, -32.0),
      new THREE.Vector3(-0.65, 0.06, -40.0),
      new THREE.Vector3(0.65, 0.1, -48.0),
      new THREE.Vector3(0.0, 0.25, -58.0),
    ]);

    if (!isSoftwareGl) {
      try {
        renderer.compile(scene, camera);
      } catch {
        /* ignore */
      }
    }
    readyCbRef.current?.('compiled');

    // Subtle magnetic pointer parallax (desktop fine pointers only — zero raycasting!)
    let targetPtrX = 0;
    let targetPtrY = 0;
    let ptrX = 0;
    let ptrY = 0;
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    const onPointerMove = (e: PointerEvent) => {
      targetPtrX = (e.clientX / viewWidth) * 2 - 1;
      targetPtrY = (e.clientY / viewHeight) * 2 - 1;
    };
    if (isFinePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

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
    let firstFrameEmitted = false;
    let smoothProgress = THREE.MathUtils.clamp(scrollProgressRef.current || 0, 0, 1);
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
            frameId = window.setTimeout(cb, 85);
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
        THREE.MathUtils.damp(smoothProgress, rawProgress, 5.2, dt),
        0,
        1,
      );
      if (!Number.isFinite(smoothProgress)) smoothProgress = rawProgress;

      const rawVel = Number.isFinite(scrollVelocityRef.current)
        ? scrollVelocityRef.current
        : 0;
      smoothVel = THREE.MathUtils.damp(smoothVel, rawVel, 5.5, dt);

      if (isFinePointer) {
        ptrX = THREE.MathUtils.damp(ptrX, targetPtrX, 3.8, dt);
        ptrY = THREE.MathUtils.damp(ptrY, targetPtrY, 3.8, dt);
      }

      // Compute camera rail flight position & target
      camRail.getPointAt(smoothProgress, _camPos);
      lookRail.getPointAt(smoothProgress, _camTarget);

      if (isNarrow) {
        _camPos.z += 1.6 * (1 - smoothProgress * 0.5);
        _camPos.x *= 0.45;
      }

      const breatheX = reducedMotion ? 0 : Math.sin(t * 0.42) * 0.08;
      const breatheY = reducedMotion ? 0 : Math.cos(t * 0.34) * 0.06;
      _camPos.x += ptrX * 0.55 + breatheX;
      _camPos.y += -ptrY * 0.35 + breatheY;

      _currentPos.lerp(_camPos, 1 - Math.exp(-6.2 * dt));
      _currentTarget.lerp(_camTarget, 1 - Math.exp(-7.5 * dt));

      camera.position.copy(_currentPos);
      camera.lookAt(_currentTarget);

      // Subtle dynamic banking tilt proportional to lateral curve + scroll speed
      const velBoost = Math.min(Math.abs(smoothVel) * 0.34, 12);
      if (!reducedMotion) {
        camera.rotation.z += (_camPos.x * -0.018);
      }

      // Velocity-linked FOV warp for that exhilarating fly-through zoom feel!
      const targetFov = (isNarrow ? 50 : 45) + velBoost;
      if (Math.abs(camera.fov - targetFov) > 0.16) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 5.2, dt);
        camera.updateProjectionMatrix();
      }

      // Smooth sunlit background & fog morph across chapters
      const scaled = smoothProgress * (CHAPTER_BG.length - 1);
      const i0 = Math.max(0, Math.min(Math.floor(scaled), CHAPTER_BG.length - 2));
      const frac = THREE.MathUtils.clamp(scaled - i0, 0, 1);
      _bgColor.copy(CHAPTER_BG[i0]).lerp(CHAPTER_BG[i0 + 1], frac);
      (scene.background as THREE.Color).copy(_bgColor);
      if (scene.fog) scene.fog.color.copy(_bgColor);

      // Spin hero arrival accent halos
      if (!reducedMotion) {
        heroHalo.rotation.z = t * 0.22 + smoothProgress * 2.8;
        heroHaloSecond.rotation.z = -t * 0.18 - smoothProgress * 2.1;
      }

      // Spin portal rings dynamically with scroll velocity surge!
      for (let i = 0; i < portalRings.length; i++) {
        const ring = portalRings[i];
        if (!reducedMotion) {
          ring.rotation.z +=
            (i % 2 === 0 ? 1 : -1) * (0.1 + velBoost * 0.032) * dt;
          ring.rotation.x = Math.sin(t * 0.28 + i * 0.9) * 0.08;
        }
      }

      // Animate flanking sculptural waypoints
      for (let i = 0; i < waypoints.length; i++) {
        const wp = waypoints[i];
        if (!reducedMotion) {
          wp.rotation.y = t * (0.28 + i * 0.05) + smoothProgress * 2.4;
          wp.rotation.x = Math.sin(t * 0.4 + i * 1.2) * 0.18;
          wp.position.y = wpBaseY[i] + Math.sin(t * 0.8 + i * 1.5) * 0.2;
        }
      }

      if (!reducedMotion) {
        prisms.rotation.z = Math.sin(t * 0.07) * 0.06 + smoothProgress * 0.35;
      }

      renderer.render(scene, camera);

      if (!firstFrameEmitted) {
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
      if (isFinePointer) {
        window.removeEventListener('pointermove', onPointerMove);
      }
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
