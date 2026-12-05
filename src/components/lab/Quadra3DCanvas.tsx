import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Maximize2, Minimize2, RotateCcw} from 'lucide-react';
import {createRadialShadowDisc} from './engines/threeHelpers';

export interface QuadraDraggableHandle {
  /** Invisible generous sphere mesh used for touch/mouse raycasting */
  hitbox: THREE.Object3D;
  /** Optional glow ring shown/boosted while hovered or dragged */
  glowRing?: THREE.Mesh;
  /** Plane normal for dragging (default camera-facing or custom e.g. (0,0,1) / (0,1,0)) */
  planeNormal?: THREE.Vector3;
  /** Optional world-space drag anchor point on plane */
  planePoint?: THREE.Vector3;
  /** Spring stiffness for glide (default 18) */
  stiffness?: number;
  /** Velocity damping factor for inertia after release (default 6.5) */
  damping?: number;
  /** Called during active drag AND inertia decay; return clamped world point actually accepted */
  onDragWorld: (
    targetWorld: THREE.Vector3,
    ctx: {
      values: Record<string, number>;
      onUpdateValue?: (varId: string, nextVal: number) => void;
      isInertia: boolean;
    },
  ) => THREE.Vector3 | void;
}

export interface Quadra3DFrameState {
  dt: number;
  elapsed: number;
  values: Record<string, number>;
  isPlaying: boolean;
  releasedThisFrame: boolean;
  onUpdateValue?: (varId: string, nextVal: number) => void;
}

export interface Quadra3DSceneController {
  handles?: QuadraDraggableHandle[];
  onFrame: (state: Quadra3DFrameState) => void;
  onDispose?: () => void;
}

export interface Quadra3DSetupContext {
  scene: THREE.Scene;
  root: THREE.Group;
  camera: THREE.PerspectiveCamera;
  values: Record<string, number>;
  onUpdateValue?: (varId: string, nextVal: number) => void;
}

export interface Quadra3DCanvasProps {
  sceneKey: string;
  values: Record<string, number>;
  isPlaying: boolean;
  releaseSignal?: number;
  onUpdateValue?: (varId: string, nextVal: number) => void;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  stageHint?: string;
  showFloorGrid?: boolean;
  setupScene: (ctx: Quadra3DSetupContext) => Quadra3DSceneController;
}

const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();
const _dragPlane = new THREE.Plane();
const _planeNormal = new THREE.Vector3();
const _planePoint = new THREE.Vector3();
const _intersectPt = new THREE.Vector3();
const _worldPos = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _camDir = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function disposeObjectTree(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = (mesh as unknown as {material?: THREE.Material | THREE.Material[]}).material;
    if (mat) {
      const mats = Array.isArray(mat) ? mat : [mat];
      mats.forEach((m) => {
        const record = m as unknown as Record<string, unknown>;
        Object.values(record).forEach((val) => {
          if (val && typeof val === 'object' && 'isTexture' in val) {
            (val as THREE.Texture).dispose();
          }
        });
        m.dispose();
      });
    }
  });
}

