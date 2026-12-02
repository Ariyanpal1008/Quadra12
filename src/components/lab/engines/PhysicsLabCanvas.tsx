import {useCallback} from 'react';
import * as THREE from 'three';
import {SimulationSpec} from '../../../data/simulations/types';
import {
  Quadra3DCanvas,
  Quadra3DSceneController,
  Quadra3DSetupContext,
  QuadraDraggableHandle,
} from '../Quadra3DCanvas';
import {
  LAB_COLORS,
  VectorArrow3D,
  createBarMagnet,
  createGlassMaterial,
  createGlossyMaterial,
  createGlowRing,
  createLabelSprite,
  createSolenoidCoil,
  createVectorArrow3D,
  wavelengthToColorNum,
} from './threeHelpers';

export interface LabStageProps {
  spec: SimulationSpec;
  values: Record<string, number>;
  isPlaying: boolean;
  releaseSignal?: number;
  onUpdateValue?: (varId: string, nextVal: number) => void;
}

const K_COULOMB = 8.9875517923e9; // Exact N·m²/C²
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _tmpColor = new THREE.Color();

function snapToStep(val: number, min: number, max: number, step = 0.01): number {
  const clamped = Math.max(min, Math.min(max, val));
  return Number((Math.round(clamped / step) * step).toFixed(4));
}

