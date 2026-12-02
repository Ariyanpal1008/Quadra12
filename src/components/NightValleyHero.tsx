import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {ValleyAmbientAudio} from '../utils/valleyAudio';

interface NightValleyHeroProps {
  onExploreWorkspace: () => void;
  onOpenTracker: () => void;
}

const _camPos = new THREE.Vector3();
const _lookAheadPos = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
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

/**
 * Generates a 2x2 botanical blossom sprite atlas with 4 distinct nocturnal flower shapes.
 */
function createFlowerAtlasTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const half = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const drawBlossom = (
    cx: number,
    cy: number,
    petals: number,
    petalLen: number,
    petalWidth: number,
    outerAlpha: number,
    innerTint: string,
  ) => {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer bioluminescent halo
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, petalLen * 1.18);
    halo.addColorStop(0, `rgba(255, 250, 240, ${outerAlpha * 0.45})`);
    halo.addColorStop(0.5, `rgba(245, 239, 226, ${outerAlpha * 0.14})`);
    halo.addColorStop(1, 'rgba(245, 239, 226, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, petalLen * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // Petals
    for (let i = 0; i < petals; i++) {
      ctx.save();
      ctx.rotate((i / petals) * Math.PI * 2);
      const grad = ctx.createLinearGradient(0, 0, 0, -petalLen);
      grad.addColorStop(0, innerTint);
      grad.addColorStop(0.55, 'rgba(248, 243, 232, 0.92)');
      grad.addColorStop(1, 'rgba(245, 239, 226, 0.08)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(
        petalWidth,
        -petalLen * 0.28,
        petalWidth * 0.88,
        -petalLen * 0.85,
        0,
        -petalLen,
      );
      ctx.bezierCurveTo(
        -petalWidth * 0.88,
        -petalLen * 0.85,
        -petalWidth,
        -petalLen * 0.28,
        0,
        0,
      );
      ctx.fill();
      ctx.restore();
    }

    // Glowing stamen core
    const core = ctx.createRadialGradient(0, 0, 1, 0, 0, petalLen * 0.26);
    core.addColorStop(0, 'rgba(255, 252, 244, 1)');
    core.addColorStop(0.6, 'rgba(246, 212, 152, 0.85)');
    core.addColorStop(1, 'rgba(246, 212, 152, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, petalLen * 0.26, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  // Tile (0,0): 5-petal wild anemone
  drawBlossom(half * 0.5, half * 0.5, 5, 96, 46, 0.9, 'rgba(255, 235, 200, 0.95)');
  // Tile (1,0): 6-petal cosmos
  drawBlossom(half * 1.5, half * 0.5, 6, 98, 34, 0.85, 'rgba(255, 210, 185, 0.95)');
  // Tile (0,1): 8-petal nocturnal lotus
  drawBlossom(half * 0.5, half * 1.5, 8, 94, 26, 0.88, 'rgba(240, 234, 255, 0.95)');
  // Tile (1,1): 4-petal poppy
  drawBlossom(half * 1.5, half * 1.5, 4, 96, 56, 0.86, 'rgba(252, 224, 180, 0.95)');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createLeafTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  ctx.save();
  ctx.translate(size / 2, size * 0.88);
  const grad = ctx.createLinearGradient(0, 0, 0, -size * 0.78);
  grad.addColorStop(0, 'rgba(65, 110, 82, 0.3)');
  grad.addColorStop(0.5, 'rgba(130, 178, 146, 0.85)');
  grad.addColorStop(1, 'rgba(210, 236, 216, 0.15)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(68, -50, 60, -140, 0, -size * 0.78);
  ctx.bezierCurveTo(-60, -140, -68, -50, 0, 0);
  ctx.fill();

  // Center vein
  ctx.strokeStyle = 'rgba(232, 245, 235, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(0, -size * 0.7);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createSoftDustTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, 'rgba(255, 250, 240, 1)');
  grad.addColorStop(0.35, 'rgba(245, 239, 226, 0.55)');
  grad.addColorStop(1, 'rgba(245, 239, 226, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLightRayTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const horiz = ctx.createRadialGradient(w / 2, h * 0.35, 6, w / 2, h * 0.5, w * 0.48);
  horiz.addColorStop(0, 'rgba(245, 239, 226, 0.32)');
  horiz.addColorStop(0.45, 'rgba(212, 180, 140, 0.12)');
  horiz.addColorStop(1, 'rgba(212, 180, 140, 0)');
  ctx.fillStyle = horiz;
  ctx.fillRect(0, 0, w, h);

  // Vertical fade mask
  ctx.globalCompositeOperation = 'destination-in';
  const vert = ctx.createLinearGradient(0, 0, 0, h);
  vert.addColorStop(0, 'rgba(255,255,255,0)');
  vert.addColorStop(0.25, 'rgba(255,255,255,1)');
  vert.addColorStop(0.8, 'rgba(255,255,255,0.65)');
  vert.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = vert;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Post-processing shader pass: Split-RGB chromatic aberration, organic noise grain,
 * and dynamic vignette that tightens smoothly with camera velocity.
 */
const ValleyPostShader = {
  uniforms: {
    tDiffuse: {value: null},
    uTime: {value: 0},
    uSpeed: {value: 0},
    uResolution: {value: new THREE.Vector2(1440, 900)},
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uSpeed;
    uniform vec2 uResolution;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float dist = length(centered);

      // Split-RGB aberration proportional to edge distance & velocity
      float rgbShift = (0.0014 + clamp(uSpeed * 0.0032, 0.0, 0.0055)) * dist;
      vec2 dir = dist > 0.0001 ? centered / dist : vec2(0.0);

      float r = texture2D(tDiffuse, vUv + dir * rgbShift).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - dir * rgbShift).b;
      vec3 col = vec3(r, g, b);

      // Subtle organic film grain noise
      float grain = (hash12(vUv * uResolution + fract(uTime * 17.3)) - 0.5) * 0.035;
      col += grain;

      // Dynamic vignette tightening as speed rises
      float vigOuter = mix(0.98, 0.72, clamp(uSpeed * 0.65, 0.0, 1.0));
      float vigInner = mix(0.32, 0.16, clamp(uSpeed * 0.65, 0.0, 1.0));
      float vig = smoothstep(vigOuter, vigInner, dist);
      col *= mix(0.24, 1.0, vig);

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};

function createValleyCameraCurve(): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  const segments = 24;
  const rx = 56;
  const rz = 46;
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const wobble = Math.sin(theta * 3) * 9.5 + Math.cos(theta * 2) * 5.0;
    const x = Math.cos(theta) * (rx + wobble);
    const z = Math.sin(theta) * (rz - wobble * 0.6);
    const y = 3.6 + Math.sin(theta * 4 + 0.5) * 1.15;
    pts.push(new THREE.Vector3(x, y, z));
  }
  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
}

export function NightValleyHero({
  onExploreWorkspace,
  onOpenTracker,
}: NightValleyHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<ValleyAmbientAudio | null>(null);
  const hoverControllerRef = useRef<{
    startHoverTransition: () => void;
    stopHoverTransition: () => void;
  } | null>(null);

  const [isLoaded, setIsLoaded] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [isSoundPlaying, setIsSoundPlaying] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return;

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    const ambientAudio = new ValleyAmbientAudio();
    audioRef.current = ambientAudio;

    let width = Math.max(container.clientWidth, window.innerWidth);
    let height = Math.max(container.clientHeight, 480);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      setIsLoaded(true);
      setIntroDone(true);
      return () => {
        ambientAudio.dispose();
      };
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    const onContextRestored = () => {
      // Renderer restores automatically; force uniform resolution sync
      syncSize();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020304);
    scene.fog = new THREE.FogExp2(0x020304, 0.0175);

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.25, 160);
    const curve = createValleyCameraCurve();

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const flowerAtlas = createFlowerAtlasTexture(maxAnisotropy);
    const leafTex = createLeafTexture(maxAnisotropy);
    const dustTex = createSoftDustTexture();
    const lightRayTex = createLightRayTexture();

    // Sample curve points to distribute flowers and leaves naturally along the valley corridor
    const curveSamples = curve.getSpacedPoints(320);
    const sampleValleyTerrain = (
      sampleIdx: number,
      lateralOffset: number,
      seed: number,
    ): THREE.Vector3 => {
      const p = curveSamples[sampleIdx % curveSamples.length];
      const pNext = curveSamples[(sampleIdx + 1) % curveSamples.length];
      const tx = pNext.x - p.x;
      const tz = pNext.z - p.z;
      const len = Math.hypot(tx, tz) || 1;
      const nx = -tz / len;
      const nz = tx / len;

      // Valley cross-section: gentle bowl rising on left/right flanks
      const absLat = Math.abs(lateralOffset);
      const bankRise = Math.pow(absLat / 14, 1.55) * 4.4;
      const undulation = Math.sin(seed * 19.3) * 0.65 + Math.cos(p.x * 0.14) * 0.45;
      const groundY = p.y - 3.3 + bankRise + undulation;

      return new THREE.Vector3(
        p.x + nx * lateralOffset + (Math.sin(seed * 41.7) - 0.5) * 1.4,
        groundY,
        p.z + nz * lateralOffset + (Math.cos(seed * 29.1) - 0.5) * 1.4,
      );
    };

    // 1. Night Valley Point-Sprite Flowers (~4,800 glowing blossoms)
    const flowerCount = 4800;
    const flowerPositions = new Float32Array(flowerCount * 3);
    const flowerScales = new Float32Array(flowerCount);
    const flowerSeeds = new Float32Array(flowerCount);
    const flowerTiles = new Float32Array(flowerCount);
    const flowerColors = new Float32Array(flowerCount * 3);

    const palette = [
      new THREE.Color(0xf5efe2), // Warm cream
      new THREE.Color(0xf2c98e), // Golden amber
      new THREE.Color(0xe38a6d), // Terracotta rose
      new THREE.Color(0xe6dff4), // Moonlit ivory-lavender
      new THREE.Color(0xb2d8bc), // Soft sage blossom
    ];

    for (let i = 0; i < flowerCount; i++) {
      const seed = (i * 0.61803398875) % 1;
      const sampleIdx = Math.floor((i / flowerCount) * curveSamples.length);
      // Leave a natural clear flight lane right down the center while clustering richly on slopes
      const side = i % 2 === 0 ? 1 : -1;
      const lateral = side * (1.5 + Math.pow(Math.random(), 0.72) * 24.5);
      const pos = sampleValleyTerrain(sampleIdx, lateral, seed);

      flowerPositions[i * 3] = pos.x;
      flowerPositions[i * 3 + 1] = pos.y + 0.18 + Math.random() * 0.75;
      flowerPositions[i * 3 + 2] = pos.z;

      flowerScales[i] = 0.75 + Math.random() * 1.25;
      flowerSeeds[i] = Math.random();
      flowerTiles[i] = Math.floor(Math.random() * 4);

      const c = palette[Math.floor(Math.random() * palette.length)];
      flowerColors[i * 3] = c.r;
      flowerColors[i * 3 + 1] = c.g;
      flowerColors[i * 3 + 2] = c.b;
    }

    const flowerGeo = new THREE.BufferGeometry();
    flowerGeo.setAttribute('position', new THREE.BufferAttribute(flowerPositions, 3));
    flowerGeo.setAttribute('aScale', new THREE.BufferAttribute(flowerScales, 1));
    flowerGeo.setAttribute('aSeed', new THREE.BufferAttribute(flowerSeeds, 1));
    flowerGeo.setAttribute('aTile', new THREE.BufferAttribute(flowerTiles, 1));
    flowerGeo.setAttribute('aColor', new THREE.BufferAttribute(flowerColors, 3));

    const flowerMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: {value: 0},
        uPixelRatio: {value: renderer.getPixelRatio()},
        uAspect: {value: width / height},
        uMouse: {value: new THREE.Vector2(99, 99)},
        uHover: {value: 0},
        uMap: {value: flowerAtlas},
        uFogColor: {value: new THREE.Color(0x020304)},
        uFogDensity: {value: 0.019},
      },
      vertexShader: `
        attribute float aScale;
        attribute float aSeed;
        attribute float aTile;
        attribute vec3 aColor;

        uniform float uTime;
        uniform float uPixelRatio;
        uniform float uAspect;
        uniform vec2 uMouse;
        uniform float uHover;

        varying vec3 vColor;
        varying float vTile;
        varying float vAlpha;
        varying float vMouseGlow;
        varying float vHover;
        varying float vDist;

        void main() {
          vColor = aColor;
          vTile = aTile;
          vHover = uHover;

          vec3 pos = position;

          // Gentle wind sway
          float sway = sin(uTime * 1.15 + aSeed * 18.0 + pos.x * 0.25) * 0.14;
          pos.x += sway;
          pos.z += cos(uTime * 0.95 + aSeed * 14.0 + pos.z * 0.25) * 0.12;

          // Hover transition disperses flowers outward & upward into floating glowing orbs
          float angle = aSeed * 6.2831853 + uTime * 0.25;
          vec3 disperseVec = vec3(
            cos(angle) * (2.5 + aSeed * 5.2),
            1.4 + sin(aSeed * 23.0 + uTime * 0.7) * 1.8 + aSeed * 2.8,
            sin(angle) * (2.5 + aSeed * 5.2)
          );
          pos += disperseVec * uHover;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          float dist = length(mvPosition.xyz);
          vDist = dist;

          // Bloom from small bud to full size as flowers approach the camera
          float bloom = mix(0.22, 1.0, smoothstep(42.0, 7.5, dist));
          bloom = mix(bloom, 0.75, uHover * 0.6);

          vec4 clipPos = projectionMatrix * mvPosition;
          vec2 ndc = clipPos.xy / max(clipPos.w, 0.0001);

          // Screen-space mouse repulsion (strongest near cursor)
          vec2 toPoint = ndc - uMouse;
          vec2 aspectDiff = vec2(toPoint.x * uAspect, toPoint.y);
          float mouseDist = length(aspectDiff);
          float pushStrength = smoothstep(0.36, 0.0, mouseDist);
          vMouseGlow = smoothstep(0.32, 0.0, mouseDist);

          if (mouseDist > 0.0001 && pushStrength > 0.0) {
            vec2 pushDir = normalize(aspectDiff);
            vec2 ndcOffset = vec2(pushDir.x / uAspect, pushDir.y) * pushStrength * 0.26;
            clipPos.xy += ndcOffset * clipPos.w;
          }

          gl_Position = clipPos;

          float basePointSize = 115.0 * aScale * bloom * (1.0 + vMouseGlow * 0.42);
          gl_PointSize = clamp((basePointSize * uPixelRatio) / max(-mvPosition.z, 0.8), 1.5, 130.0);

          float nearFade = smoothstep(1.1, 4.4, -mvPosition.z);
          float farFade = 1.0 - smoothstep(48.0, 92.0, dist);
          vAlpha = nearFade * farFade * (0.45 + 0.55 * bloom);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec3 uFogColor;
        uniform float uFogDensity;

        varying vec3 vColor;
        varying float vTile;
        varying float vAlpha;
        varying float vMouseGlow;
        varying float vHover;
        varying float vDist;

        void main() {
          if (vAlpha <= 0.01) discard;

          // 2x2 atlas UV lookup
          float colIdx = mod(vTile, 2.0);
          float rowIdx = floor(vTile / 2.0);
          vec2 tileUv = (gl_PointCoord + vec2(colIdx, rowIdx)) * 0.5;

          vec4 tex = texture2D(uMap, tileUv);

          // Radial soft glowing orb used during hover dispersal transition
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float orbAlpha = smoothstep(1.0, 0.05, d);
          float orbCore = smoothstep(0.55, 0.0, d);

          float alpha = mix(tex.a, orbAlpha * 0.9, vHover * 0.78) * vAlpha;
          if (alpha < 0.015) discard;

          vec3 baseCol = tex.rgb * vColor;
          vec3 orbCol = vColor * (0.95 + orbCore * 0.8);
          vec3 col = mix(baseCol, orbCol, vHover * 0.75);

          // Cursor proximity glow boost
          col += vec3(1.0, 0.95, 0.84) * vMouseGlow * 0.65;
          col *= (1.0 + vHover * 0.45);

          // Exponential depth fog
          float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vDist * vDist);
          col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const flowerPoints = new THREE.Points(flowerGeo, flowerMaterial);
    flowerPoints.frustumCulled = false;
    scene.add(flowerPoints);

    // 2. Night Valley Leaves (~2,400 foliage sprites growing in further back)
    const leafCount = 2400;
    const leafPositions = new Float32Array(leafCount * 3);
    const leafScales = new Float32Array(leafCount);
    const leafSeeds = new Float32Array(leafCount);

    for (let i = 0; i < leafCount; i++) {
      const seed = ((i + 137) * 0.61803398875) % 1;
      const sampleIdx = Math.floor((i / leafCount) * curveSamples.length);
      const side = i % 2 === 0 ? 1 : -1;
      const lateral = side * (1.2 + Math.pow(Math.random(), 0.78) * 25.5);
      const pos = sampleValleyTerrain(sampleIdx, lateral, seed);

      leafPositions[i * 3] = pos.x;
      leafPositions[i * 3 + 1] = pos.y - 0.15;
      leafPositions[i * 3 + 2] = pos.z;

      leafScales[i] = 0.85 + Math.random() * 1.15;
      leafSeeds[i] = Math.random();
    }

    const leafGeo = new THREE.BufferGeometry();
    leafGeo.setAttribute('position', new THREE.BufferAttribute(leafPositions, 3));
    leafGeo.setAttribute('aScale', new THREE.BufferAttribute(leafScales, 1));
    leafGeo.setAttribute('aSeed', new THREE.BufferAttribute(leafSeeds, 1));

    const leafMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: {value: 0},
        uPixelRatio: {value: renderer.getPixelRatio()},
        uAspect: {value: width / height},
        uMouse: {value: new THREE.Vector2(99, 99)},
        uHover: {value: 0},
        uMap: {value: leafTex},
      },
      vertexShader: `
        attribute float aScale;
        attribute float aSeed;

        uniform float uTime;
        uniform float uPixelRatio;
        uniform float uAspect;
        uniform vec2 uMouse;
        uniform float uHover;

        varying float vAlpha;

        void main() {
          vec3 pos = position;
          pos.x += sin(uTime * 0.9 + aSeed * 15.0) * 0.08;
          pos.y += uHover * (0.8 + aSeed * 1.6);

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          float dist = length(mvPosition.xyz);

          // Leaves grow in further back behind the foreground blossoms
          float grow = smoothstep(56.0, 15.0, dist);
          vec4 clipPos = projectionMatrix * mvPosition;
          vec2 ndc = clipPos.xy / max(clipPos.w, 0.0001);
          vec2 aspectDiff = vec2((ndc.x - uMouse.x) * uAspect, ndc.y - uMouse.y);
          float mouseDist = length(aspectDiff);
          float pushStrength = smoothstep(0.34, 0.0, mouseDist);
          if (mouseDist > 0.0001 && pushStrength > 0.0) {
            vec2 pushDir = normalize(aspectDiff);
            clipPos.xy += vec2(pushDir.x / uAspect, pushDir.y) * pushStrength * 0.22 * clipPos.w;
          }

          gl_Position = clipPos;
          gl_PointSize = clamp((105.0 * aScale * grow * uPixelRatio) / max(-mvPosition.z, 1.0), 1.0, 96.0);

          float nearFade = smoothstep(1.8, 5.2, -mvPosition.z);
          float farFade = 1.0 - smoothstep(46.0, 88.0, dist);
          vAlpha = nearFade * farFade * 0.42 * (1.0 - uHover * 0.55);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying float vAlpha;

        void main() {
          vec4 tex = texture2D(uMap, gl_PointCoord);
          float alpha = tex.a * vAlpha;
          if (alpha < 0.015) discard;
          gl_FragColor = vec4(tex.rgb * vec3(0.45, 0.65, 0.52), alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const leafPoints = new THREE.Points(leafGeo, leafMaterial);
    leafPoints.frustumCulled = false;
    scene.add(leafPoints);

    // 3. Drifting Night Pollen / Dust Particles
    const dustCount = 820;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      const sampleIdx = Math.floor((i / dustCount) * curveSamples.length);
      const p = curveSamples[sampleIdx % curveSamples.length];
      dustPositions[i * 3] = p.x + (Math.random() - 0.5) * 32;
      dustPositions[i * 3 + 1] = p.y - 2.0 + Math.random() * 9.5;
      dustPositions[i * 3 + 2] = p.z + (Math.random() - 0.5) * 32;
      dustSeeds[i] = Math.random();
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dustSeeds, 1));

    const dustMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: {value: 0},
        uPixelRatio: {value: renderer.getPixelRatio()},
        uHover: {value: 0},
        uMap: {value: dustTex},
      },
      vertexShader: `
        attribute float aSeed;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform float uHover;
        varying float vAlpha;

        void main() {
          vec3 pos = position;
          pos.y += sin(uTime * 0.65 + aSeed * 20.0) * 0.65;
          pos.x += cos(uTime * 0.45 + aSeed * 12.0) * 0.45;
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          float dist = length(mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = clamp(((22.0 + uHover * 14.0) * uPixelRatio) / max(-mvPosition.z, 1.0), 1.0, 26.0);
          float twinkle = 0.45 + 0.55 * sin(uTime * 1.8 + aSeed * 31.0);
          vAlpha = smoothstep(2.0, 8.0, dist) * (1.0 - smoothstep(32.0, 68.0, dist)) * 0.52 * twinkle;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying float vAlpha;
        void main() {
          vec4 tex = texture2D(uMap, gl_PointCoord);
          float alpha = tex.a * vAlpha;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(vec3(0.97, 0.94, 0.87) * 1.15, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const dustPoints = new THREE.Points(dustGeo, dustMaterial);
    dustPoints.frustumCulled = false;
    scene.add(dustPoints);

    // 4. Light Ray Sprites floating diagonally along the valley
    const rayGroup = new THREE.Group();
    const rayGeo = new THREE.PlaneGeometry(18, 28);
    const rayMaterials: THREE.MeshBasicMaterial[] = [];
    for (let i = 0; i < 14; i++) {
      const sampleIdx = Math.floor((i / 14) * curveSamples.length);
      const p = curveSamples[sampleIdx];
      const mat = new THREE.MeshBasicMaterial({
        map: lightRayTex,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      rayMaterials.push(mat);
      const ray = new THREE.Mesh(rayGeo, mat);
      ray.position.set(
        p.x + (i % 2 === 0 ? 5 : -5),
        p.y + 4.8,
        p.z + (i % 3 === 0 ? 4 : -4),
      );
      ray.rotation.set(0.15, (i * 0.85) % Math.PI, -0.28);
      rayGroup.add(ray);
    }
    scene.add(rayGroup);

    // Post-processing Composer (GPU) with Bloom + Split-RGB Noise + Velocity Vignette
    let composer: EffectComposer | null = null;
    let postPass: ShaderPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.72,
        0.58,
        0.34,
      );
      composer.addPass(bloomPass);
      postPass = new ShaderPass(ValleyPostShader);
      postPass.uniforms.uResolution.value.set(width, height);
      composer.addPass(postPass);
    }

    // Interactive state
    let pathProgress = 0;
    let scrollVelocity = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let pointerActive = false;
    let targetHover = 0;
    let currentHover = 0;
    let lastTouchY: number | null = null;
    let lastScrollY = window.scrollY;
    let introReported = false;
    let loadedReported = false;

    hoverControllerRef.current = {
      startHoverTransition: () => {
        targetHover = 1;
        ambientAudio.setMuffled(true);
      },
      stopHoverTransition: () => {
        targetHover = 0;
        ambientAudio.setMuffled(false);
      },
    };

    const updatePointerFromClient = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetMouseX = ((clientX - rect.left) / rect.width) * 2 - 1;
      targetMouseY = -(((clientY - rect.top) / rect.height) * 2 - 1);
      pointerActive = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointerFromClient(e.clientX, e.clientY);
    };
    const onPointerLeave = () => {
      pointerActive = false;
    };
    const onWheel = (e: WheelEvent) => {
      scrollVelocity += Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 140) * 0.00018;
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) {
        lastTouchY = e.touches[0].clientY;
        updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!e.touches[0]) return;
      updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
      if (lastTouchY !== null) {
        const dy = lastTouchY - e.touches[0].clientY;
        // 20x responsive virtual scroller multiplier on touch
        scrollVelocity += dy * 0.00038 * 20;
      }
      lastTouchY = e.touches[0].clientY;
    };
    const onTouchEnd = () => {
      lastTouchY = null;
      pointerActive = false;
    };
    const onWindowScroll = () => {
      const curr = window.scrollY;
      const delta = curr - lastScrollY;
      lastScrollY = curr;
      scrollVelocity += delta * 0.00012;
    };

    window.addEventListener('pointermove', onPointerMove, {passive: true});
    container.addEventListener('pointerleave', onPointerLeave, {passive: true});
    window.addEventListener('wheel', onWheel, {passive: true});
    container.addEventListener('touchstart', onTouchStart, {passive: true});
    container.addEventListener('touchmove', onTouchMove, {passive: true});
    container.addEventListener('touchend', onTouchEnd, {passive: true});
    window.addEventListener('scroll', onWindowScroll, {passive: true});

    const syncSize = () => {
      width = Math.max(container.clientWidth, window.innerWidth);
      height = Math.max(container.clientHeight, 480);
      if (width <= 0 || height <= 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const pr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pr);
      renderer.setSize(width, height, false);
      flowerMaterial.uniforms.uPixelRatio.value = pr;
      flowerMaterial.uniforms.uAspect.value = width / height;
      leafMaterial.uniforms.uPixelRatio.value = pr;
      leafMaterial.uniforms.uAspect.value = width / height;
      dustMaterial.uniforms.uPixelRatio.value = pr;
      if (composer) {
        composer.setSize(width, height);
      }
      if (postPass) {
        postPass.uniforms.uResolution.value.set(width, height);
      }
    };

    window.addEventListener('resize', syncSize);
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(syncSize);
      resizeObserver.observe(container);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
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
    };

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smoothly damp hover dispersal state
      currentHover = THREE.MathUtils.damp(currentHover, targetHover, 3.6, delta);

      // Idle drift + virtual scroll momentum, eased to stop on hover transition
      const idleSpeed = prefersReducedMotion ? 0.002 : 0.0115;
      scrollVelocity = THREE.MathUtils.damp(scrollVelocity, 0, 3.8, delta);
      const activeSpeed = (idleSpeed + scrollVelocity) * (1 - currentHover * 0.94);
      pathProgress = (pathProgress + activeSpeed * delta + 1) % 1;

      // Smooth pointer tracking + camera tilt
      const mxGoal = pointerActive ? targetMouseX : 0;
      const myGoal = pointerActive ? targetMouseY : 0;
      smoothMouseX = THREE.MathUtils.damp(smoothMouseX, mxGoal, 5.5, delta);
      smoothMouseY = THREE.MathUtils.damp(smoothMouseY, myGoal, 5.5, delta);

      curve.getPointAt(pathProgress, _camPos);
      curve.getPointAt((pathProgress + 0.032) % 1, _lookAheadPos);

      _forward.subVectors(_lookAheadPos, _camPos).normalize();
      _right.crossVectors(_forward, _worldUp).normalize();
      _up.crossVectors(_right, _forward).normalize();

      // Subtle tilt toward cursor
      _lookAheadPos
        .addScaledVector(_right, smoothMouseX * 2.2)
        .addScaledVector(_up, smoothMouseY * 1.45);

      camera.position.copy(_camPos);
      camera.lookAt(_lookAheadPos);

      // Update shaders
      flowerMaterial.uniforms.uTime.value = elapsed;
      flowerMaterial.uniforms.uHover.value = currentHover;
      if (pointerActive) {
        flowerMaterial.uniforms.uMouse.value.set(smoothMouseX, smoothMouseY);
        leafMaterial.uniforms.uMouse.value.set(smoothMouseX, smoothMouseY);
      } else {
        flowerMaterial.uniforms.uMouse.value.set(99, 99);
        leafMaterial.uniforms.uMouse.value.set(99, 99);
      }

      leafMaterial.uniforms.uTime.value = elapsed;
      leafMaterial.uniforms.uHover.value = currentHover;
      dustMaterial.uniforms.uTime.value = elapsed;
      dustMaterial.uniforms.uHover.value = currentHover;

      // Animate light ray breath
      for (let i = 0; i < rayMaterials.length; i++) {
        rayMaterials[i].opacity = 0.09 + 0.07 * Math.sin(elapsed * 0.55 + i * 1.3);
      }

      if (postPass) {
        postPass.uniforms.uTime.value = elapsed;
        postPass.uniforms.uSpeed.value = Math.min(Math.abs(scrollVelocity) * 28, 1.4);
      }

      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (!loadedReported) {
        loadedReported = true;
        setIsLoaded(true);
      }
      if (!introReported && elapsed >= 0.45) {
        introReported = true;
        setIntroDone(true);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('wheel', onWheel);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('scroll', onWindowScroll);
      window.removeEventListener('resize', syncSize);
      resizeObserver?.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      flowerGeo.dispose();
      flowerMaterial.dispose();
      leafGeo.dispose();
      leafMaterial.dispose();
      dustGeo.dispose();
      dustMaterial.dispose();
      rayGeo.dispose();
      rayMaterials.forEach((m) => m.dispose());
      flowerAtlas.dispose();
      leafTex.dispose();
      dustTex.dispose();
      lightRayTex.dispose();
      composer?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      ambientAudio.dispose();
      audioRef.current = null;
      hoverControllerRef.current = null;
    };
  }, []);

  const handleToggleSound = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const muted = audio.toggleMute();
    setIsSoundPlaying(!muted);
  };

  return (
    <section
      aria-label="Quadra 12 Night Flower Valley Hero"
      className="nv-hero-root relative w-full h-[calc(100dvh-66px)] min-h-[560px] overflow-hidden bg-black text-[#f5efe2] select-none"
    >
      {/* 3D Night Valley Canvas Container */}
      <div id="valley" className="nv-valley-stage" aria-hidden="true">
        <div ref={containerRef} className="nv-canvas-container" />
        {webglUnavailable && (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,120,94,0.16)_0%,rgba(16,18,16,0.92)_55%,#000_100%)]" />
        )}
      </div>

      {/* Subtle Edge Legibility Gradient for Text Over Flowers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.42)_0%,rgba(0,0,0,0.12)_55%,rgba(0,0,0,0.52)_100%)]"
      />

      {/* Interface Layer (pointer-events: none except interactive buttons/links) */}
      <div className={`nv-ui ${introDone ? 'on' : ''}`}>
        {/* Top Micro Anchor */}
        <div className="nv-top-bar">
          <span className="nv-kicker">Quadra 12 · Class 12 CBSE PCMB</span>
          <button
            type="button"
            onClick={onOpenTracker}
            className="nv-pill"
          >
            Subject Tracker
          </button>
        </div>

        {/* Centerpiece */}
        <div className="nv-center">
          <h1 className="nv-headline">Mastered, not rushed.</h1>
          <p className="nv-cap">
            Rooted in NCERT.
            <br />
            Built for Class 12 PCMB.
          </p>
          <button
            type="button"
            id="go"
            className="nv-go"
            aria-label="Explore Quadra 12 workspace"
            onPointerEnter={() => hoverControllerRef.current?.startHoverTransition()}
            onPointerLeave={() => hoverControllerRef.current?.stopHoverTransition()}
            onFocus={() => hoverControllerRef.current?.startHoverTransition()}
            onBlur={() => hoverControllerRef.current?.stopHoverTransition()}
            onClick={onExploreWorkspace}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12h16M14 6l6 6-6 6" />
            </svg>
          </button>
        </div>

        {/* Bottom-right Wander Cue + Ambient Valley Sound Toggle */}
        <div className="nv-corner">
          <span>Scroll to wander</span>
          <i aria-hidden="true" />
          <button
            type="button"
            className="nv-sound"
            aria-pressed={isSoundPlaying}
            aria-label={isSoundPlaying ? 'Mute ambient valley sound' : 'Play ambient valley sound'}
            title={isSoundPlaying ? 'Mute ambient valley sound' : 'Play ambient valley sound'}
            onClick={handleToggleSound}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9.5v5h3.5L12 18V6L7.5 9.5Z" />
              <path className="w" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
              <path className="x" d="m16 10 4 4m0-4-4 4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Initial Pulsing Cream Dot Loader */}
      <div className={`nv-loader ${isLoaded ? 'gone' : ''}`} aria-hidden="true">
        <span />
      </div>
    </section>
  );
}