export function Quadra3DCanvas({
  sceneKey,
  values,
  isPlaying,
  releaseSignal = 0,
  onUpdateValue,
  cameraPosition = [0, 2.2, 8.2],
  cameraTarget = [0, 0, 0],
  stageHint,
  showFloorGrid = true,
  setupScene,
}: Quadra3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hasHandles, setHasHandles] = useState(false);
  const [activeGrab, setActiveGrab] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const valuesRef = useRef(values);
  valuesRef.current = values;

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const onUpdateValueRef = useRef(onUpdateValue);
  onUpdateValueRef.current = onUpdateValue;

  const releaseSignalRef = useRef(releaseSignal);
  const pendingReleaseRef = useRef(false);
  if (releaseSignal !== releaseSignalRef.current) {
    releaseSignalRef.current = releaseSignal;
    pendingReleaseRef.current = true;
  }

  const resetCamFlagRef = useRef(false);
  const defaultCamPosRef = useRef<[number, number, number]>(cameraPosition);
  const defaultCamTargetRef = useRef<[number, number, number]>(cameraTarget);
  defaultCamPosRef.current = cameraPosition;
  defaultCamTargetRef.current = cameraTarget;

  const setupSceneRef = useRef(setupScene);
  setupSceneRef.current = setupScene;

  useEffect(() => {
    if (!isExpanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsExpanded(false);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isExpanded]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setWebglError(null);
    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(280, container.clientWidth || 560);
    const height = Math.max(260, container.clientHeight || 340);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError('3D WebGL context unavailable on this device.');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1.25 : 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.className = 'touch-none select-none outline-none';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = 0x161412;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.02);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    camera.position.set(...defaultCamPosRef.current);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...defaultCamTargetRef.current);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.058;
    controls.rotateSpeed = 0.82;
    controls.zoomSpeed = 0.88;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 17.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.update();

    const onControlsStart = () => {
      resetCamFlagRef.current = false;
    };
    controls.addEventListener('start', onControlsStart);

    // Calibrated 4-Point Studio Rig
    const hemiLight = new THREE.HemisphereLight(0xf6efe6, 0x2a241e, 0.82);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.1);
    keyLight.position.set(5.5, 8.8, 6.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 6.5;
    keyLight.shadow.camera.bottom = -6.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8bb8e8, 0.72);
    rimLight.position.set(-6, 4.5, -5.5);
    scene.add(rimLight);

    const bounceLight = new THREE.DirectionalLight(0xe6b17a, 0.36);
    bounceLight.position.set(2.5, -3.5, 4.5);
    scene.add(bounceLight);

    // Precision Studio Turntable Plinth & Perspective Coordinate Grid
    const studioGroup = new THREE.Group();
    if (showFloorGrid) {
      const floorGeo = new THREE.CircleGeometry(7.2, 72);
      const floorMat = new THREE.MeshStandardMaterial({
        color: 0x1e1b18,
        roughness: 0.86,
        metalness: 0.1,
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -1.8;
      floor.receiveShadow = true;
      studioGroup.add(floor);

      const bezelMat = new THREE.MeshStandardMaterial({
        color: 0x4b4238,
        roughness: 0.38,
        metalness: 0.72,
      });
      const bezelRing = new THREE.Mesh(
        new THREE.TorusGeometry(7.2, 0.032, 16, 96),
        bezelMat,
      );
      bezelRing.rotation.x = Math.PI / 2;
      bezelRing.position.y = -1.795;
      studioGroup.add(bezelRing);

      const gridObj = new THREE.GridHelper(13, 20, 0x564b3f, 0x2c2722);
      gridObj.position.y = -1.788;
      const gMats = Array.isArray(gridObj.material) ? gridObj.material : [gridObj.material];
      gMats.forEach((gm) => {
        gm.transparent = true;
        gm.opacity = 0.42;
        gm.polygonOffset = true;
        gm.polygonOffsetFactor = -1;
        gm.polygonOffsetUnits = -1;
      });
      studioGroup.add(gridObj);
    }
    const contactShadow = createRadialShadowDisc(5.6);
    studioGroup.add(contactShadow);
    scene.add(studioGroup);

    // Custom Apparatus Root with Smooth Entrance Scale Settle
    const root = new THREE.Group();
    root.scale.setScalar(0.92);
    scene.add(root);
    let entranceScale = 0.92;

    const controller = setupSceneRef.current({
      scene,
      root,
      camera,
      values: valuesRef.current,
      onUpdateValue: (id, val) => onUpdateValueRef.current?.(id, val),
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handles = controller.handles ?? [];
    setHasHandles(handles.length > 0);
    const hitboxes = handles.map((h) => h.hitbox);

    // Unified Pointer Interaction + Spring Glide + Inertia
    let activeHandle: QuadraDraggableHandle | null = null;
    let hoveredHandle: QuadraDraggableHandle | null = null;
    let activePointerId: number | null = null;
    let lastHoverCheck = 0;
    let contextLost = false;
    const rawTarget = new THREE.Vector3();
    const springPos = new THREE.Vector3();
    const inertiaVel = new THREE.Vector3();
    let inertiaHandle: QuadraDraggableHandle | null = null;

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickHandle = (clientX: number, clientY: number): QuadraDraggableHandle | null => {
      if (hitboxes.length === 0) return null;
      updateNdc(clientX, clientY);
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(hitboxes, true);
      if (hits.length === 0) return null;
      let cur: THREE.Object3D | null = hits[0].object;
      while (cur) {
        const matched = handles.find((h) => h.hitbox === cur);
        if (matched) return matched;
        cur = cur.parent;
      }
      return null;
    };

    const setDragPlaneForHandle = (h: QuadraDraggableHandle) => {
      if (h.planeNormal) {
        _planeNormal.copy(h.planeNormal).normalize();
      } else {
        camera.getWorldDirection(_camDir);
        _planeNormal.copy(_camDir).negate().normalize();
      }
      if (h.planePoint) {
        _planePoint.copy(h.planePoint);
      } else {
        h.hitbox.getWorldPosition(_planePoint);
      }
      _dragPlane.setFromNormalAndCoplanarPoint(_planeNormal, _planePoint);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const hit = pickHandle(e.clientX, e.clientY);
      if (!hit) {
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }

      activeHandle = hit;
      inertiaHandle = hit;
      activePointerId = e.pointerId;
      controls.enabled = false;
      setActiveGrab(true);
      renderer.domElement.style.cursor = 'grabbing';

      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture edge cases
      }
      try {
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate(10);
        }
      } catch {
        // Ignore haptics unsupported
      }

      hit.hitbox.getWorldPosition(_worldPos);
      springPos.copy(_worldPos);
      rawTarget.copy(_worldPos);
      inertiaVel.set(0, 0, 0);
      setDragPlaneForHandle(hit);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activeHandle && activePointerId === e.pointerId) {
        updateNdc(e.clientX, e.clientY);
        _raycaster.setFromCamera(_pointerNdc, camera);
        if (_raycaster.ray.intersectPlane(_dragPlane, _intersectPt)) {
          rawTarget.copy(_intersectPt);
        }
        return;
      }
      if (e.pointerType === 'mouse' && hitboxes.length > 0) {
        const now = performance.now();
        if (now - lastHoverCheck < 32) return;
        lastHoverCheck = now;
        const hover = pickHandle(e.clientX, e.clientY);
        hoveredHandle = hover;
        renderer.domElement.style.cursor = hover ? 'grab' : 'default';
      }
    };

    const finishDrag = (e: PointerEvent) => {
      if (!activeHandle || activePointerId !== e.pointerId) {
        if (!activeHandle && e.pointerType === 'mouse') {
          renderer.domElement.style.cursor = hoveredHandle ? 'grab' : 'default';
        }
        return;
      }
      try {
        if (renderer.domElement.hasPointerCapture(e.pointerId)) {
          renderer.domElement.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      activeHandle = null;
      activePointerId = null;
      controls.enabled = true;
      setActiveGrab(false);
      renderer.domElement.style.cursor = hoveredHandle ? 'grab' : 'default';
    };

    const onDoubleClick = () => {
      resetCamFlagRef.current = true;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      setWebglError('3D WebGL context paused. Restoring…');
    };

    const onContextRestored = () => {
      contextLost = false;
      setWebglError(null);
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerup', finishDrag);
    domEl.addEventListener('pointercancel', finishDrag);
    domEl.addEventListener('dblclick', onDoubleClick);
    domEl.addEventListener('webglcontextlost', onContextLost);
    domEl.addEventListener('webglcontextrestored', onContextRestored);

    // ResizeObserver for seamless portrait/landscape & expand responsiveness
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(240, Math.floor(entry.contentRect.width));
        const h = Math.max(220, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    ro.observe(container);

    // Animation Loop
    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (contextLost) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const playing = isPlayingRef.current;
      if (playing) {
        elapsed += dt;
      }

      if (entranceScale < 0.999) {
        entranceScale = THREE.MathUtils.damp(entranceScale, 1, 14, dt);
        root.scale.setScalar(entranceScale > 0.998 ? 1 : entranceScale);
      }

      const releasedThisFrame = pendingReleaseRef.current;
      if (pendingReleaseRef.current) {
        pendingReleaseRef.current = false;
      }

      // Smooth spring-damped handle dragging & inertia
      if (activeHandle) {
        const stiff = activeHandle.stiffness ?? 20;
        const alpha = 1 - Math.exp(-stiff * dt);
        _worldPos.copy(springPos);
        springPos.lerp(rawTarget, alpha);
        inertiaVel.subVectors(springPos, _worldPos).divideScalar(Math.max(0.004, dt));
        if (inertiaVel.length() > 14) {
          inertiaVel.setLength(14);
        }
        const accepted = activeHandle.onDragWorld(springPos, {
          values: valuesRef.current,
          onUpdateValue: (id, v) => onUpdateValueRef.current?.(id, v),
          isInertia: false,
        });
        if (accepted) {
          springPos.copy(accepted);
        }
      } else if (inertiaHandle && inertiaVel.lengthSq() > 0.0025) {
        const damp = inertiaHandle.damping ?? 6.8;
        const decay = Math.exp(-damp * dt);
        inertiaVel.multiplyScalar(decay);
        springPos.addScaledVector(inertiaVel, dt);
        const accepted = inertiaHandle.onDragWorld(springPos, {
          values: valuesRef.current,
          onUpdateValue: (id, v) => onUpdateValueRef.current?.(id, v),
          isInertia: true,
        });
        if (accepted) {
          springPos.copy(accepted);
        }
        if (inertiaVel.lengthSq() <= 0.0025) {
          inertiaVel.set(0, 0, 0);
          inertiaHandle = null;
        }
      }

      // Animate handle glow rings cleanly
      for (let i = 0; i < handles.length; i++) {
        const h = handles[i];
        if (!h.glowRing) continue;
        const mat = h.glowRing.material as THREE.MeshBasicMaterial;
        const isHot = h === activeHandle || h === hoveredHandle;
        const targetOpacity = h === activeHandle ? 0.95 : isHot ? 0.68 : 0.28;
        const targetScale = h === activeHandle ? 1.24 : isHot ? 1.12 : 1.0;
        mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOpacity, 14, dt);
        const s = THREE.MathUtils.damp(h.glowRing.scale.x, targetScale, 14, dt);
        h.glowRing.scale.set(s, s, s);
      }

      // Camera Reset Interpolation
      if (resetCamFlagRef.current) {
        _camGoalPos.set(...defaultCamPosRef.current);
        _camGoalTarget.set(...defaultCamTargetRef.current);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoalPos.x, 8, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoalPos.y, 8, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoalPos.z, 8, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, 8, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, 8, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, 8, dt);
        if (
          camera.position.distanceTo(_camGoalPos) < 0.02 &&
          controls.target.distanceTo(_camGoalTarget) < 0.02
        ) {
          camera.position.copy(_camGoalPos);
          controls.target.copy(_camGoalTarget);
          resetCamFlagRef.current = false;
        }
      }

      controller.onFrame({
        dt,
        elapsed,
        values: valuesRef.current,
        isPlaying: playing,
        releasedThisFrame,
        onUpdateValue: (id, v) => onUpdateValueRef.current?.(id, v),
      });

      controls.update();
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', onControlsStart);
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerup', finishDrag);
      domEl.removeEventListener('pointercancel', finishDrag);
      domEl.removeEventListener('dblclick', onDoubleClick);
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('webglcontextrestored', onContextRestored);
      controller.onDispose?.();
      disposeObjectTree(scene);
      envTarget.dispose();
      controls.dispose();
      renderer.dispose();
    };
  }, [sceneKey, showFloorGrid]);

  if (webglError) {
    return (
      <div className="h-[310px] sm:h-[380px] lg:h-[420px] w-full flex items-center justify-center q12-control-radius bg-q12-banner-bg text-q12-banner-ink text-xs font-mono p-4 text-center">
        {webglError}
      </div>
    );
  }

  return (
    <div
      className={
        isExpanded
          ? 'fixed inset-3 sm:inset-5 z-50 q12-card-radius overflow-hidden bg-q12-banner-bg border border-q12-banner-border shadow-2xl'
          : 'relative h-[310px] sm:h-[380px] lg:h-[420px] w-full q12-control-radius overflow-hidden bg-q12-banner-bg border border-q12-banner-border'
      }
    >
      <div ref={mountRef} className="w-full h-full touch-none" />

      {/* Minimal Corner Controls (Zero backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2">
        <div className="px-2.5 py-1 q12-control-radius bg-q12-banner-bg/90 border border-q12-banner-border text-[10px] sm:text-[11px] font-mono text-q12-banner-ink/90 max-w-[66%] leading-snug">
          {activeGrab
            ? 'Adjusting 3D Handle…'
            : stageHint
              ? stageHint
              : hasHandles
                ? 'Drag glowing handle · Orbit · Double-tap reset'
                : 'Drag to orbit · Scroll / pinch zoom · Double-tap reset'}
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              resetCamFlagRef.current = true;
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 q12-control-radius bg-q12-banner-bg/90 hover:bg-q12-banner-border border border-q12-banner-border text-[10px] sm:text-[11px] font-mono text-q12-banner-ink transition-colors shrink-0 cursor-pointer"
            aria-label="Reset 3D Camera"
          >
            <RotateCcw className="w-3 h-3 text-q12-banner-accent" aria-hidden="true" />
            <span className="hidden sm:inline">Reset Camera</span>
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded((e) => !e)}
            className="inline-flex items-center gap-1 px-2 py-1 q12-control-radius bg-q12-banner-bg/90 hover:bg-q12-banner-border border border-q12-banner-border text-[10px] sm:text-[11px] font-mono text-q12-banner-ink transition-colors shrink-0 cursor-pointer"
            aria-label={isExpanded ? 'Exit full 3D view' : 'Expand 3D view'}
            title={isExpanded ? 'Exit full 3D view (Esc)' : 'Expand 3D view'}
          >
            {isExpanded ? (
              <Minimize2 className="w-3.5 h-3.5 text-q12-banner-accent" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 text-q12-banner-accent" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
