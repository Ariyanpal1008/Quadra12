import {useCallback} from 'react';
import * as THREE from 'three';
import {
  Quadra3DCanvas,
  Quadra3DSceneController,
  Quadra3DSetupContext,
  QuadraDraggableHandle,
} from '../Quadra3DCanvas';
import type {LabStageProps} from './PhysicsLabCanvas';
import {
  LAB_COLORS,
  createAxesHelper3D,
  createGlassMaterial,
  createGlossyMaterial,
  createGlowRing,
  createVectorArrow3D,
} from './threeHelpers';

const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();

function snapToStep(val: number, min: number, max: number, step = 0.1): number {
  const clamped = Math.max(min, Math.min(max, val));
  return Number((Math.round(clamped / step) * step).toFixed(3));
}

export function MathsLabCanvas({
  spec,
  values,
  isPlaying,
  releaseSignal = 0,
  onUpdateValue,
}: LabStageProps) {
  const setupScene = useCallback(
    (ctx: Quadra3DSetupContext): Quadra3DSceneController => {
      const {root} = ctx;

      switch (spec.engine) {
        case 'math-relations': {
          const domDisc = new THREE.Mesh(
            new THREE.CylinderGeometry(1.45, 1.45, 0.14, 56),
            createGlassMaterial(LAB_COLORS.sageBright, 0.45),
          );
          domDisc.rotation.z = Math.PI / 2;
          domDisc.position.set(-1.9, 0.1, 0);

          const codDisc = new THREE.Mesh(
            new THREE.CylinderGeometry(1.45, 1.45, 0.14, 56),
            createGlassMaterial(LAB_COLORS.terracottaBright, 0.45),
          );
          codDisc.rotation.z = Math.PI / 2;
          codDisc.position.set(1.9, 0.1, 0);
          root.add(domDisc, codDisc);

          const nodeGeo = new THREE.SphereGeometry(0.11, 20, 16);
          const xNodes = [-2, -1, 0, 1, 2].map((_, i) => {
            const m = new THREE.Mesh(nodeGeo, createGlossyMaterial(LAB_COLORS.sageBright));
            m.position.set(-1.82, 0.1 + (i - 2) * 0.52, 0);
            root.add(m);
            return m;
          });

          const linksGroup = new THREE.Group();
          root.add(linksGroup);
          let lastSig = '';

          return {
            onFrame: ({values: v}) => {
              const fnType = Math.round(v.fnType ?? 0);
              const a = v.coeffA ?? 2;
              const b = v.shiftB ?? 0;
              const sig = `${fnType}-${a}-${b}`;
              if (sig === lastSig) return;
              lastSig = sig;

              while (linksGroup.children.length > 0) {
                const ch = linksGroup.children[0] as THREE.Mesh;
                ch.geometry.dispose();
                linksGroup.remove(ch);
              }

              const xDom = [-2, -1, 0, 1, 2];
              const f = (x: number) =>
                fnType === 0 ? a * x + b : fnType === 1 ? a * x * x + b : a * Math.pow(x, 3) + b;
              const ys = xDom.map((x) => Number(f(x).toFixed(2)));
              const uniqueYs = Array.from(new Set(ys));
              const oneOne = uniqueYs.length === ys.length;
              const tubeMat = createGlossyMaterial(
                oneOne ? LAB_COLORS.sageBright : LAB_COLORS.terracottaBright,
                {emissive: oneOne ? LAB_COLORS.sage : LAB_COLORS.terracotta, emissiveIntensity: 0.35},
              );

              xNodes.forEach((xn, i) => {
                const yIdx = uniqueYs.indexOf(ys[i]);
                const endY =
                  uniqueYs.length <= 1
                    ? 0.1
                    : 0.1 + (yIdx / (uniqueYs.length - 1) - 0.5) * 2.08;
                const curve = new THREE.CatmullRomCurve3([
                  xn.position.clone(),
                  new THREE.Vector3(0, (xn.position.y + endY) * 0.5 + (i - 2) * 0.12, 0.35),
                  new THREE.Vector3(1.82, endY, 0),
                ]);
                linksGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.036, 14, false), tubeMat));
              });
            },
          };
        }

        case 'math-inverse-trig': {
          const unitCircle = new THREE.Mesh(
            new THREE.TorusGeometry(1.75, 0.035, 18, 96),
            createGlossyMaterial(0x787066, {roughness: 0.4}),
          );
          root.add(unitCircle);

          // Principal Branch Highlighted Torus Arc
          let branchArc: THREE.Mesh | null = null;
          let lastMode = -1;

          const vecArrow = createVectorArrow3D(LAB_COLORS.terracottaBright, 0.055);
          root.add(vecArrow.group);

          const tipSphere = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 28, 22),
            createGlossyMaterial(LAB_COLORS.amberBright, {emissive: LAB_COLORS.amber, emissiveIntensity: 0.6}),
          );
          const tipRing = createGlowRing(LAB_COLORS.amberBright, 0.32);
          tipRing.rotation.x = 0;
          tipSphere.add(tipRing);
          const tipHit = new THREE.Mesh(
            new THREE.SphereGeometry(0.65, 12, 10),
            new THREE.MeshBasicMaterial({visible: false}),
          );
          tipSphere.add(tipHit);
          root.add(tipSphere);

          const handles: QuadraDraggableHandle[] = [
            {
              hitbox: tipHit,
              glowRing: tipRing,
              planeNormal: new THREE.Vector3(0, 0, 1),
              planePoint: new THREE.Vector3(0, 0, 0),
              onDragWorld: (pt, dCtx) => {
                const m = Math.round(dCtx.values.trigMode ?? 0);
                const ang = Math.atan2(pt.y, pt.x);
                const nextX = m === 1 ? Math.cos(ang) : m === 0 ? Math.sin(ang) : Math.tan(THREE.MathUtils.clamp(ang, -1.2, 1.2));
                const clampedX = snapToStep(nextX, -1, 1, 0.05);
                dCtx.onUpdateValue?.('xVal', clampedX);
                return pt.clone().normalize().multiplyScalar(1.75);
              },
            },
          ];

          return {
            handles,
            onFrame: ({values: v}) => {
              const m = Math.round(v.trigMode ?? 0);
              if (m !== lastMode) {
                lastMode = m;
                if (branchArc) {
                  branchArc.geometry.dispose();
                  root.remove(branchArc);
                }
                const arcGeo = new THREE.TorusGeometry(1.75, 0.075, 18, 64, Math.PI);
                branchArc = new THREE.Mesh(
                  arcGeo,
                  createGlossyMaterial(LAB_COLORS.sageBright, {emissive: LAB_COLORS.sage, emissiveIntensity: 0.45}),
                );
                branchArc.rotation.z = m === 1 ? 0 : -Math.PI / 2;
                root.add(branchArc);
              }
              const x = THREE.MathUtils.clamp(v.xVal ?? 0.5, -1, 1);
              const yRad = m === 0 ? Math.asin(x) : m === 1 ? Math.acos(x) : Math.atan(x);
              _vA.set(0, 0, 0);
              _vB.set(1.75 * Math.cos(yRad), 1.75 * Math.sin(yRad), 0);
              vecArrow.setEndpoints(_vA, _vB);
              tipSphere.position.copy(_vB);
            },
          };
        }

        case 'math-matrices': {
          // Reference 1x1 Unit Square Wireframe + Dynamic Extruded Transformed Parallelogram
          const refEdges = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 0.05)),
            new THREE.LineBasicMaterial({color: 0xcbc3b6}),
          );
          refEdges.position.set(0.5, 0.5, -0.05);
          root.add(refEdges);

          const iArrow = createVectorArrow3D(LAB_COLORS.terracottaBright, 0.045);
          const jArrow = createVectorArrow3D(LAB_COLORS.cobaltBright, 0.045);
          root.add(iArrow.group, jArrow.group);

          const paraMat = createGlassMaterial(LAB_COLORS.sageBright, 0.48);
          let paraMesh: THREE.Mesh | null = null;
          let lastSig = '';

          return {
            onFrame: ({values: v}) => {
              const a = v.a11 ?? 2;
              const b = v.a12 ?? 1;
              const c = v.a21 ?? 0;
              const d = v.a22 ?? 1.5;
              const det = a * d - b * c;
              const sig = `${a}-${b}-${c}-${d}`;

              _vA.set(0, 0, 0);
              _vB.set(a, c, 0);
              iArrow.setEndpoints(_vA, _vB);
              _vB.set(b, d, 0);
              jArrow.setEndpoints(_vA, _vB);

              if (sig !== lastSig) {
                lastSig = sig;
                if (paraMesh) {
                  paraMesh.geometry.dispose();
                  root.remove(paraMesh);
                }
                const shape = new THREE.Shape();
                shape.moveTo(0, 0);
                shape.lineTo(a, c);
                shape.lineTo(a + b, c + d);
                shape.lineTo(b, d);
                shape.closePath();
                paraMat.color.setHex(det >= 0 ? LAB_COLORS.sageBright : LAB_COLORS.terracottaBright);
                paraMesh = new THREE.Mesh(
                  new THREE.ExtrudeGeometry(shape, {depth: 0.14, bevelEnabled: false}),
                  paraMat,
                );
                root.add(paraMesh);
              }
            },
          };
        }

        case 'math-determinants': {
          // Draggable 3D Triangle Vertices forming Determinant Area Prism
          const triMat = createGlassMaterial(LAB_COLORS.sageBright, 0.52);
          let triMesh: THREE.Mesh | null = null;
          let lastSig = '';

          const p2Sphere = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 20, 14),
            createGlossyMaterial(LAB_COLORS.terracottaBright, {emissive: LAB_COLORS.terracotta, emissiveIntensity: 0.5}),
          );
          const p2Ring = createGlowRing(LAB_COLORS.amberBright, 0.32);
          p2Ring.rotation.x = 0;
          p2Sphere.add(p2Ring);
          const p2Hit = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), new THREE.MeshBasicMaterial({visible: false}));
          p2Sphere.add(p2Hit);

          const p3Sphere = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 20, 14),
            createGlossyMaterial(LAB_COLORS.cobaltBright, {emissive: LAB_COLORS.cobalt, emissiveIntensity: 0.5}),
          );
          const p3Ring = createGlowRing(LAB_COLORS.amberBright, 0.32);
          p3Ring.rotation.x = 0;
          p3Sphere.add(p3Ring);
          const p3Hit = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), new THREE.MeshBasicMaterial({visible: false}));
          p3Sphere.add(p3Hit);

          root.add(p2Sphere, p3Sphere);

          const handles: QuadraDraggableHandle[] = [
            {
              hitbox: p2Hit,
              glowRing: p2Ring,
              planeNormal: new THREE.Vector3(0, 0, 1),
              planePoint: new THREE.Vector3(0, 0, 0),
              onDragWorld: (pt, dCtx) => {
                const nx = snapToStep(pt.x / 0.5, -5, 5, 0.5);
                const ny = snapToStep(pt.y / 0.5, -5, 5, 0.5);
                dCtx.onUpdateValue?.('x2', nx);
                dCtx.onUpdateValue?.('y2', ny);
                _vC.set(nx * 0.5, ny * 0.5, 0);
                return _vC;
              },
            },
            {
              hitbox: p3Hit,
              glowRing: p3Ring,
              planeNormal: new THREE.Vector3(0, 0, 1),
              planePoint: new THREE.Vector3(0, 0, 0),
              onDragWorld: (pt, dCtx) => {
                const nx = snapToStep(pt.x / 0.5, -5, 5, 0.5);
                const ny = snapToStep(pt.y / 0.5, -5, 5, 0.5);
                dCtx.onUpdateValue?.('x3', nx);
                dCtx.onUpdateValue?.('y3', ny);
                _vC.set(nx * 0.5, ny * 0.5, 0);
                return _vC;
              },
            },
          ];

          return {
            handles,
            onFrame: ({values: v}) => {
              const x2 = v.x2 ?? 3;
              const y2 = v.y2 ?? 0;
              const x3 = v.x3 ?? 1;
              const y3 = v.y3 ?? 4;
              p2Sphere.position.set(x2 * 0.5, y2 * 0.5, 0);
              p3Sphere.position.set(x3 * 0.5, y3 * 0.5, 0);
              const sig = `${x2}-${y2}-${x3}-${y3}`;
              if (sig !== lastSig) {
                lastSig = sig;
                if (triMesh) {
                  triMesh.geometry.dispose();
                  root.remove(triMesh);
                }
                const area = 0.5 * Math.abs(x2 * y3 - x3 * y2);
                const shape = new THREE.Shape();
                shape.moveTo(0, 0);
                shape.lineTo(x2 * 0.5, y2 * 0.5);
                shape.lineTo(x3 * 0.5, y3 * 0.5);
                shape.closePath();
                triMat.color.setHex(area < 1e-3 ? LAB_COLORS.terracottaBright : LAB_COLORS.sageBright);
                triMesh = new THREE.Mesh(
                  new THREE.ExtrudeGeometry(shape, {depth: 0.16, bevelEnabled: false}),
                  triMat,
                );
                root.add(triMesh);
              }
            },
          };
        }

        case 'math-limits': {
          const leftMat = createGlossyMaterial(LAB_COLORS.cobaltBright, {emissive: LAB_COLORS.cobalt, emissiveIntensity: 0.35});
          const rightMat = createGlossyMaterial(LAB_COLORS.terracottaBright, {emissive: LAB_COLORS.terracotta, emissiveIntensity: 0.35});
          const leftSeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 20), leftMat);
          leftSeg.rotation.z = Math.PI / 2 - 0.25;
          leftSeg.position.set(-1.35, -0.35, 0);

          const rightSeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 20), rightMat);
          rightSeg.rotation.z = Math.PI / 2 - 0.25;
          rightSeg.position.set(1.35, 0.35, 0);

          const hollowDot = new THREE.Mesh(
            new THREE.TorusGeometry(0.14, 0.04, 16, 40),
            createGlossyMaterial(LAB_COLORS.cobaltBright),
          );
          const solidDot = new THREE.Mesh(
            new THREE.SphereGeometry(0.14, 24, 18),
            createGlossyMaterial(LAB_COLORS.terracottaBright),
          );
          root.add(leftSeg, rightSeg, hollowDot, solidDot);

          return {
            onFrame: ({dt, values: v}) => {
              const m = Math.round(v.mode ?? 0);
              const jump = m === 1 ? (v.jumpSize ?? 1.5) * 0.55 : 0;
              leftSeg.position.y = -0.35;
              rightSeg.position.y = THREE.MathUtils.damp(rightSeg.position.y, -0.35 + jump + 0.65, 12, dt);
              hollowDot.position.set(0, 0, 0);
              solidDot.position.y = THREE.MathUtils.damp(solidDot.position.y, jump, 12, dt);
              solidDot.visible = m === 1;
            },
          };
        }

        case 'math-derivatives': {
          // 3D Curve Tube + Draggable Bead Point + Rigid 3D Tangent & Normal Rods
          const curveMat = createGlossyMaterial(LAB_COLORS.cobaltBright, {
            emissive: LAB_COLORS.cobalt,
            emissiveIntensity: 0.35,
          });
          let curveMesh: THREE.Mesh | null = null;
          let lastCurveSig = '';

          const bead = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 28, 22),
            createGlossyMaterial(LAB_COLORS.sageBright, {emissive: LAB_COLORS.sage, emissiveIntensity: 0.7}),
          );
          const beadRing = createGlowRing(LAB_COLORS.amberBright, 0.34);
          beadRing.rotation.x = 0;
          bead.add(beadRing);
          const beadHit = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), new THREE.MeshBasicMaterial({visible: false}));
          bead.add(beadHit);

          const tangentRod = new THREE.Mesh(
            new THREE.CylinderGeometry(0.045, 0.045, 2.8, 20),
            createGlossyMaterial(LAB_COLORS.terracottaBright, {emissive: LAB_COLORS.terracotta, emissiveIntensity: 0.45}),
          );
          const normalRod = new THREE.Mesh(
            new THREE.CylinderGeometry(0.032, 0.032, 1.8, 20),
            createGlossyMaterial(LAB_COLORS.amberBright, {emissive: LAB_COLORS.amber, emissiveIntensity: 0.35}),
          );
          root.add(bead, tangentRod, normalRod);

          const handles: QuadraDraggableHandle[] = [
            {
              hitbox: beadHit,
              glowRing: beadRing,
              planeNormal: new THREE.Vector3(0, 0, 1),
              planePoint: new THREE.Vector3(0, 0, 0),
              onDragWorld: (pt, dCtx) => {
                const nx = snapToStep(pt.x, -2.5, 2.5, 0.1);
                dCtx.onUpdateValue?.('x0', nx);
                return new THREE.Vector3(nx, pt.y, 0);
              },
            },
          ];

          return {
            handles,
            onFrame: ({values: v}) => {
              const m = Math.round(v.curveType ?? 0);
              const a = v.paramA ?? 0.5;
              const x0 = v.x0 ?? 1.5;
              const f = (x: number) => (m === 0 ? a * x * x : m === 1 ? a * x * x * x : a * Math.sin(x) * 2);
              const df = (x: number) => (m === 0 ? 2 * a * x : m === 1 ? 3 * a * x * x : 2 * a * Math.cos(x));

              const sig = `${m}-${a}`;
              if (sig !== lastCurveSig) {
                lastCurveSig = sig;
                if (curveMesh) {
                  curveMesh.geometry.dispose();
                  root.remove(curveMesh);
                }
                const pts: THREE.Vector3[] = [];
                for (let i = 0; i <= 40; i++) {
                  const x = -2.8 + (i / 40) * 5.6;
                  pts.push(new THREE.Vector3(x, THREE.MathUtils.clamp(f(x) * 0.45 - 0.5, -1.6, 1.8), 0));
                }
                curveMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.055, 16, false), curveMat);
                root.add(curveMesh);
              }

              const y0 = THREE.MathUtils.clamp(f(x0) * 0.45 - 0.5, -1.6, 1.8);
              const slope = df(x0) * 0.45;
              const ang = Math.atan(slope);
              bead.position.set(x0, y0, 0);
              tangentRod.position.set(x0, y0, 0);
              tangentRod.rotation.z = ang + Math.PI / 2;
              normalRod.position.set(x0, y0, 0);
              normalRod.rotation.z = ang;
            },
          };
        }

        case 'math-integrals': {
          const barsGroup = new THREE.Group();
          root.add(barsGroup);
          let lastSig = '';
          const barMat = createGlassMaterial(LAB_COLORS.sageBright, 0.58);

          return {
            onFrame: ({values: v}) => {
              const m = Math.round(v.fnMode ?? 0);
              const a = Math.min(v.aLim ?? 0, v.bLim ?? 2);
              const b = Math.max(v.aLim ?? 0, v.bLim ?? 2);
              const n = Math.min(32, Math.max(1, Math.round(v.rectsN ?? 8)));
              const sig = `${m}-${a}-${b}-${n}`;
              if (sig === lastSig) return;
              lastSig = sig;

              while (barsGroup.children.length > 0) {
                const ch = barsGroup.children[0] as THREE.Mesh;
                ch.geometry.dispose();
                barsGroup.remove(ch);
              }
              const f = (x: number) => (m === 0 ? x * x : m === 1 ? x + 1 : Math.sin(x) + 1.5);
              const dx = Math.max(0.05, (b - a) / n);
              for (let i = 0; i < n; i++) {
                const mid = a + (i + 0.5) * dx;
                const h = Math.max(0.08, f(mid) * 0.35);
                const box = new THREE.Mesh(
                  new THREE.BoxGeometry(Math.max(0.06, dx * 0.9 - 0.02), h, 0.75),
                  barMat,
                );
                box.position.set((mid - 1.5) * 1.15, -1.2 + h * 0.5, 0);
                barsGroup.add(box);
              }
            },
          };
        }

        case 'math-area-between-curves': {
          const lensGroup = new THREE.Group();
          root.add(lensGroup);
          const lensMat = createGlassMaterial(LAB_COLORS.sageBright, 0.52);
          let lastSig = '';

          return {
            onFrame: ({values: v}) => {
              const a = v.paraA ?? 1;
              const m = v.lineM ?? 2;
              const sig = `${a}-${m}`;
              if (sig === lastSig) return;
              lastSig = sig;

              while (lensGroup.children.length > 0) {
                const ch = lensGroup.children[0] as THREE.Mesh;
                ch.geometry.dispose();
                lensGroup.remove(ch);
              }
              const xInt = Math.max(0.2, m / Math.max(0.1, a));
              const yInt = Math.max(0.2, m * xInt);
              const sx = 3.2 / xInt;
              const sy = 2.2 / yInt;
              const shape = new THREE.Shape();
              shape.moveTo(-1.6, -1.1);
              for (let i = 1; i <= 20; i++) {
                const x = (xInt * i) / 20;
                shape.lineTo(-1.6 + x * sx, -1.1 + m * x * sy);
              }
              for (let i = 20; i >= 0; i--) {
                const x = (xInt * i) / 20;
                shape.lineTo(-1.6 + x * sx, -1.1 + a * x * x * sy);
              }
              shape.closePath();
              lensGroup.add(
                new THREE.Mesh(
                  new THREE.ExtrudeGeometry(shape, {depth: 0.25, bevelEnabled: false}),
                  lensMat,
                ),
              );
            },
          };
        }

        case 'math-diff-eq': {
          // 3D Vector Slope Field Grid + Glowing Particular Solution Tube
          const rodGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.36, 8);
          const rodMat = createGlossyMaterial(0x9c9387, {roughness: 0.45});
          const slopeRods: {mesh: THREE.Mesh; gx: number; gy: number}[] = [];
          for (let gx = -3; gx <= 3; gx++) {
            for (let gy = 0; gy <= 3; gy++) {
              const mesh = new THREE.Mesh(rodGeo, rodMat);
              mesh.position.set(gx * 0.78, gy * 0.68 - 1.1, 0);
              slopeRods.push({mesh, gx, gy: gy + 0.5});
              root.add(mesh);
            }
          }

          let solMesh: THREE.Mesh | null = null;
          let lastSig = '';
          const solMat = createGlossyMaterial(LAB_COLORS.terracottaBright, {
            emissive: LAB_COLORS.terracotta,
            emissiveIntensity: 0.45,
          });

          return {
            onFrame: ({values: v}) => {
              const m = Math.round(v.odeMode ?? 0);
              const k = v.paramK ?? 1;
              const y0 = v.y0 ?? 1.5;
              const sig = `${m}-${k}-${y0}`;
              if (sig === lastSig) return;
              lastSig = sig;

              const slopeAt = (x: number, y: number) => (m === 0 ? k * x : m === 1 ? k * y : -x / Math.max(0.2, y));
              slopeRods.forEach(({mesh, gx, gy}) => {
                mesh.rotation.z = Math.atan(slopeAt(gx, gy)) + Math.PI / 2;
              });

              if (solMesh) {
                solMesh.geometry.dispose();
                root.remove(solMesh);
              }
              const pts: THREE.Vector3[] = [];
              for (let i = 0; i <= 32; i++) {
                const x = -2.4 + (i / 32) * 4.8;
                const y =
                  m === 0
                    ? 0.5 * k * x * x + y0
                    : m === 1
                      ? y0 * Math.exp(THREE.MathUtils.clamp(k * x, -3, 2.2))
                      : Math.sqrt(Math.max(0.05, y0 * y0 - x * x));
                pts.push(new THREE.Vector3(x * 0.9, THREE.MathUtils.clamp(y * 0.65 - 1.1, -1.4, 1.8), 0.12));
              }
              solMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.06, 10, false), solMat);
              root.add(solMesh);
            },
          };
        }

        case 'math-vectors': {
          root.add(createAxesHelper3D(2.8));
          const aArrow = createVectorArrow3D(LAB_COLORS.terracottaBright, 0.055);
          const bArrow = createVectorArrow3D(LAB_COLORS.cobaltBright, 0.055);
          const crossArrow = createVectorArrow3D(LAB_COLORS.sageBright, 0.06);
          root.add(aArrow.group, bArrow.group, crossArrow.group);

          const aTipHit = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), new THREE.MeshBasicMaterial({visible: false}));
          const aTipRing = createGlowRing(LAB_COLORS.amberBright, 0.34);
          aTipHit.add(aTipRing);
          root.add(aTipHit);

          const handles: QuadraDraggableHandle[] = [
            {
              hitbox: aTipHit,
              glowRing: aTipRing,
              planeNormal: new THREE.Vector3(0, 1, 0),
              planePoint: new THREE.Vector3(0, 0, 0),
              onDragWorld: (pt, dCtx) => {
                const ax = snapToStep(pt.x / 0.5, -5, 5, 0.5);
                const ay = snapToStep(-pt.z / 0.5, -5, 5, 0.5);
                dCtx.onUpdateValue?.('ax', ax);
                dCtx.onUpdateValue?.('ay', ay);
                _vC.set(ax * 0.5, 0, -ay * 0.5);
                return _vC;
              },
            },
          ];

          return {
            handles,
            onFrame: ({values: v}) => {
              const ax = v.ax ?? 4;
              const ay = v.ay ?? 1;
              const bx = v.bx ?? 2;
              const by = v.by ?? 4;
              const sc = 0.5;
              _vA.set(0, 0, 0);
              _vB.set(ax * sc, 0, -ay * sc);
              aArrow.setEndpoints(_vA, _vB);
              aTipHit.position.copy(_vB);

              _vB.set(bx * sc, 0, -by * sc);
              bArrow.setEndpoints(_vA, _vB);

              const crossZ = (ax * by - ay * bx) * 0.16;
              _vB.set(0, THREE.MathUtils.clamp(crossZ, -2.5, 2.5), 0);
              crossArrow.setEndpoints(_vA, _vB);
            },
          };
        }

        case 'math-3d-geometry': {
          root.add(createAxesHelper3D(2.9));
          const wireSphere = new THREE.Mesh(
            new THREE.SphereGeometry(2.1, 20, 14),
            new THREE.MeshBasicMaterial({color: 0x686058, wireframe: true, transparent: true, opacity: 0.25}),
          );
          root.add(wireSphere);
          const dirArrow = createVectorArrow3D(LAB_COLORS.terracottaBright, 0.065);
          root.add(dirArrow.group);

          return {
            onFrame: ({values: v}) => {
              const dx = v.dx ?? 1;
              const dy = v.dy ?? 2;
              const dz = v.dz ?? 2;
              const mag = Math.hypot(dx, dy, dz) || 1;
              _vA.set(0, 0, 0);
              _vB.set((dx / mag) * 2.1, (dy / mag) * 2.1, (dz / mag) * 2.1);
              dirArrow.setEndpoints(_vA, _vB);
            },
          };
        }

        case 'math-lpp': {
          const polyGroup = new THREE.Group();
          root.add(polyGroup);
          const polyMat = createGlassMaterial(LAB_COLORS.sageBright, 0.55);
          let lastSig = '';

          return {
            onFrame: ({values: v}) => {
              const r1 = v.rhs1 ?? 8;
              const r2 = v.rhs2 ?? 12;
              const sig = `${r1}-${r2}`;
              if (sig === lastSig) return;
              lastSig = sig;

              while (polyGroup.children.length > 0) {
                const ch = polyGroup.children[0] as THREE.Mesh;
                ch.geometry.dispose();
                polyGroup.remove(ch);
              }
              const xInt = Math.max(0, (2 * r2 - r1) / 5);
              const yInt = Math.max(0, (3 * r1 - r2) / 5);
              const sc = 0.32;
              const shape = new THREE.Shape();
              shape.moveTo(0, 0);
              shape.lineTo(Math.min(r1, r2 / 3) * sc, 0);
              shape.lineTo(xInt * sc, yInt * sc);
              shape.lineTo(0, Math.min(r1 / 2, r2) * sc);
              shape.closePath();

              const mesh = new THREE.Mesh(
                new THREE.ExtrudeGeometry(shape, {depth: 0.35, bevelEnabled: false}),
                polyMat,
              );
              mesh.position.set(-1.2, -1.0, -0.15);
              polyGroup.add(mesh);
            },
          };
        }

        case 'math-probability': {
          // 3D Bayes Probability Prior/Posterior Flow Pipes & Chamber Gauge
          const e1Pipe = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.14, 2.2, 28),
            createGlossyMaterial(LAB_COLORS.sageBright, {emissive: LAB_COLORS.sage, emissiveIntensity: 0.3}),
          );
          e1Pipe.rotation.z = Math.PI / 2 - 0.35;
          e1Pipe.position.set(-1.1, 0.55, 0);

          const e2Pipe = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.14, 2.2, 28),
            createGlossyMaterial(0x787066),
          );
          e2Pipe.rotation.z = Math.PI / 2 + 0.35;
          e2Pipe.position.set(-1.1, -0.55, 0);

          const postCol = new THREE.Mesh(
            new THREE.CylinderGeometry(0.62, 0.62, 2.2, 44),
            createGlossyMaterial(LAB_COLORS.terracottaBright, {emissive: LAB_COLORS.terracotta, emissiveIntensity: 0.4}),
          );
          postCol.position.set(1.65, -0.1, 0);
          root.add(e1Pipe, e2Pipe, postCol);

          return {
            onFrame: ({dt, values: v}) => {
              const prior = (v.priorPct ?? 5) / 100;
              const sens = (v.sensPct ?? 96) / 100;
              const fp = (v.fpPct ?? 4) / 100;
              const pA = prior * sens + (1 - prior) * fp;
              const post = pA > 0 ? (prior * sens) / pA : 0;

              const targetR1 = 0.4 + prior * 2.2;
              const r1 = THREE.MathUtils.damp(e1Pipe.scale.x, targetR1, 12, dt);
              e1Pipe.scale.set(r1, 1, r1);
              const nextPost = THREE.MathUtils.damp(postCol.scale.y, Math.max(0.12, post), 12, dt);
              postCol.scale.y = nextPost;
              postCol.position.y = -1.2 + nextPost * 1.1;
            },
          };
        }

        default:
          return {onFrame: () => {}};
      }
    },
    [spec.engine],
  );

  const hintMap: Partial<Record<string, string>> = {
    'math-inverse-trig': 'Drag vector tip on unit circle · Pinch to zoom',
    'math-determinants': 'Drag triangle vertices to deform area · Watch Δ = 0',
    'math-derivatives': 'Drag bead along 3D curve · Watch tangent & normal rods',
    'math-vectors': 'Drag red vector a tip · Watch cross product a × b height',
  };

  return (
    <Quadra3DCanvas
      sceneKey={spec.id}
      values={values}
      isPlaying={isPlaying}
      releaseSignal={releaseSignal}
      onUpdateValue={onUpdateValue}
      stageHint={hintMap[spec.engine]}
      setupScene={setupScene}
    />
  );
}
