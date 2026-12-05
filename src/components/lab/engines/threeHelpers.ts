import * as THREE from 'three';

export const LAB_COLORS = {
  terracotta: 0xc85a3c,
  terracottaBright: 0xef7454,
  sage: 0x458b61,
  sageBright: 0x62b882,
  cobalt: 0x3b6e9c,
  cobaltBright: 0x5ba0de,
  amber: 0xd99b26,
  amberBright: 0xf4b942,
  violet: 0x8b5cf6,
  cream: 0xfaf8f3,
  charcoal: 0x1e1b18,
  slate: 0x686058,
  glass: 0xdbeafe,
  gold: 0xe6b84c,
  copper: 0xc86d44,
  cyan: 0x22d3ee,
  magenta: 0xec4899,
};

export function wavelengthToColorNum(nm: number): number {
  if (nm < 420) return 0x8b5cf6;
  if (nm < 490) return 0x3b82f6;
  if (nm < 560) return 0x22c55e;
  if (nm < 590) return 0xeab308;
  if (nm < 625) return 0xf97316;
  return 0xef4444;
}

export function createGlossyMaterial(
  color: number,
  options: {
    emissive?: number;
    emissiveIntensity?: number;
    roughness?: number;
    metalness?: number;
    opacity?: number;
    transparent?: boolean;
    side?: THREE.Side;
    depthWrite?: boolean;
  } = {},
): THREE.MeshStandardMaterial {
  const transparent =
    options.transparent ?? (options.opacity !== undefined && options.opacity < 1);
  return new THREE.MeshStandardMaterial({
    color,
    emissive: options.emissive ?? 0x000000,
    emissiveIntensity: options.emissiveIntensity ?? 0,
    roughness: options.roughness ?? 0.28,
    metalness: options.metalness ?? 0.14,
    transparent,
    opacity: options.opacity ?? 1,
    side: options.side ?? THREE.FrontSide,
    depthWrite: options.depthWrite ?? !transparent,
  });
}