export function PhysicsLabCanvas({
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
        case 'physics-electrostatics': {
          // Track bench rail
          const rail = new THREE.Mesh(
            new THREE.BoxGeometry(7.2, 0.08, 0.36),
            createGlossyMaterial(0x3a332d, {metalness: 0.45, roughness: 0.4}),
          );
          rail.position.y = -0.75;
          rail.receiveShadow = true;
          root.add(rail);

          const matQ1 = createGlossyMaterial(LAB_COLORS.terracotta, {
            emissive: LAB_COLORS.terracotta,
            emissiveIntensity: 0.35,
            roughness: 0.22,
          });
          const matQ2 = createGlossyMaterial(LAB_COLORS.cobalt, {
            emissive: LAB_COLORS.cobalt,
            emissiveIntensity: 0.35,
            roughness: 0.22,
          });
          const q1Sphere = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), matQ1);
          const q2Sphere = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), matQ2);
          q1Sphere.castShadow = true;
          q2Sphere.castShadow = true;
          root.add(q1Sphere, q2Sphere);

          const lblQ1 = createLabelSprite('q₁', {scale: 0.0085});
          const lblQ2 = createLabelSprite('q₂ (Drag)', {scale: 0.0085});
          root.add(lblQ1, lblQ2);

          // Probe sphere + generous hitbox
          const probeSphere = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 24, 18),
            createGlossyMaterial(LAB_COLORS.sageBright, {
              emissive: LAB_COLORS.sage,
              emissiveIntensity: 0.55,
              roughness: 0.18,
            }),
          );
          probeSphere.castShadow = true;
          const probeRing = createGlowRing(LAB_COLORS.sageBright, 0.36);
          probeSphere.add(probeRing);

          const probeHitbox = new THREE.Mesh(
            new THREE.SphereGeometry(0.68, 12, 10),
            new THREE.MeshBasicMaterial({visible: false}),
          );
          probeSphere.add(probeHitbox);
          root.add(probeSphere);

          // Separation drag hitbox on q2
          const q2Ring = createGlowRing(LAB_COLORS.amberBright, 0.58);
          q2Sphere.add(q2Ring);
          const q2Hitbox = new THREE.Mesh(
            new THREE.SphereGeometry(0.75, 12, 10),
            new THREE.MeshBasicMaterial({visible: false}),
          );
          q2Sphere.add(q2Hitbox);

          // Resultant E-field arrow at probe & F12 arrow at q2
          const eArrow = createVectorArrow3D(LAB_COLORS.amberBright, 0.045);
          const fArrow = createVectorArrow3D(LAB_COLORS.terracottaBright, 0.05);
          root.add(eArrow.group, fArrow.group);

          // Dynamic flux field arcs (pre-allocated line objects)
          const fluxLines: THREE.Line[] = [];
          const fluxMat = new THREE.LineBasicMaterial({
            color: 0xe6b84c,
            transparent: true,
            opacity: 0.45,
          });
          for (let i = 0; i < 10; i++) {
            const pts = Array.from({length: 25}, () => new THREE.Vector3());
            const geo = new THREE.BufferGeometry().setFromPoints(pts);
            const line = new THREE.Line(geo, fluxMat);
            fluxLines.push(line);
            root.add(line);
          }

          let dynActive = false;
          let dynVel = 0;
          let dynR = ctx.values.r ?? 0.3;
          let lastStateR = dynR;

          const handles: QuadraDraggableHandle[] = [
            {
              hitbox: probeHitbox,
              glowRing: probeRing,
              planeNormal: new THREE.Vector3(0, 0, 1),
              planePoint: new THREE.Vector3(0, 0.35, 0),
              onDragWorld: (pt, dCtx) => {
                const clampedX = Math.max(-2.7, Math.min(2.7, pt.x));
                const nextProbeM = snapToStep((clampedX / 2.7) * 0.6, -0.6, 0.6, 0.02);
                dCtx.onUpdateValue?.('probeX', nextProbeM);
                _vC.set(clampedX, 0.35, 0);
                return _vC;
              },
            },
            {
              hitbox: q2Hitbox,
              glowRing: q2Ring,
              planeNormal: new THREE.Vector3(0, 0, 1),
              planePoint: new THREE.Vector3(0, 0, 0),
              onDragWorld: (pt, dCtx) => {
                dynActive = false;
                const halfSep = Math.max(0.25, Math.min(2.8, Math.abs(pt.x)));
                const nextR = snapToStep(halfSep / 2.8, 0.05, 1.0, 0.01);
                dynR = nextR;
                lastStateR = nextR;
                dCtx.onUpdateValue?.('r', nextR);
                _vC.set(halfSep, 0, 0);
                return _vC;
              },
            },
          ];

          return {
            handles,
            onFrame: ({dt, elapsed, values: v, releasedThisFrame, onUpdateValue: upd}) => {
              const q1 = v.q1 ?? 4;
              const q2 = v.q2 ?? -4;
              if (Math.abs((v.r ?? 0.3) - lastStateR) > 0.005) {
                dynR = v.r ?? 0.3;
                lastStateR = dynR;
                dynActive = false;
              }
              if (releasedThisFrame) {
                dynActive = true;
                dynVel = 0;
                dynR = v.r ?? 0.3;
              }

              // Real Coulomb dt integration when released!
              if (dynActive && Math.abs(q1 * q2) > 0.01) {
                const forceMag = (K_COULOMB * Math.abs(q1 * 1e-6 * q2 * 1e-6)) / Math.max(0.004, dynR * dynR);
                const sign = q1 * q2 > 0 ? 1 : -1;
                const accel = sign * Math.min(2.4, forceMag * 0.035);
                dynVel = (dynVel + accel * dt) * Math.exp(-1.4 * dt);
                dynR = Math.max(0.06, Math.min(0.98, dynR + dynVel * dt));
                lastStateR = snapToStep(dynR, 0.05, 1.0, 0.01);
                upd?.('r', lastStateR);
                if (dynR <= 0.065 || dynR >= 0.975) {
                  dynActive = false;
                }
              }

              const halfX = Math.max(0.28, dynR * 2.8);
              q1Sphere.position.set(-halfX, 0, 0);
              q2Sphere.position.set(halfX, 0, 0);
              lblQ1.position.set(-halfX, -0.7, 0.25);
              lblQ2.position.set(halfX, -0.7, 0.25);

              const col1 = q1 > 0 ? LAB_COLORS.terracottaBright : q1 < 0 ? LAB_COLORS.cobaltBright : LAB_COLORS.slate;
              const col2 = q2 > 0 ? LAB_COLORS.terracottaBright : q2 < 0 ? LAB_COLORS.cobaltBright : LAB_COLORS.slate;
              matQ1.color.setHex(col1);
              matQ1.emissive.setHex(col1);
              matQ2.color.setHex(col2);
              matQ2.emissive.setHex(col2);

              const s1 = 0.8 + Math.min(0.55, Math.abs(q1) * 0.05);
              const s2 = 0.8 + Math.min(0.55, Math.abs(q2) * 0.05);
              q1Sphere.scale.setScalar(s1);
              q2Sphere.scale.setScalar(s2);

              // Probe physics field calculation E = k*q / r^2
              const probeWorldX = ((v.probeX ?? 0) / 0.6) * 2.7;
              probeSphere.position.set(probeWorldX, 0.35 + Math.sin(elapsed * 2.2) * 0.03, 0);
              const r1m = (v.probeX ?? 0) - -dynR * 0.5;
              const r2m = (v.probeX ?? 0) - dynR * 0.5;
              const e1 =
                Math.abs(r1m) > 0.02
                  ? ((K_COULOMB * q1 * 1e-6) / (r1m * r1m)) * Math.sign(r1m)
                  : 0;
              const e2 =
                Math.abs(r2m) > 0.02
                  ? ((K_COULOMB * q2 * 1e-6) / (r2m * r2m)) * Math.sign(r2m)
                  : 0;
              const eNet = e1 + e2;
              const eDir = Math.sign(eNet);
              const eLen = Math.min(1.8, Math.log10(1 + Math.abs(eNet) * 1e-4) * 0.72);
              _vA.set(probeWorldX, 0.35, 0);
              _vB.set(probeWorldX + eDir * eLen, 0.35, 0);
              eArrow.setEndpoints(_vA, _vB);

              // Force vector on q2
              const fSign = q1 * q2 >= 0 ? 1 : -1;
              const fNewton = (K_COULOMB * Math.abs(q1 * 1e-6 * q2 * 1e-6)) / Math.max(0.0025, dynR * dynR);
              const fLen = Math.min(1.6, Math.max(0.18, Math.log10(1 + fNewton) * 0.75));
              _vA.set(halfX, 0, 0);
              _vB.set(halfX + fSign * fLen, 0, 0);
              fArrow.setEndpoints(_vA, _vB);

              // Update 3D dipole / radial flux arcs
              const isOpposite = q1 * q2 < 0;
              for (let i = 0; i < fluxLines.length; i++) {
                const posAttr = fluxLines[i].geometry.attributes.position as THREE.BufferAttribute;
                const ringAngle = (i / fluxLines.length) * Math.PI * 2 + elapsed * 0.15;
                const arcAmp = 0.65 + (i % 3) * 0.42;
                const ny = Math.sin(ringAngle) * arcAmp;
                const nz = Math.cos(ringAngle) * arcAmp;
                for (let j = 0; j <= 24; j++) {
                  const t = j / 24;
                  if (isOpposite) {
                    const x = THREE.MathUtils.lerp(-halfX, halfX, t);
                    const bell = Math.sin(t * Math.PI);
                    posAttr.setXYZ(j, x, ny * bell, nz * bell);
                  } else {
                    const x = -halfX - t * 1.4 * Math.sign(q1 || 1);
                    posAttr.setXYZ(j, x, ny * t * 1.3, nz * t * 1.3);
                  }
                }
                posAttr.needsUpdate = true;
              }
            },
          };
        }

        case 'physics-capacitor': {
          const topPlate = new THREE.Mesh(
            new THREE.BoxGeometry(3.6, 0.16, 2.2),
            createGlossyMaterial(LAB_COLORS.terracotta, {metalness: 0.45, roughness: 0.28}),
          );
          const botPlate = new THREE.Mesh(
            new THREE.BoxGeometry(3.6, 0.16, 2.2),
            createGlossyMaterial(LAB_COLORS.cobalt, {metalness: 0.45, roughness: 0.28}),
          );
          topPlate.castShadow = true;
          botPlate.castShadow = true;
          root.add(topPlate, botPlate);

          const topRing = createGlowRing(LAB_COLORS.amberBright, 0.55);
          topRing.position.set(1.9, 0, 0);
          topPlate.add(topRing);
          const topHitbox = new THREE.Mesh(
            new THREE.BoxGeometry(4.2, 0.9, 2.8),
            new THREE.MeshBasicMaterial({visible: false}),
          );
          topPlate.add(topHitbox);

          const dielMesh = new THREE.Mesh(
            new THREE.BoxGeometry(3.4, 1, 2.05),
            createGlassMaterial(0xe6b84c, 0.34),
          );
          root.add(dielMesh);

          const arrows: VectorArrow3D[] = [];
          for (let ix = -1; ix <= 1; ix++) {
            for (let iz = -0.6; iz <= 0.61; iz += 1.2) {
              const arr = createVectorArrow3D(LAB_COLORS.sageBright, 0.035);
              arr.group.userData = {ix: ix * 1.1, iz};
              arrows.push(arr);
              root.add(arr.group);
            }
          }

          const handles: QuadraDraggableHandle[] = [
            {
              hitbox: topHitbox,
              glowRing: topRing,
              planeNormal: new THREE.Vector3(0, 0, 1),
              planePoint: new THREE.Vector3(0, 0.6, 0),
              onDragWorld: (pt, dCtx) => {
                const halfGap = Math.max(0.28, Math.min(1.65, pt.y));
                const nextMm = snapToStep(halfGap * 7.2, 0.5, 12, 0.5);
                dCtx.onUpdateValue?.('distMm', nextMm);
                _vC.set(0, halfGap, 0);
                return _vC;
              },
            },
          ];

          return {
            handles,
            onFrame: ({elapsed, values: v}) => {
              const areaScale = Math.max(0.65, Math.min(1.35, 0.65 + ((v.areaCm2 ?? 100) / 500) * 0.7));
              const gap = Math.max(0.38, Math.min(2.4, (v.distMm ?? 2) * 0.22));
              const halfG = gap * 0.5;

              topPlate.position.y = halfG;
              botPlate.position.y = -halfG;
              topPlate.scale.set(areaScale, 1, areaScale);
              botPlate.scale.set(areaScale, 1, areaScale);

              const hasDiel = (v.dielectricK ?? 1) > 1.05;
              dielMesh.visible = hasDiel;
              dielMesh.scale.set(areaScale, Math.max(0.18, gap - 0.22), areaScale);

              const volt = v.voltage ?? 12;
              const pulse = 1 + Math.sin(elapsed * 3) * 0.04;
              arrows.forEach((arr) => {
                if (volt <= 0.1) {
                  arr.group.visible = false;
                  return;
                }
                const {ix, iz} = arr.group.userData as {ix: number; iz: number};
                _vA.set(ix * areaScale, halfG - 0.14, iz * areaScale);
                _vB.set(ix * areaScale, -halfG + 0.14 * pulse, iz * areaScale);
                arr.setEndpoints(_vA, _vB);
              });
            },
          };
        }

        case 'physics-circuit': {
          // Wooden/Slate Lab Bench Board
          const board = new THREE.Mesh(
            new THREE.BoxGeometry(5.6, 0.16, 3.4),
            createGlossyMaterial(0x2a2521, {roughness: 0.7, metalness: 0.1}),
          );
          board.position.y = -0.3;
          board.receiveShadow = true;
          root.add(board);

          // Copper Circuit Bus Loop
          const wireMat = createGlossyMaterial(LAB_COLORS.copper, {metalness: 0.75, roughness: 0.22});
          const loopPts = [
            new THREE.Vector3(-2.1, -0.05, -1.1),
            new THREE.Vector3(2.1, -0.05, -1.1),
            new THREE.Vector3(2.1, -0.05, 1.1),
            new THREE.Vector3(-2.1, -0.05, 1.1),
            new THREE.Vector3(-2.1, -0.05, -1.1),
          ];
          const wireGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loopPts, false, 'catmullrom', 0.08), 80, 0.045, 16, false);
          root.add(new THREE.Mesh(wireGeo, wireMat));

          // Cylindrical Battery Cell on Left
          const battery = new THREE.Mesh(
            new THREE.CylinderGeometry(0.28, 0.28, 1.1, 32),
            createGlossyMaterial(LAB_COLORS.terracotta, {metalness: 0.28, roughness: 0.3}),
          );
          battery.rotation.x = Math.PI / 2;
          battery.position.set(-2.1, 0.15, 0);
          battery.castShadow = true;
          root.add(battery);

          // Knife Switch Lever (rotates cleanly on toggle!)
          const switchPivot = new THREE.Group();
          switchPivot.position.set(-0.6, 0.05, -1.1);
          const lever = new THREE.Mesh(
            new THREE.BoxGeometry(0.95, 0.07, 0.12),
            createGlossyMaterial(LAB_COLORS.gold, {metalness: 0.8, roughness: 0.2}),
          );
          lever.position.x = 0.45;
          switchPivot.add(lever);
          root.add(switchPivot);

          // Glowing Resistors R1 & R2
          const r1Mat = createGlossyMaterial(LAB_COLORS.amber, {
            emissive: LAB_COLORS.terracottaBright,
            emissiveIntensity: 0.1,
            roughness: 0.35,
          });
          const r1Mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.95, 28), r1Mat);
          r1Mesh.rotation.z = Math.PI / 2;
          r1Mesh.position.set(1.0, 0.12, 1.1);
          r1Mesh.castShadow = true;

          const r2Mat = createGlossyMaterial(LAB_COLORS.sage, {
            emissive: LAB_COLORS.sageBright,
            emissiveIntensity: 0.1,
            roughness: 0.35,
          });
          const r2Mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.9, 28), r2Mat);
          r2Mesh.rotation.z = Math.PI / 2;
          r2Mesh.position.set(-0.5, 0.12, 1.1);
          r2Mesh.castShadow = true;
          root.add(r1Mesh, r2Mesh);

          // Analog 3D Ammeter Dial
          const dial = new THREE.Mesh(
            new THREE.CylinderGeometry(0.45, 0.45, 0.12, 48),
            createGlossyMaterial(0xfaf8f3, {roughness: 0.3}),
          );
          dial.rotation.x = Math.PI / 2 - 0.5;
          dial.position.set(1.0, 0.45, -1.1);
          const needlePivot = new THREE.Group();
          needlePivot.position.set(0, 0.08, 0);
          const needle = new THREE.Mesh(
            new THREE.BoxGeometry(0.03, 0.03, 0.34),
            createGlossyMaterial(LAB_COLORS.terracottaBright),
          );
          needle.position.z = -0.14;
          needlePivot.add(needle);
          dial.add(needlePivot);
          root.add(dial);

          // Drifting Electron Spheres
          const electrons: THREE.Mesh[] = [];
          const eGeo = new THREE.SphereGeometry(0.09, 20, 16);
          const eMat = createGlossyMaterial(LAB_COLORS.cyan, {
            emissive: LAB_COLORS.cyan,
            emissiveIntensity: 0.75,
          });
          for (let i = 0; i < 12; i++) {
            const m = new THREE.Mesh(eGeo, eMat);
            electrons.push(m);
            root.add(m);
          }

          let driftPhase = 0;
          let switchAngle = 0;

          return {
            onFrame: ({dt, values: v, isPlaying: playing}) => {
              const mode = Math.round(v.mode ?? 0);
              const isClosed = Math.round(v.switchOn ?? 1) === 1;
              const r1 = v.r1 ?? 10;
              const r2 = v.r2 ?? 20;
              const V = v.voltage ?? 12;
              const rEq = mode === 1 ? r1 + r2 : mode === 2 ? (r1 * r2) / Math.max(0.1, r1 + r2) : r1;
              const I = isClosed ? V / Math.max(0.1, rEq) : 0;

              r2Mesh.visible = mode !== 0;
              r2Mesh.position.set(mode === 2 ? 2.1 : -0.5, 0.12, mode === 2 ? 0 : 1.1);
              r2Mesh.rotation.set(0, mode === 2 ? Math.PI / 2 : 0, Math.PI / 2);

              const goalSwitch = isClosed ? 0 : 0.75;
              switchAngle = THREE.MathUtils.damp(switchAngle, goalSwitch, 12, dt);
              switchPivot.rotation.z = switchAngle;

              const glow = isClosed ? Math.min(1.6, 0.1 + I * 0.28) : 0.03;
              r1Mat.emissiveIntensity = glow;
              r2Mat.emissiveIntensity = glow;

              const targetNeedle = THREE.MathUtils.clamp(-1.1 + (I / 3) * 2.2, -1.1, 1.1);
              needlePivot.rotation.y = THREE.MathUtils.damp(needlePivot.rotation.y, -targetNeedle, 8, dt);

              if (playing && isClosed && I > 0.001) {
                driftPhase = (driftPhase + dt * Math.min(1.2, I * 0.18)) % 1;
              }
              electrons.forEach((el, idx) => {
                el.visible = isClosed && I > 0.001;
                const u = (driftPhase + idx / electrons.length) % 1;
                if (u < 0.25) {
                  const s = u / 0.25;
                  el.position.set(-2.1 + s * 4.2, -0.05, -1.1);
                } else if (u < 0.5) {
                  const s = (u - 0.25) / 0.25;
                  el.position.set(2.1, -0.05, -1.1 + s * 2.2);
                } else if (u < 0.75) {
                  const s = (u - 0.5) / 0.25;
                  el.position.set(2.1 - s * 4.2, -0.05, 1.1);
                } else {
                  const s = (u - 0.75) / 0.25;
                  el.position.set(-2.1, -0.05, 1.1 - s * 2.2);
                }
              });
            },
          };
        }

        case 'physics-lorentz': {
          // Uniform B-field arrows pointing along +Y (vertical upward)
          for (let ix = -2; ix <= 2; ix += 2) {
            for (let iz = -2; iz <= 2; iz += 2) {
              const arr = createVectorArrow3D(LAB_COLORS.cobaltBright, 0.025);
              _vA.set(ix, -1.35, iz);
              _vB.set(ix, 1.35, iz);
              arr.setEndpoints(_vA, _vB);
              root.add(arr.group);
            }
          }

          const orbitRing = new THREE.Mesh(
            new THREE.TorusGeometry(1.4, 0.025, 16, 84),
            new THREE.MeshBasicMaterial({color: 0xe6b84c, transparent: true, opacity: 0.45}),
          );
          orbitRing.rotation.x = Math.PI / 2;
          root.add(orbitRing);

          const particle = new THREE.Mesh(
            new THREE.SphereGeometry(0.2, 32, 24),
            createGlossyMaterial(LAB_COLORS.terracottaBright, {
              emissive: LAB_COLORS.terracotta,
              emissiveIntensity: 0.8,
            }),
          );
          particle.castShadow = true;
          root.add(particle);

          const velArrow = createVectorArrow3D(LAB_COLORS.sageBright, 0.036);
          const forceArrow = createVectorArrow3D(LAB_COLORS.amberBright, 0.036);
          root.add(velArrow.group, forceArrow.group);

          // Numerical Boris/RK2 velocity integration state
          const pos = new THREE.Vector3(1.4, 0, 0);
          const vel = new THREE.Vector3(0, 0, 1.8);
          let lastAngle = ctx.values.angleDeg ?? 90;

          const resetParticle = (v: Record<string, number>) => {
            const b = Math.max(0.2, v.bField ?? 0.5);
            const speed = Math.max(0.5, (v.velocity ?? 4) * 0.45);
            const ang = ((v.angleDeg ?? 90) * Math.PI) / 180;
            const rVis = Math.max(0.45, Math.min(2.2, (speed / b) * 0.52 * Math.sin(ang)));
            pos.set(rVis, 0, 0);
            vel.set(0, speed * Math.cos(ang), speed * Math.sin(ang));
          };
          resetParticle(ctx.values);

          return {
            onFrame: ({dt, values: v, isPlaying: playing, releasedThisFrame}) => {
              const angDeg = v.angleDeg ?? 90;
              if (releasedThisFrame || Math.abs(angDeg - lastAngle) > 0.5) {
                lastAngle = angDeg;
                resetParticle(v);
              }
              const b = Math.max(0.2, v.bField ?? 0.5);
              const qOverM = (v.chargeU ?? 1) / Math.max(0.5, v.massProton ?? 1);
              const angRad = (angDeg * Math.PI) / 180;
              const speed = Math.max(0.5, (v.velocity ?? 4) * 0.45);
              const targetR = Math.max(0.35, Math.min(2.3, (speed / (b * Math.max(0.4, qOverM))) * 0.55 * Math.sin(angRad)));

              orbitRing.scale.set(targetR / 1.4, targetR / 1.4, 1);

              if (playing) {
                // Frame-by-frame Lorentz integration: a = (q/m) (v x B), B = (0, b, 0)
                const omega = Math.max(0.4, Math.min(6, qOverM * b * 2.2));
                const vx = vel.x;
                const vz = vel.z;
                const rot = omega * dt;
                vel.x = vx * Math.cos(rot) - vz * Math.sin(rot);
                vel.z = vx * Math.sin(rot) + vz * Math.cos(rot);
                vel.y = speed * Math.cos(angRad) * 0.45;
                pos.addScaledVector(vel, dt);
                // Keep helix centered smoothly in viewport
                const curRad = Math.hypot(pos.x, pos.z);
                if (curRad > 0.05 && Math.sin(angRad) > 0.08) {
                  const fix = targetR / curRad;
                  pos.x = THREE.MathUtils.lerp(pos.x, pos.x * fix, 0.15);
                  pos.z = THREE.MathUtils.lerp(pos.z, pos.z * fix, 0.15);
                }
                if (Math.abs(pos.y) > 1.55) {
                  pos.y = -Math.sign(pos.y) * 1.5;
                }
              }

              particle.position.copy(pos);
              orbitRing.position.y = pos.y;

              _vA.copy(pos);
              if (vel.lengthSq() > 1e-6) {
                _vDir.copy(vel).normalize().multiplyScalar(0.9);
                _vB.copy(pos).add(_vDir);
                velArrow.setEndpoints(_vA, _vB);
              }

              // Magnetic force (v x B_hat)
              _vC.set(-vel.z, 0, vel.x);
              if (_vC.lengthSq() > 0.01) {
                _vC.normalize().multiplyScalar(0.85);
                _vB.copy(pos).add(_vC);
                forceArrow.setEndpoints(_vA, _vB);
              }
            },
          };
        }

        case 'physics-magnetism': {
          const magnetGroup = new THREE.Group();
          const bar = createBarMagnet(2.6, 0.62, 0.62);
          magnetGroup.add(bar);

          const dragRing = createGlowRing(LAB_COLORS.amberBright, 0.55);
          dragRing.position.set(1.4, 0, 0);
          magnetGroup.add(dragRing);
          const dragHit = new THREE.Mesh(
            new THREE.SphereGeometry(0.85, 12, 10),
            new THREE.MeshBasicMaterial({visible: false}),
          );
          dragHit.position.set(1.3, 0, 0);
          magnetGroup.add(dragHit);

          // 3D Closed Dipole Flux Tubes
          const loopMat = new THREE.MeshStandardMaterial({
            color: LAB_COLORS.terracottaBright,
            emissive: LAB_COLORS.terracotta,
            emissiveIntensity: 0.3,
            transparent: true,
            opacity: 0.6,
            roughness: 0.35,
          });
          [-1, 1].forEach((dirY) => {
            [1.1, 1.7].forEach((amp) => {
              const curve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(-1.2, 0, 0),
                new THREE.Vector3(-0.7, dirY * amp, 0),
                new THREE.Vector3(0.7, dirY * amp, 0),
                new THREE.Vector3(1.2, 0, 0),
              ]);
              const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.028, 14, false), loopMat);
              magnetGroup.add(tube);
            });
          });
          root.add(magnetGroup);

          // External B-field arrows along +X
          for (let iz = -1.6; iz <= 1.61; iz += 1.6) {
            const bArr = createVectorArrow3D(LAB_COLORS.cobaltBright, 0.03);
            _vA.set(-2.9, -1.2, iz);
            _vB.set(2.9, -1.2, iz);
            bArr.setEndpoints(_vA, _vB);
            root.add(bArr.group);
          }

          let theta = ((ctx.values.angleDeg ?? 30) * Math.PI) / 180;
          let omega = 0;
          let oscillating = false;
          let lastDeg = ctx.values.angleDeg ?? 30;

          const handles: QuadraDraggableHandle[] = [
            {
              hitbox: dragHit,
              glowRing: dragRing,
              planeNormal: new THREE.Vector3(0, 1, 0),
              planePoint: new THREE.Vector3(0, 0, 0),
              onDragWorld: (pt, dCtx) => {
                oscillating = false;
                const angRad = Math.atan2(-pt.z, pt.x);
                const deg = snapToStep((angRad * 180) / Math.PI, -180, 180, 1);
                theta = (deg * Math.PI) / 180;
                lastDeg = deg;
                dCtx.onUpdateValue?.('angleDeg', deg);
                _vC.set(Math.cos(theta) * 1.4, 0, -Math.sin(theta) * 1.4);
                return _vC;
              },
            },
          ];

          return {
            handles,
            onFrame: ({dt, values: v, isPlaying: playing, releasedThisFrame, onUpdateValue: upd}) => {
              const deg = v.angleDeg ?? 30;
              if (Math.abs(deg - lastDeg) > 0.6) {
                theta = (deg * Math.PI) / 180;
                lastDeg = deg;
                oscillating = false;
              }
              if (releasedThisFrame) {
                oscillating = true;
                omega = 0;
              }
              if (oscillating && playing) {
                const restoring = -(v.moment ?? 2) * (v.bExt ?? 0.5) * 3.8 * Math.sin(theta);
                omega = (omega + restoring * dt) * Math.exp(-0.55 * dt);
                theta += omega * dt;
                const nextDeg = snapToStep((theta * 180) / Math.PI, -180, 180, 1);
                lastDeg = nextDeg;
                upd?.('angleDeg', nextDeg);
                if (Math.abs(omega) < 0.02 && Math.abs(Math.sin(theta)) < 0.02) {
                  oscillating = false;
                }
              }
              magnetGroup.rotation.y = theta;
            },
          };
        }

        case 'physics-faraday': {
          const coilGroup = new THREE.Group();
          coilGroup.position.set(1.3, 0.1, 0);
          const coil = createSolenoidCoil(ctx.values.turns ?? 10, 0.72, 1.8);
          coilGroup.add(coil);
          root.add(coilGroup);

          const magnet = createBarMagnet(1.9, 0.52, 0.52);
          magnet.position.set(-1.3, 0.1, 0);
          root.add(magnet);

          const dragRing = createGlowRing(LAB_COLORS.amberBright, 0.62);
          magnet.add(dragRing);
          const magHit = new THREE.Mesh(
            new THREE.SphereGeometry(0.9, 12, 10),
            new THREE.MeshBasicMaterial({visible: false}),
          );
          magnet.add(magHit);

          // 3D Galvanometer Dial
          const dial = new THREE.Mesh(
            new THREE.CylinderGeometry(0.75, 0.75, 0.16, 32),
            createGlossyMaterial(0xfaf8f3, {roughness: 0.28}),
          );
          dial.rotation.x = Math.PI / 2 - 0.3;
          dial.position.set(1.3, 1.55, -0.4);
          const needlePivot = new THREE.Group();
          needlePivot.position.set(0, 0.1, 0);
          const needle = new THREE.Mesh(
            new THREE.BoxGeometry(0.05, 0.04, 0.58),
            createGlossyMaterial(LAB_COLORS.terracottaBright),
          );
          needle.position.z = -0.24;
          needlePivot.add(needle);
          dial.add(needlePivot);
          root.add(dial);

          let manualMagnetX = -1.3;
          let magnetVelX = 0;
          let isManualDrag = false;
          let oscPhase = 0;
          let needleAngle = 0;

          const handles: QuadraDraggableHandle[] = [
            {
              hitbox: magHit,
              glowRing: dragRing,
              planeNormal: new THREE.Vector3(0, 0, 1),
              planePoint: new THREE.Vector3(0, 0.1, 0),
              onDragWorld: (pt, dCtx) => {
                isManualDrag = true;
                const clamped = Math.max(-2.6, Math.min(1.8, pt.x));
                magnetVelX = clamped - manualMagnetX;
                manualMagnetX = clamped;
                if (dCtx.isInertia && Math.abs(magnetVelX) < 0.002) {
                  isManualDrag = false;
                }
                _vC.set(clamped, 0.1, 0);
                return _vC;
              },
            },
          ];

          return {
            handles,
            onFrame: ({dt, values: v, isPlaying: playing, releasedThisFrame}) => {
              if (releasedThisFrame) {
                isManualDrag = false;
                oscPhase = 0;
              }
              const speed = v.speed ?? 1.2;
              let inducedDeflection = 0;
              if (!isManualDrag) {
                if (playing && speed > 0) {
                  oscPhase += dt * speed * 2.5;
                }
                const osc = speed > 0 ? Math.sin(oscPhase) : 0.35;
                magnet.position.x = -0.65 + osc * 1.45;
                inducedDeflection = speed > 0 ? Math.cos(oscPhase) * speed : 0;
              } else {
                magnet.position.x = manualMagnetX;
                inducedDeflection = magnetVelX / Math.max(0.008, dt);
                magnetVelX *= 0.85;
              }
              const targetNeedle = THREE.MathUtils.clamp(
                inducedDeflection * (v.bPeak ?? 0.6) * ((v.turns ?? 100) / 150) * 0.85,
                -1.15,
                1.15,
              );
              needleAngle = THREE.MathUtils.damp(needleAngle, targetNeedle, 14, dt);
              needlePivot.rotation.y = -needleAngle;
            },
          };
        }

        case 'physics-ac-rlc': {
          // Angled 3D Phasor Disc on Left
          const phasorDisc = new THREE.Mesh(
            new THREE.CylinderGeometry(1.55, 1.55, 0.08, 56),
            createGlossyMaterial(0x28231f, {roughness: 0.5, metalness: 0.2}),
          );
          phasorDisc.rotation.x = Math.PI / 2;
          phasorDisc.position.set(-1.9, 0.25, 0);
          root.add(phasorDisc);

          const vPhasor = createVectorArrow3D(LAB_COLORS.terracottaBright, 0.05);
          const iPhasor = createVectorArrow3D(LAB_COLORS.sageBright, 0.045);
          root.add(vPhasor.group, iPhasor.group);

          // 3D Oscilloscope Wave Beads on Right
          const vBeads: THREE.Mesh[] = [];
          const iBeads: THREE.Mesh[] = [];
          const vGeo = new THREE.SphereGeometry(0.08, 18, 14);
          const vMat = createGlossyMaterial(LAB_COLORS.terracottaBright, {
            emissive: LAB_COLORS.terracotta,
            emissiveIntensity: 0.6,
          });
          const iMat = createGlossyMaterial(LAB_COLORS.sageBright, {
            emissive: LAB_COLORS.sage,
            emissiveIntensity: 0.6,
          });
          for (let i = 0; i < 32; i++) {
            const vb = new THREE.Mesh(vGeo, vMat);
            const ib = new THREE.Mesh(vGeo, iMat);
            vBeads.push(vb);
            iBeads.push(ib);
            root.add(vb, ib);
          }

          return {
            onFrame: ({elapsed, values: v}) => {
              const w = 2 * Math.PI * (v.freq ?? 160);
              const xl = w * (v.L_mH ?? 100) * 1e-3;
              const xc = 1 / Math.max(1e-7, w * (v.C_uF ?? 10) * 1e-6);
              const phi = Math.atan2(xl - xc, v.R ?? 20);
              const rot = elapsed * 2.4;

              _vA.set(-1.9, 0.25, 0.12);
              _vB.set(-1.9 + 1.35 * Math.cos(rot), 0.25 + 1.35 * Math.sin(rot), 0.12);
              vPhasor.setEndpoints(_vA, _vB);

              _vA.set(-1.9, 0.25, 0.24);
              _vB.set(-1.9 + 1.0 * Math.cos(rot - phi), 0.25 + 1.0 * Math.sin(rot - phi), 0.24);
              iPhasor.setEndpoints(_vA, _vB);

              for (let idx = 0; idx < 32; idx++) {
                const x = -0.1 + (idx / 31) * 3.8;
                const ang = (idx / 31) * Math.PI * 3.5 - rot;
                vBeads[idx].position.set(x, 0.25 + 1.15 * Math.sin(ang), 0);
                iBeads[idx].position.set(x, 0.25 + 0.8 * Math.sin(ang - phi), 0.28);
              }
            },
          };
        }

        case 'physics-em-wave': {
          const eVectors: VectorArrow3D[] = [];
          const bVectors: VectorArrow3D[] = [];
          for (let i = 0; i < 24; i++) {
            const eArr = createVectorArrow3D(LAB_COLORS.terracottaBright, 0.026);
            const bArr = createVectorArrow3D(LAB_COLORS.sageBright, 0.026);
            eVectors.push(eArr);
            bVectors.push(bArr);
            root.add(eArr.group, bArr.group);
          }

          const propAxis = createVectorArrow3D(0xd6cfc2, 0.025);
          _vA.set(-3.4, 0, 0);
          _vB.set(3.6, 0, 0);
          propAxis.setEndpoints(_vA, _vB);
          root.add(propAxis.group);

          return {
            onFrame: ({elapsed, values: v}) => {
              const eAmp = 0.55 + ((v.e0 ?? 300) / 1000) * 1.15;
              const freq = Math.pow(10, v.logFreq ?? 14.7);
              const lamNm = (3e8 / freq) * 1e9;
              const bandCol =
                lamNm >= 380 && lamNm <= 750
                  ? wavelengthToColorNum(lamNm)
                  : LAB_COLORS.terracottaBright;

              for (let i = 0; i < 24; i++) {
                const x = -3.1 + (i / 23) * 6.2;
                const wave = Math.sin((i / 23) * Math.PI * 4.2 - elapsed * 3.0);
                eVectors[i].setColor(bandCol);
                _vA.set(x, 0, 0);
                _vB.set(x, eAmp * wave, 0);
                eVectors[i].setEndpoints(_vA, _vB);

                _vB.set(x, 0, eAmp * 0.72 * wave);
                bVectors[i].setEndpoints(_vA, _vB);
              }
            },
          };
        }

        case 'physics-ray-optics': {
          // Optical Bench Rail
          const rail = new THREE.Mesh(
            new THREE.BoxGeometry(7.6, 0.1, 0.5),
            createGlossyMaterial(0x3a332d, {metalness: 0.45, roughness: 0.4}),
          );
          rail.position.y = -1.2;
          root.add(rail);

          // Biconvex / Mirror Element at x=0
          const glassMat = createGlassMaterial(0x93c5fd, 0.42);
          const lensMesh = new THREE.Mesh(new THREE.SphereGeometry(1.35, 32, 24), glassMat);
          lensMesh.scale.set(0.22, 1.0, 0.85);
          lensMesh.position.y = 0.1;
          root.add(lensMesh);

          // Focal Markers
          const f1Marker = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 16, 12),
            createGlossyMaterial(LAB_COLORS.amberBright, {emissive: LAB_COLORS.amber}),
          );
          const f2Marker = f1Marker.clone();
          root.add(f1Marker, f2Marker);

          // Object Arrow (Draggable!) & Image Arrow
          const objArrow = createVectorArrow3D(LAB_COLORS.cream, 0.055);
          const objRing = createGlowRing(LAB_COLORS.amberBright, 0.42);
          objArrow.group.add(objRing);
          const objHit = new THREE.Mesh(
            new THREE.SphereGeometry(0.78, 12, 10),
            new THREE.MeshBasicMaterial({visible: false}),
          );
          objHit.position.y = 0.5;
          objArrow.group.add(objHit);
          root.add(objArrow.group);

          const imgArrow = createVectorArrow3D(LAB_COLORS.terracottaBright, 0.055);
          root.add(imgArrow.group);

          // Principal Rays
          const rayMat1 = new THREE.LineBasicMaterial({color: 0xf4b942});
          const rayMat2 = new THREE.LineBasicMaterial({color: 0x62b882});
          const ray1 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]), rayMat1);
          const ray2 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), rayMat2);
          root.add(ray1, ray2);

          const handles: QuadraDraggableHandle[] = [
            {
              hitbox: objHit,
              glowRing: objRing,
              planeNormal: new THREE.Vector3(0, 0, 1),
              planePoint: new THREE.Vector3(-1.5, 0, 0),
              onDragWorld: (pt, dCtx) => {
                const clampedX = Math.max(-3.6, Math.min(-0.4, pt.x));
                const nextU = snapToStep(-clampedX * 15, 5, 80, 1);
                dCtx.onUpdateValue?.('uDist', nextU);
                _vC.set(clampedX, 0, 0);
                return _vC;
              },
            },
          ];

          return {
            handles,
            onFrame: ({values: v}) => {
              const m = Math.round(v.elementType ?? 0);
              const isLens = m === 0 || m === 1;
              const fMag = v.fMag ?? 15;
              const f = m === 0 || m === 3 ? fMag : -fMag;
              const u = -(v.uDist ?? 30);
              const invV = isLens ? 1 / f + 1 / u : 1 / f - 1 / u;
              const vImg = Math.abs(invV) < 1e-6 ? 999 : 1 / invV;
              const mag = isLens ? vImg / u : -vImg / u;

              lensMesh.scale.set(m === 0 ? 0.24 : m === 1 ? 0.14 : 0.08, 1.0, 0.85);
              const scale = 1 / 15;
              const objX = THREE.MathUtils.clamp(u * scale, -3.6, -0.35);
              const objH = THREE.MathUtils.clamp((v.heightCm ?? 4) * 0.22, 0.4, 1.35);

              f1Marker.position.set(-Math.abs(f) * scale, -0.2, 0);
              f2Marker.position.set(Math.abs(f) * scale, -0.2, 0);

              _vA.set(objX, -0.2, 0);
              _vB.set(objX, -0.2 + objH, 0);
              objArrow.setEndpoints(_vA, _vB);
              objRing.position.set(objX, -0.2, 0);
              objHit.position.set(objX, -0.2 + objH * 0.5, 0);

              const imgX = THREE.MathUtils.clamp(vImg * scale, -3.6, 3.6);
              const imgH = THREE.MathUtils.clamp(objH * mag, -1.5, 1.5);
              _vA.set(imgX, -0.2, 0);
              _vB.set(imgX, -0.2 + imgH, 0);
              imgArrow.setEndpoints(_vA, _vB);

              const pAttr1 = ray1.geometry.attributes.position as THREE.BufferAttribute;
              pAttr1.setXYZ(0, objX, -0.2 + objH, 0);
              pAttr1.setXYZ(1, 0, -0.2 + objH, 0);
              pAttr1.setXYZ(2, imgX, -0.2 + imgH, 0);
              pAttr1.needsUpdate = true;

              const pAttr2 = ray2.geometry.attributes.position as THREE.BufferAttribute;
              pAttr2.setXYZ(0, objX, -0.2 + objH, 0);
              pAttr2.setXYZ(1, imgX, -0.2 + imgH, 0);
              pAttr2.needsUpdate = true;
            },
          };
        }

        case 'physics-wave-optics': {
          // Slit Barrier Wall
          const barrierMat = createGlossyMaterial(0x3a332d, {roughness: 0.6});
          const topB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 1.1), barrierMat);
          topB.position.set(-1.4, 0.2, -1.05);
          const midB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 0.36), barrierMat);
          midB.position.set(-1.4, 0.2, 0);
          const botB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 1.1), barrierMat);
          botB.position.set(-1.4, 0.2, 1.05);
          root.add(topB, midB, botB);

          // Dynamic Interference Pattern CanvasTexture on Observation Screen
          const screenCanvas = document.createElement('canvas');
          screenCanvas.width = 64;
          screenCanvas.height = 256;
          const sCtx = screenCanvas.getContext('2d');
          const screenTex = new THREE.CanvasTexture(screenCanvas);
          screenTex.colorSpace = THREE.SRGBColorSpace;
          const screen = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 2.5, 3.4),
            new THREE.MeshBasicMaterial({map: screenTex}),
          );
          screen.position.set(2.3, 0.2, 0);
          root.add(screen);

          // Expanding Coherent Wavefront Rings
          const waves: THREE.Mesh[] = [];
          const waveGeo = new THREE.RingGeometry(0.95, 1.0, 48, 1, -Math.PI * 0.45, Math.PI * 0.9);
          const waveMat = new THREE.MeshBasicMaterial({
            color: 0x22c55e,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.5,
          });
          for (let s = 0; s < 2; s++) {
            for (let r = 0; r < 4; r++) {
              const wm = new THREE.Mesh(waveGeo, waveMat);
              wm.rotation.x = -Math.PI / 2;
              wm.userData = {slit: s, ringIdx: r};
              waves.push(wm);
              root.add(wm);
            }
          }

          let lastWaveSig = '';

          return {
            onFrame: ({elapsed, values: v}) => {
              const lam = v.lambdaNm ?? 550;
              const colNum = wavelengthToColorNum(lam);
              waveMat.color.setHex(colNum);

              const d = v.slitMm ?? 0.5;
              const D = v.screenM ?? 1.5;
              const betaMm = ((lam * 1e-9 * D) / Math.max(0.05, d * 1e-3)) * 1000;
              const slitOffset = THREE.MathUtils.clamp(d * 0.42, 0.16, 0.65);
              midB.scale.z = slitOffset * 1.4;

              screen.position.x = THREE.MathUtils.clamp(1.2 + D * 0.8, 1.4, 3.2);

              waves.forEach((wm) => {
                const {slit, ringIdx} = wm.userData as {slit: number; ringIdx: number};
                const rVal = ((elapsed * 0.95 + ringIdx * 0.9) % 3.6) + 0.15;
                wm.position.set(-1.35, -0.45, slit === 0 ? -slitOffset : slitOffset);
                wm.scale.setScalar(rVal);
              });

              const sig = `${lam.toFixed(1)}-${d.toFixed(2)}-${D.toFixed(2)}`;
              if (sCtx && sig !== lastWaveSig) {
                lastWaveSig = sig;
                _tmpColor.setHex(colNum);
                const r255 = Math.round(_tmpColor.r * 255);
                const g255 = Math.round(_tmpColor.g * 255);
                const b255 = Math.round(_tmpColor.b * 255);
                for (let y = 0; y < 256; y++) {
                  const yMm = ((y / 255) - 0.5) * 14;
                  const inten = Math.pow(Math.cos((Math.PI * yMm) / Math.max(0.2, betaMm)), 2);
                  sCtx.fillStyle = `rgb(${Math.round(r255 * inten)},${Math.round(g255 * inten)},${Math.round(b255 * inten)})`;
                  sCtx.fillRect(0, y, 64, 1);
                }
                screenTex.needsUpdate = true;
              }
            },
            onDispose: () => {
              screenTex.dispose();
            },
          };
        }

        case 'physics-photoelectric': {
          // Evacuated Quartz Tube
          const tube = new THREE.Mesh(
            new THREE.CylinderGeometry(1.15, 1.15, 4.8, 32, 1, true),
            createGlassMaterial(0xdbeafe, 0.24),
          );
          tube.rotation.z = Math.PI / 2;
          root.add(tube);

          const cathode = new THREE.Mesh(
            new THREE.CylinderGeometry(0.75, 0.75, 0.16, 24),
            createGlossyMaterial(0x6e665e, {metalness: 0.72, roughness: 0.24}),
          );
          cathode.rotation.z = Math.PI / 2;
          cathode.position.x = -1.75;

          const anode = new THREE.Mesh(
            new THREE.CylinderGeometry(0.75, 0.75, 0.16, 24),
            createGlossyMaterial(LAB_COLORS.cobalt, {metalness: 0.6, roughness: 0.28}),
          );
          anode.rotation.z = Math.PI / 2;
          anode.position.x = 1.75;
          root.add(cathode, anode);

          // Incident Laser Beams
          const beamMat = new THREE.MeshBasicMaterial({
            color: 0x8b5cf6,
            transparent: true,
            opacity: 0.65,
          });
          const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 2.3, 16), beamMat);
          beam.position.set(-0.8, 1.1, 0);
          beam.rotation.z = -0.68;
          root.add(beam);

          // Frame-by-frame Photoelectrons integrated with a = q*V/m
          const eCount = 12;
          const eGeo = new THREE.SphereGeometry(0.1, 14, 12);
          const eMat = createGlossyMaterial(LAB_COLORS.terracottaBright, {
            emissive: LAB_COLORS.terracottaBright,
            emissiveIntensity: 0.85,
          });
          const electrons = Array.from({length: eCount}, (_, idx) => {
            const m = new THREE.Mesh(eGeo, eMat);
            const ang = (idx / eCount) * Math.PI * 2;
            m.position.set(-1.6, Math.sin(ang) * 0.45, Math.cos(ang) * 0.45);
            root.add(m);
            return {mesh: m, x: -1.6 + (idx / eCount) * 3.2, vx: 1.5, y: Math.sin(ang) * 0.42, z: Math.cos(ang) * 0.42};
          });

          return {
            onFrame: ({dt, values: v, isPlaying: playing}) => {
              const lam = v.lambdaNm ?? 400;
              const ePhot = 1239.84 / lam;
              const phi = v.workFnEv ?? 2.14;
              const emits = ePhot > phi;
              const vAcc = v.vAcc ?? 2.0;

              beamMat.color.setHex(lam < 380 ? LAB_COLORS.violet : wavelengthToColorNum(lam));
              const activeCount = emits ? Math.max(2, Math.round(((v.intensity ?? 60) / 100) * eCount)) : 0;
              const keMax = Math.max(0.1, ePhot - phi);
              const vLaunch = Math.sqrt(keMax) * 1.45;

              electrons.forEach((e, idx) => {
                e.mesh.visible = idx < activeCount;
                if (!e.mesh.visible) return;
                if (playing) {
                  // Real electrostatic acceleration a proportional to collector potential V_acc
                  const accel = vAcc * 1.3;
                  e.vx += accel * dt;
                  e.x += e.vx * dt;
                  if (e.x > 1.68 || e.x < -1.68) {
                    e.x = -1.62;
                    e.vx = vLaunch * (0.7 + ((idx % 3) * 0.15));
                  }
                }
                e.mesh.position.set(e.x, e.y, e.z);
              });
            },
          };
        }

        case 'physics-bohr': {
          const nucleus = new THREE.Mesh(
            new THREE.SphereGeometry(0.32, 32, 24),
            createGlossyMaterial(LAB_COLORS.terracottaBright, {
              emissive: LAB_COLORS.terracotta,
              emissiveIntensity: 0.75,
            }),
          );
          root.add(nucleus);

          const orbitMats: THREE.MeshBasicMaterial[] = [];
          const orbitRadii = [0.75, 1.25, 1.75, 2.25, 2.75, 3.25];
          orbitRadii.forEach((r) => {
            const mat = new THREE.MeshBasicMaterial({
              color: 0x787066,
              transparent: true,
              opacity: 0.35,
            });
            orbitMats.push(mat);
            const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 16, 96), mat);
            ring.rotation.x = Math.PI / 2;
            root.add(ring);
          });

          const electron = new THREE.Mesh(
            new THREE.SphereGeometry(0.16, 28, 22),
            createGlossyMaterial(LAB_COLORS.cyan, {
              emissive: LAB_COLORS.cyan,
              emissiveIntensity: 0.85,
            }),
          );
          root.add(electron);

          const photon = new THREE.Mesh(
            new THREE.SphereGeometry(0.13, 24, 18),
            createGlossyMaterial(LAB_COLORS.amberBright, {
              emissive: LAB_COLORS.amberBright,
              emissiveIntensity: 0.9,
            }),
          );
          root.add(photon);

          let orbitAngle = 0;
          let photonR = 0;

          return {
            onFrame: ({dt, values: v, isPlaying: playing, releasedThisFrame}) => {
              const ni = Math.max(1, Math.min(6, Math.round(v.ni ?? 3)));
              const nf = Math.max(1, Math.min(6, Math.round(v.nf ?? 2)));
              const Z = Math.max(1, v.Z ?? 1);
              if (releasedThisFrame) photonR = 0;

              orbitMats.forEach((m, i) => {
                const n = i + 1;
                const active = n === ni || n === nf;
                m.color.setHex(n === nf ? LAB_COLORS.sageBright : n === ni ? LAB_COLORS.terracottaBright : 0x686058);
                m.opacity = active ? 0.92 : 0.28;
              });

              const rCur = orbitRadii[nf - 1];
              // Bohr quantized angular velocity scales with Z^2 / n^3
              const omega = Math.min(6.5, (2.8 * Z) / Math.pow(nf, 1.3));
              if (playing) {
                orbitAngle += omega * dt;
                photonR = (photonR + dt * 2.1) % 3.8;
              }
              electron.position.set(rCur * Math.cos(orbitAngle), 0, rCur * Math.sin(orbitAngle));

              if (ni !== nf) {
                photon.visible = true;
                const pr = orbitRadii[nf - 1] + photonR;
                photon.position.set(pr * 0.85, 0.35 * Math.sin(photonR * 6), pr * 0.35);
              } else {
                photon.visible = false;
              }
            },
          };
        }

        case 'physics-nuclear': {
          const parentMat = createGlossyMaterial(LAB_COLORS.terracottaBright, {
            emissive: LAB_COLORS.terracotta,
            emissiveIntensity: 0.5,
          });
          const daughterMat = createGlossyMaterial(0x575048, {
            roughness: 0.65,
            metalness: 0.15,
          });
          const sphereGeo = new THREE.SphereGeometry(0.22, 24, 18);
          const nuclei: {mesh: THREE.Mesh; hash: number}[] = [];
          for (let i = 0; i < 64; i++) {
            const ix = (i % 4) - 1.5;
            const iy = (Math.floor(i / 4) % 4) - 1.5;
            const iz = Math.floor(i / 16) - 1.5;
            const m = new THREE.Mesh(sphereGeo, parentMat);
            m.position.set(ix * 0.56, iy * 0.56 + 0.1, iz * 0.56);
            m.castShadow = true;
            root.add(m);
            nuclei.push({mesh: m, hash: (i * 29) % 64});
          }

          return {
            onFrame: ({elapsed, values: v}) => {
              const lambda = Math.LN2 / Math.max(0.5, v.halfLife ?? 8);
              const remFrac = Math.exp(-lambda * (v.time ?? 0));
              const parentCount = Math.round(remFrac * 64);

              root.rotation.y = elapsed * 0.18;
              nuclei.forEach((n) => {
                n.mesh.material = n.hash < parentCount ? parentMat : daughterMat;
              });
            },
            onDispose: () => {
              parentMat.dispose();
              daughterMat.dispose();
            },
          };
        }

        case 'physics-semiconductor': {
          // 3D p-type & n-type semiconductor blocks + variable depletion layer
          const pBlock = new THREE.Mesh(
            new THREE.BoxGeometry(1.75, 1.35, 1.25),
            createGlassMaterial(LAB_COLORS.terracottaBright, 0.42),
          );
          pBlock.position.set(-1.35, 0.1, 0);

          const nBlock = new THREE.Mesh(
            new THREE.BoxGeometry(1.75, 1.35, 1.25),
            createGlassMaterial(LAB_COLORS.sageBright, 0.42),
          );
          nBlock.position.set(0.45, 0.1, 0);

          const depBlock = new THREE.Mesh(
            new THREE.BoxGeometry(1, 1.32, 1.2),
            createGlossyMaterial(0x181614, {transparent: true, opacity: 0.72, roughness: 0.8}),
          );
          depBlock.position.set(-0.45, 0.1, 0);
          root.add(pBlock, nBlock, depBlock);

          // Output Logic Gate 3D LED Bulb on Right
          const ledMat = createGlossyMaterial(0x686058, {
            emissive: LAB_COLORS.sageBright,
            emissiveIntensity: 0.0,
            roughness: 0.18,
          });
          const led = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), ledMat);
          led.position.set(2.3, 0.35, 0);
          const ledBase = new THREE.Mesh(
            new THREE.CylinderGeometry(0.36, 0.42, 0.35, 20),
            createGlossyMaterial(0x3a332d, {metalness: 0.6}),
          );
          ledBase.position.set(2.3, -0.15, 0);
          root.add(led, ledBase);

          return {
            onFrame: ({dt, values: v}) => {
              const vB = v.vBias ?? 1.5;
              const targetDep = vB < 0 ? Math.min(1.45, 0.48 + Math.abs(vB) * 0.1) : vB < 0.7 ? 0.45 - vB * 0.25 : 0.14;
              depBlock.scale.x = THREE.MathUtils.damp(depBlock.scale.x, targetDep, 12, dt);

              const a = Math.round(v.inA ?? 0) ? 1 : 0;
              const b = Math.round(v.inB ?? 0) ? 1 : 0;
              const gMode = Math.round(v.gateMode ?? 0);
              const out =
                gMode === 0
                  ? a & b
                  : gMode === 1
                    ? a | b
                    : gMode === 2
                      ? 1 - (a & b)
                      : gMode === 3
                        ? 1 - (a | b)
                        : a ^ b;

              ledMat.color.setHex(out ? LAB_COLORS.sageBright : 0x575048);
              ledMat.emissiveIntensity = THREE.MathUtils.damp(ledMat.emissiveIntensity, out ? 1.25 : 0.02, 12, dt);
            },
          };
        }

        default:
          return {onFrame: () => {}};
      }
    },
    [spec.engine],
  );

  const stageHintMap: Partial<Record<string, string>> = {
    'physics-electrostatics': 'Drag q₂ or green probe · Press Release for Coulomb motion',
    'physics-capacitor': 'Drag top plate to change gap d · Pinch to zoom',
    'physics-magnetism': 'Drag magnet pole · Press Release for torque swing',
    'physics-faraday': 'Drag bar magnet through coil · Watch galvanometer −dΦ/dt',
    'physics-ray-optics': 'Drag object arrow along rail · Orbit 3D ray bench',
  };

  return (
    <Quadra3DCanvas
      sceneKey={spec.id}
      values={values}
      isPlaying={isPlaying}
      releaseSignal={releaseSignal}
      onUpdateValue={onUpdateValue}
      stageHint={stageHintMap[spec.engine]}
      setupScene={setupScene}
    />
  );
}