export function createGlassMaterial(
  color = 0xdbeafe,
  opacity = 0.28,
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.06,
    metalness: 0.04,
    transmission: 0.45,
    ior: 1.5,
    thickness: 0.42,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.35,
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export function createLabelSprite(
  text: string,
  options: {
    bg?: string;
    fg?: string;
    border?: string;
    scale?: number;
    fontSize?: number;
  } = {},
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const baseFontSize = options.fontSize ?? 30;
  const hiDpi = 1.5;
  const fontSize = Math.round(baseFontSize * hiDpi);
  const paddingX = Math.round(22 * hiDpi);
  const paddingY = Math.round(12 * hiDpi);

  if (ctx) {
    ctx.font = `600 ${fontSize}px "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
    const metrics = ctx.measureText(text);
    const w = Math.max(128, Math.ceil(metrics.width) + paddingX * 2);
    const h = fontSize + paddingY * 2 + 8;
    canvas.width = w;
    canvas.height = h;

    ctx.font = `600 ${fontSize}px "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillStyle = options.bg ?? 'rgba(22, 22, 23, 0.90)';
    roundRect(ctx, 3, 3, w - 6, h - 6, 18);
    ctx.fill();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = options.border ?? 'rgba(229, 231, 235, 0.45)';
    ctx.stroke();

    ctx.fillStyle = options.fg ?? '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 1);
  } else {
    canvas.width = 160;
    canvas.height = 60;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  const scale = (options.scale ?? 0.011) / hiDpi;
  sprite.scale.set(canvas.width * scale, canvas.height * scale, 1);
  sprite.renderOrder = 20;
  return sprite;
}

export function updateLabelSprite(
  sprite: THREE.Sprite,
  text: string,
  options: {
    bg?: string;
    fg?: string;
    border?: string;
    scale?: number;
    fontSize?: number;
  } = {},
) {
  const mat = sprite.material as THREE.SpriteMaterial;
  const oldTex = mat.map;
  const fresh = createLabelSprite(text, options);
  mat.map = (fresh.material as THREE.SpriteMaterial).map;
  mat.needsUpdate = true;
  sprite.scale.copy(fresh.scale);
  fresh.material.dispose();
  if (oldTex) oldTex.dispose();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export interface VectorArrow3D {
  group: THREE.Group;
  shaft: THREE.Mesh;
  head: THREE.Mesh;
  setEndpoints: (start: THREE.Vector3, end: THREE.Vector3) => void;
  setColor: (color: number, emissive?: number) => void;
}

const _dirTmp = new THREE.Vector3();
const _upTmp = new THREE.Vector3(0, 1, 0);
const _quatTmp = new THREE.Quaternion();

export function createVectorArrow3D(
  color: number,
  radius = 0.045,
  emissive?: number,
): VectorArrow3D {
  const group = new THREE.Group();
  const mat = createGlossyMaterial(color, {
    emissive: emissive ?? color,
    emissiveIntensity: 0.25,
    roughness: 0.22,
    metalness: 0.18,
  });

  const shaftGeo = new THREE.CylinderGeometry(radius, radius, 1, 24);
  const headGeo = new THREE.ConeGeometry(radius * 2.5, radius * 5.2, 32);
  const capGeo = new THREE.SphereGeometry(radius, 18, 14);

  const shaft = new THREE.Mesh(shaftGeo, mat);
  const head = new THREE.Mesh(headGeo, mat);
  const baseCap = new THREE.Mesh(capGeo, mat);
  shaft.castShadow = true;
  head.castShadow = true;
  group.add(shaft, head, baseCap);

  const setEndpoints = (start: THREE.Vector3, end: THREE.Vector3) => {
    _dirTmp.subVectors(end, start);
    const len = _dirTmp.length();
    if (len < 0.02) {
      group.visible = false;
      return;
    }
    group.visible = true;
    const headLen = Math.min(len * 0.45, radius * 5.2);
    const shaftLen = Math.max(0.001, len - headLen);

    group.position.copy(start);
    _dirTmp.normalize();
    _quatTmp.setFromUnitVectors(_upTmp, _dirTmp);
    group.quaternion.copy(_quatTmp);

    shaft.scale.set(1, shaftLen, 1);
    shaft.position.set(0, shaftLen * 0.5, 0);
    head.position.set(0, shaftLen + headLen * 0.5, 0);
    head.scale.set(1, headLen / (radius * 5.2), 1);
  };

  const setColor = (nextColor: number, nextEmissive?: number) => {
    mat.color.setHex(nextColor);
    mat.emissive.setHex(nextEmissive ?? nextColor);
  };

  return {group, shaft, head, setEndpoints, setColor};
}

export function createAxesHelper3D(length = 3.2): THREE.Group {
  const group = new THREE.Group();
  const axes: {dir: THREE.Vector3; col: number; name: string}[] = [
    {dir: new THREE.Vector3(length, 0, 0), col: LAB_COLORS.terracottaBright, name: 'X'},
    {dir: new THREE.Vector3(0, length, 0), col: LAB_COLORS.sageBright, name: 'Y'},
    {dir: new THREE.Vector3(0, 0, length), col: LAB_COLORS.cobaltBright, name: 'Z'},
  ];
  const origin = new THREE.Vector3(0, 0, 0);
  axes.forEach((ax) => {
    const arrow = createVectorArrow3D(ax.col, 0.028);
    arrow.setEndpoints(origin, ax.dir);
    group.add(arrow.group);
    const negPts = [origin, ax.dir.clone().multiplyScalar(-0.65)];
    const negGeo = new THREE.BufferGeometry().setFromPoints(negPts);
    const negMat = new THREE.LineBasicMaterial({
      color: ax.col,
      transparent: true,
      opacity: 0.35,
    });
    group.add(new THREE.Line(negGeo, negMat));
    const lbl = createLabelSprite(ax.name, {scale: 0.009, fontSize: 28});
    lbl.position.copy(ax.dir).multiplyScalar(1.1);
    group.add(lbl);
  });
  return group;
}

export function createGlowRing(color: number, radius = 0.42): THREE.Mesh {
  const geo = new THREE.TorusGeometry(radius, 0.03, 20, 64);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.25,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(geo, mat);
  ring.rotation.x = Math.PI / 2;
  return ring;
}

export function createSolenoidCoil(
  turns: number,
  radius: number,
  length: number,
  color = LAB_COLORS.copper,
): THREE.Group {
  const group = new THREE.Group();
  const mat = createGlossyMaterial(color, {
    metalness: 0.78,
    roughness: 0.2,
  });
  const count = Math.max(4, Math.min(18, Math.round(turns)));
  const tubeGeo = new THREE.TorusGeometry(radius, 0.044, 20, 56);
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : i / (count - 1) - 0.5;
    const loop = new THREE.Mesh(tubeGeo, mat);
    loop.position.x = t * length;
    loop.rotation.y = Math.PI / 2;
    loop.castShadow = true;
    group.add(loop);
  }
  return group;
}

export function createBarMagnet(
  width = 2.0,
  height = 0.56,
  depth = 0.56,
): THREE.Group {
  const group = new THREE.Group();
  const nMat = createGlossyMaterial(LAB_COLORS.terracotta, {
    metalness: 0.24,
    roughness: 0.24,
    emissive: 0x3a1008,
    emissiveIntensity: 0.25,
  });
  const sMat = createGlossyMaterial(LAB_COLORS.cobalt, {
    metalness: 0.24,
    roughness: 0.24,
    emissive: 0x0a1e33,
    emissiveIntensity: 0.25,
  });

  const makeBeveledHalf = (halfW: number, h: number, d: number) => {
    const r = Math.min(0.06, h * 0.14, d * 0.14);
    const shape = new THREE.Shape();
    const x0 = -halfW / 2;
    const x1 = halfW / 2;
    const y0 = -h / 2 + r;
    const y1 = h / 2 - r;
    shape.moveTo(x0 + r, y0 - r);
    shape.lineTo(x1 - r, y0 - r);
    shape.quadraticCurveTo(x1, y0 - r, x1, y0);
    shape.lineTo(x1, y1);
    shape.quadraticCurveTo(x1, y1 + r, x1 - r, y1 + r);
    shape.lineTo(x0 + r, y1 + r);
    shape.quadraticCurveTo(x0, y1 + r, x0, y1);
    shape.lineTo(x0, y0);
    shape.quadraticCurveTo(x0, y0 - r, x0 + r, y0 - r);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.05, d - r * 2),
      bevelEnabled: true,
      bevelThickness: r,
      bevelSize: r * 0.8,
      bevelSegments: 4,
    });
    geo.center();
    return geo;
  };

  const halfGeo = makeBeveledHalf(width / 2, height, depth);
  const nMesh = new THREE.Mesh(halfGeo, nMat);
  nMesh.position.x = -width / 4;
  nMesh.castShadow = true;

  const sMesh = new THREE.Mesh(halfGeo, sMat);
  sMesh.position.x = width / 4;
  sMesh.castShadow = true;

  const seam = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, height + 0.035, depth + 0.035),
    createGlossyMaterial(0xd6cfc2, {metalness: 0.85, roughness: 0.16}),
  );

  const nLbl = createLabelSprite('N', {
    bg: 'rgba(166,75,51,0.92)',
    scale: 0.0085,
  });
  nLbl.position.set(-width / 4, height * 0.85, 0);
  const sLbl = createLabelSprite('S', {
    bg: 'rgba(46,71,93,0.92)',
    scale: 0.0085,
  });
  sLbl.position.set(width / 4, height * 0.85, 0);

  group.add(nMesh, sMesh, seam, nLbl, sLbl);
  return group;
}

export function createRadialShadowDisc(radius = 5.5): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
    grad.addColorStop(0, 'rgba(0,0,0,0.45)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.18)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -1.78;
  return mesh;
}
