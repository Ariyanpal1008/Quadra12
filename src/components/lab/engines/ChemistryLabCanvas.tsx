import {useCallback} from 'react';
import * as THREE from 'three';
import {
  Quadra3DCanvas,
  Quadra3DSceneController,
  Quadra3DSetupContext,
} from '../Quadra3DCanvas';
import type {LabStageProps} from './PhysicsLabCanvas';
import {
  LAB_COLORS,
  createGlassMaterial,
  createGlossyMaterial,
  createLabelSprite,
} from './threeHelpers';

const _vTmp = new THREE.Vector3();
const _yAxis = new THREE.Vector3(0, 1, 0);

function createCylinderBetween(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  mat: THREE.Material,
): THREE.Mesh {
  const len = a.distanceTo(b);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, Math.max(0.01, len), 20),
    mat,
  );
  mesh.position.addVectors(a, b).multiplyScalar(0.5);
  const dir = _vTmp.subVectors(b, a).normalize();
  mesh.quaternion.setFromUnitVectors(_yAxis, dir);
  return mesh;
}

export function ChemistryLabCanvas({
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
        case 'chem-solutions': {
          // Sealed Glass Bell Dome & Liquid Solvent Phase
          const dome = new THREE.Mesh(
            new THREE.CylinderGeometry(1.75, 1.75, 2.7, 48, 1, true),
            createGlassMaterial(0xdbeafe, 0.22),
          );
          dome.position.y = 0.25;
          const cap = new THREE.Mesh(
            new THREE.SphereGeometry(1.75, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2),
            createGlassMaterial(0xdbeafe, 0.22),
          );
          cap.position.y = 1.6;
          root.add(dome, cap);

          const liquid = new THREE.Mesh(
            new THREE.CylinderGeometry(1.66, 1.66, 1.15, 48),
            createGlassMaterial(LAB_COLORS.cobaltBright, 0.42),
          );
          liquid.position.y = -0.52;
          root.add(liquid);

          // Non-volatile solute spheres blocking surface
          const soluteGeo = new THREE.SphereGeometry(0.13, 24, 18);
          const soluteMat = createGlossyMaterial(LAB_COLORS.terracottaBright, {
            emissive: LAB_COLORS.terracotta,
            emissiveIntensity: 0.35,
          });
          const solutes: THREE.Mesh[] = [];
          for (let i = 0; i < 24; i++) {
            const ang = i * 2.39996;
            const r = Math.sqrt((i + 0.5) / 24) * 1.38;
            const m = new THREE.Mesh(soluteGeo, soluteMat);
            m.position.set(Math.cos(ang) * r, i % 2 === 0 ? 0.02 : -0.45 - (i % 3) * 0.2, Math.sin(ang) * r);
            m.userData = {baseY: m.position.y, phaseOff: i * 0.6};
            solutes.push(m);
            root.add(m);
          }

          // Escaping Vapour Spheres
          const vapGeo = new THREE.SphereGeometry(0.085, 20, 16);
          const vapMat = createGlossyMaterial(0x93c5fd, {
            emissive: 0x3b82f6,
            emissiveIntensity: 0.55,
          });
          const vapors = Array.from({length: 18}, (_, i) => {
            const m = new THREE.Mesh(vapGeo, vapMat);
            const ang = (i / 18) * Math.PI * 2;
            const rad = 0.4 + (i % 3) * 0.38;
            m.position.set(Math.cos(ang) * rad, 0.2 + (i % 6) * 0.25, Math.sin(ang) * rad);
            m.userData = {ang, rad, yOff: (i / 18) * 1.45};
            root.add(m);
            return m;
          });

          return {
            onFrame: ({elapsed, values: v}) => {
              const m = v.molality ?? 1;
              const i = v.vantHoff ?? 1;
              const p0 = v.p0MmHg ?? 23.8;
              const chiB = (i * m) / (i * m + 55.55);
              const pSol = p0 * (1 - chiB);
              const soluteCount = Math.min(24, Math.max(2, Math.round(i * m * 3.5)));
              const vapCount = Math.max(2, Math.round((pSol / Math.max(1, p0)) * 18));

              solutes.forEach((s, idx) => {
                s.visible = idx < soluteCount;
                const {baseY, phaseOff} = s.userData as {baseY: number; phaseOff: number};
                s.position.y = baseY + Math.sin(elapsed * 2.4 + phaseOff) * 0.03;
              });

              vapors.forEach((vp, idx) => {
                vp.visible = idx < vapCount;
                const {ang, rad, yOff} = vp.userData as {ang: number; rad: number; yOff: number};
                const h = ((elapsed * 0.45 + yOff) % 1.45);
                vp.position.set(
                  Math.cos(ang + elapsed * 0.25) * rad,
                  0.16 + h,
                  Math.sin(ang + elapsed * 0.25) * rad,
                );
              });
            },
          };
        }

        case 'chem-electrochemistry': {
          const glass = createGlassMaterial(0xdbeafe, 0.24);
          const znBeaker = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.5, 28, 1, true), glass);
          znBeaker.position.set(-1.7, -0.35, 0);
          const cuBeaker = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.5, 28, 1, true), glass);
          cuBeaker.position.set(1.7, -0.35, 0);
          root.add(znBeaker, cuBeaker);

          const znSol = new THREE.Mesh(
            new THREE.CylinderGeometry(0.88, 0.88, 1.0, 28),
            createGlassMaterial(0xcbd5e1, 0.3),
          );
          znSol.position.set(-1.7, -0.58, 0);
          const cuSol = new THREE.Mesh(
            new THREE.CylinderGeometry(0.88, 0.88, 1.0, 28),
            createGlassMaterial(0x2563eb, 0.45),
          );
          cuSol.position.set(1.7, -0.58, 0);
          root.add(znSol, cuSol);

          // Zn Anode & Cu Cathode Plates
          const znPlate = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 1.65, 0.14),
            createGlossyMaterial(0x8a8f98, {metalness: 0.72, roughness: 0.26}),
          );
          znPlate.position.set(-2.05, -0.1, 0);
          const cuPlate = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 1.65, 0.14),
            createGlossyMaterial(LAB_COLORS.copper, {metalness: 0.75, roughness: 0.22}),
          );
          cuPlate.position.set(2.05, -0.1, 0);
          root.add(znPlate, cuPlate);

          // KCl Salt Bridge U-Tube
          const bridgeCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-1.25, -0.65, 0),
            new THREE.Vector3(-1.25, 0.55, 0),
            new THREE.Vector3(0, 0.75, 0),
            new THREE.Vector3(1.25, 0.55, 0),
            new THREE.Vector3(1.25, -0.65, 0),
          ]);
          const bridge = new THREE.Mesh(
            new THREE.TubeGeometry(bridgeCurve, 56, 0.14, 20, false),
            createGlassMaterial(0xf5f2eb, 0.52),
          );
          root.add(bridge);

          // Top External Wire & Voltmeter Dial
          const wireCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-2.05, 0.72, 0),
            new THREE.Vector3(-2.05, 1.55, 0),
            new THREE.Vector3(2.05, 1.55, 0),
            new THREE.Vector3(2.05, 0.72, 0),
          ]);
          const wire = new THREE.Mesh(
            new THREE.TubeGeometry(wireCurve, 44, 0.04, 16, false),
            createGlossyMaterial(0x3a332d, {metalness: 0.5}),
          );
          root.add(wire);

          const dial = new THREE.Mesh(
            new THREE.CylinderGeometry(0.45, 0.45, 0.16, 48),
            createGlossyMaterial(0xfaf8f3, {roughness: 0.3}),
          );
          dial.rotation.x = Math.PI / 2;
          dial.position.set(0, 1.55, 0);
          const needlePivot = new THREE.Group();
          needlePivot.position.set(0, 0.1, 0);
          const needle = new THREE.Mesh(
            new THREE.BoxGeometry(0.04, 0.03, 0.36),
            createGlossyMaterial(LAB_COLORS.terracottaBright),
          );
          needle.position.z = -0.14;
          needlePivot.add(needle);
          dial.add(needlePivot);
          root.add(dial);

          // Flowing Electrons on Wire
          const eGeo = new THREE.SphereGeometry(0.085, 20, 16);
          const eMat = createGlossyMaterial(LAB_COLORS.amberBright, {
            emissive: LAB_COLORS.amberBright,
            emissiveIntensity: 0.85,
          });
          const electrons = Array.from({length: 8}, () => {
            const m = new THREE.Mesh(eGeo, eMat);
            root.add(m);
            return m;
          });

          const znLbl = createLabelSprite('Zn Anode (−)', {scale: 0.008});
          znLbl.position.set(-1.7, -1.42, 0.6);
          const cuLbl = createLabelSprite('Cu Cathode (+)', {scale: 0.008});
          cuLbl.position.set(1.7, -1.42, 0.6);
          root.add(znLbl, cuLbl);

          let flow = 0;

          return {
            onFrame: ({dt, values: v, isPlaying: playing}) => {
              const zn = v.znConc ?? 1;
              const cu = v.cuConc ?? 1;
              const T = v.tempK ?? 298;
              const eCell = 1.1 - ((8.314 * T) / (2 * 96485)) * Math.log(Math.max(0.001, zn) / Math.max(0.001, cu));

              needlePivot.rotation.y = THREE.MathUtils.damp(
                needlePivot.rotation.y,
                -THREE.MathUtils.clamp((eCell - 1.0) * 1.4, -1.1, 1.1),
                10,
                dt,
              );

              if (playing) {
                flow = (flow + dt * eCell * 0.35 + 10) % 1;
              }
              electrons.forEach((el, idx) => {
                const u = (flow + idx / electrons.length) % 1;
                el.position.set(-2.05 + u * 4.1, 1.55, 0);
              });
            },
          };
        }

        case 'chem-kinetics': {
          // Left: 3D Activation Energy Barrier Curve with catalytic bead
          const barrierMat = createGlossyMaterial(LAB_COLORS.terracottaBright, {
            emissive: LAB_COLORS.terracotta,
            emissiveIntensity: 0.3,
          });
          let barrierMesh: THREE.Mesh | null = null;
          let lastEa = -1;

          const rollingBead = new THREE.Mesh(
            new THREE.SphereGeometry(0.14, 18, 14),
            createGlossyMaterial(LAB_COLORS.amberBright, {emissive: LAB_COLORS.amberBright, emissiveIntensity: 0.8}),
          );
          root.add(rollingBead);

          // Right: 3D Reaction Vessel
          const flask = new THREE.Mesh(
            new THREE.CylinderGeometry(1.15, 1.25, 2.1, 32, 1, true),
            createGlassMaterial(0xdbeafe, 0.25),
          );
          flask.position.set(1.65, -0.1, 0);
          root.add(flask);

          const reactantMat = createGlossyMaterial(LAB_COLORS.terracottaBright, {
            emissive: LAB_COLORS.terracotta,
            emissiveIntensity: 0.35,
          });
          const productMat = createGlossyMaterial(LAB_COLORS.sageBright, {
            emissive: LAB_COLORS.sage,
            emissiveIntensity: 0.35,
          });
          const sphGeo = new THREE.SphereGeometry(0.14, 16, 12);
          const molecules = Array.from({length: 30}, (_, idx) => {
            const m = new THREE.Mesh(sphGeo, reactantMat);
            const ang = idx * 2.4;
            const rad = 0.25 + ((idx % 5) / 5) * 0.72;
            const baseY = -0.85 + Math.floor(idx / 6) * 0.35;
            m.position.set(1.65 + Math.cos(ang) * rad, baseY, Math.sin(ang) * rad);
            m.userData = {ang, rad, baseY, hash: (idx * 13) % 30};
            root.add(m);
            return m;
          });

          const rebuildBarrier = (ea: number) => {
            if (barrierMesh) {
              barrierMesh.geometry.dispose();
              root.remove(barrierMesh);
            }
            const peakY = THREE.MathUtils.clamp(-0.6 + ea * 0.022, 0.1, 1.45);
            const curve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(-3.1, -0.4, 0),
              new THREE.Vector3(-2.3, -0.35, 0),
              new THREE.Vector3(-1.5, peakY, 0),
              new THREE.Vector3(-0.7, -0.65, 0),
              new THREE.Vector3(-0.1, -0.8, 0),
            ]);
            barrierMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.06, 12, false), barrierMat);
            barrierMesh.userData.curve = curve;
            root.add(barrierMesh);
          };

          return {
            onFrame: ({elapsed, values: v}) => {
              const ea = v.eaKj ?? 50;
              if (Math.abs(ea - lastEa) > 0.5) {
                lastEa = ea;
                rebuildBarrier(ea);
              }
              const curve = barrierMesh?.userData.curve as THREE.CatmullRomCurve3 | undefined;
              if (curve) {
                const u = (elapsed * 0.35) % 1;
                curve.getPointAt(u, _vTmp);
                rollingBead.position.copy(_vTmp);
              }

              const order = Math.round(v.order ?? 1);
              const T = v.tempK ?? 300;
              const r0 = v.r0 ?? 1.0;
              const t = v.timeS ?? 20;
              const kRate = 1e6 * Math.exp(-(ea * 1000) / (8.314 * T));
              const rem = order === 0 ? Math.max(0, r0 - kRate * t) : r0 * Math.exp(-kRate * t);
              const frac = Math.max(0, Math.min(1, rem / Math.max(0.01, r0)));
              const rCount = Math.round(frac * 30);

              molecules.forEach((m) => {
                const {ang, rad, baseY, hash} = m.userData as {
                  ang: number;
                  rad: number;
                  baseY: number;
                  hash: number;
                };
                m.material = hash < rCount ? reactantMat : productMat;
                m.position.set(
                  1.65 + Math.cos(ang + elapsed * 0.6) * rad,
                  baseY + Math.sin(elapsed * 3 + hash) * 0.04,
                  Math.sin(ang + elapsed * 0.6) * rad,
                );
              });
            },
            onDispose: () => {
              reactantMat.dispose();
              productMat.dispose();
            },
          };
        }

        case 'chem-d-f-block':
        case 'chem-coordination': {
          // True 3D Octahedral Complex [ML6] + Floating Split Orbital Pedestals
          const metalMat = createGlossyMaterial(LAB_COLORS.terracottaBright, {
            emissive: LAB_COLORS.terracotta,
            emissiveIntensity: 0.4,
            metalness: 0.4,
            roughness: 0.2,
          });
          const metal = new THREE.Mesh(new THREE.SphereGeometry(0.42, 36, 28), metalMat);
          metal.position.set(-1.35, 0.15, 0);
          metal.castShadow = true;

          const complexGroup = new THREE.Group();
          complexGroup.position.set(-1.35, 0.15, 0);
          complexGroup.add(metal);
          metal.position.set(0, 0, 0);

          const ligMat = createGlossyMaterial(LAB_COLORS.cobaltBright, {roughness: 0.25});
          const bondMat = createGlossyMaterial(0xd6cfc2, {metalness: 0.6, roughness: 0.25});
          const ligGeo = new THREE.SphereGeometry(0.22, 28, 22);
          const dirs = [
            new THREE.Vector3(1.25, 0, 0),
            new THREE.Vector3(-1.25, 0, 0),
            new THREE.Vector3(0, 1.25, 0),
            new THREE.Vector3(0, -1.25, 0),
            new THREE.Vector3(0, 0, 1.25),
            new THREE.Vector3(0, 0, -1.25),
          ];
          const origin = new THREE.Vector3();
          dirs.forEach((d) => {
            const lig = new THREE.Mesh(ligGeo, ligMat);
            lig.position.copy(d);
            lig.castShadow = true;
            complexGroup.add(lig, createCylinderBetween(origin, d, 0.055, bondMat));
          });
          root.add(complexGroup);

          // 3D Crystal Field Orbital Boxes on Right (t2g lower 3 + eg upper 2)
          const boxMatLow = createGlossyMaterial(LAB_COLORS.sage, {roughness: 0.35});
          const boxMatHigh = createGlossyMaterial(LAB_COLORS.terracotta, {roughness: 0.35});
          const orbBoxes: THREE.Mesh[] = [];
          for (let i = 0; i < 5; i++) {
            const isEg = i >= 3;
            const m = new THREE.Mesh(
              new THREE.BoxGeometry(0.48, 0.16, 0.48),
              isEg ? boxMatHigh : boxMatLow,
            );
            m.position.set(
              isEg ? 1.55 + (i - 3) * 0.72 : 1.18 + i * 0.72,
              isEg ? 0.65 : -0.45,
              0,
            );
            orbBoxes.push(m);
            root.add(m);
          }

          return {
            onFrame: ({dt, elapsed, values: v}) => {
              complexGroup.rotation.y = elapsed * 0.45;
              complexGroup.rotation.x = Math.sin(elapsed * 0.3) * 0.2;

              if (spec.engine === 'chem-d-f-block') {
                const z = Math.round(v.atomicZ ?? 26);
                const ox = Math.round(v.oxState ?? 2);
                const dEl = Math.max(0, Math.min(10, z - 18 - ox));
                const unpaired = dEl <= 5 ? dEl : 10 - dEl;
                const colors = [0xd6cfc2, 0x3b82f6, 0x8b5cf6, 0x22c55e, 0xf97316, 0xec4899];
                const col = colors[unpaired] ?? LAB_COLORS.sageBright;
                metalMat.color.setHex(col);
                metalMat.emissive.setHex(col);
                metalMat.emissiveIntensity = unpaired === 0 ? 0.08 : 0.45;
                orbBoxes.forEach((b, i) => {
                  b.position.y = THREE.MathUtils.damp(b.position.y, 0.05, 10, dt);
                  b.scale.y = THREE.MathUtils.damp(b.scale.y, dEl > i ? 1.8 : 1.0, 10, dt);
                });
              } else {
                const delta = v.delta0Kj ?? 210;
                const split = THREE.MathUtils.clamp((delta / 400) * 1.1, 0.25, 1.15);
                orbBoxes.forEach((b, i) => {
                  const targetY = i >= 3 ? split * 0.6 : -split * 0.45;
                  b.position.y = THREE.MathUtils.damp(b.position.y, targetY, 10, dt);
                });
              }
            },
          };
        }

        case 'chem-sn1-sn2': {
          // 3D Tetrahedral Sp3 Carbon Undergoing True Umbrella Walden Inversion (SN2) or Planar Sp2 Carbocation (SN1)
          const cAtom = new THREE.Mesh(
            new THREE.SphereGeometry(0.42, 28, 22),
            createGlossyMaterial(0x2a2521, {roughness: 0.25, metalness: 0.25}),
          );
          cAtom.castShadow = true;
          root.add(cAtom);

          const bondMat = createGlossyMaterial(0xd6cfc2, {metalness: 0.5, roughness: 0.28});
          const hMat = createGlossyMaterial(LAB_COLORS.cream, {roughness: 0.25});
          const nuAtom = new THREE.Mesh(
            new THREE.SphereGeometry(0.32, 24, 18),
            createGlossyMaterial(LAB_COLORS.sageBright, {emissive: LAB_COLORS.sage, emissiveIntensity: 0.4}),
          );
          const xAtom = new THREE.Mesh(
            new THREE.SphereGeometry(0.34, 24, 18),
            createGlossyMaterial(LAB_COLORS.terracottaBright, {emissive: LAB_COLORS.terracotta, emissiveIntensity: 0.4}),
          );
          root.add(nuAtom, xAtom);

          // Three R/H groups forming umbrella cone
          const rGroups = [0, 1, 2].map((i) => {
            const ang = (i * 2 * Math.PI) / 3;
            const grp = new THREE.Group();
            grp.rotation.x = ang;
            const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.15, 12), bondMat);
            rod.position.y = 0.58;
            const cap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), hMat);
            cap.position.y = 1.15;
            grp.add(rod, cap);
            root.add(grp);
            return grp;
          });

          // Translucent p-orbital lobes for SN1 carbocation
          const pOrbMat = createGlassMaterial(LAB_COLORS.cobaltBright, 0.48);
          const lobeL = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), pOrbMat);
          lobeL.scale.set(1.5, 0.72, 0.72);
          lobeL.position.set(-0.75, 0, 0);
          const lobeR = lobeL.clone();
          lobeR.position.set(0.75, 0, 0);
          root.add(lobeL, lobeR);

          return {
            onFrame: ({elapsed, values: v}) => {
              const deg = Math.round(v.degree ?? 1);
              const isSn2 = deg === 1;
              const phase = (Math.sin(elapsed * 1.6) + 1) * 0.5;

              lobeL.visible = !isSn2;
              lobeR.visible = !isSn2;
              xAtom.visible = isSn2;

              if (isSn2) {
                nuAtom.position.set(-2.5 + phase * 1.35, 0, 0);
                xAtom.position.set(1.15 + phase * 1.45, 0, 0);
                // Smooth Walden umbrella tilt from +20 deg to -20 deg
                const umbrellaTilt = THREE.MathUtils.lerp(0.36, -0.36, phase);
                rGroups.forEach((g) => {
                  g.rotation.z = umbrellaTilt;
                });
              } else {
                nuAtom.position.set(Math.sin(elapsed * 2.1) * 2.2, 0.5, Math.cos(elapsed * 2.1) * 0.6);
                rGroups.forEach((g) => {
                  g.rotation.z = 0; // Flat trigonal planar sp2
                });
              }
            },
          };
        }

        case 'chem-alcohols-phenols': {
          // 3D Hexagonal Aromatic Ring + Delocalized Pi Torus + O- group + Acidity Tower
          const mol = new THREE.Group();
          mol.position.set(-1.1, 0.15, 0);
          const cMat = createGlossyMaterial(0x2a2521, {roughness: 0.28, metalness: 0.2});
          const bondMat = createGlossyMaterial(0xd6cfc2, {metalness: 0.4});
          const cPts: THREE.Vector3[] = [];
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const p = new THREE.Vector3(Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0);
            cPts.push(p);
            const s = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), cMat);
            s.position.copy(p);
            mol.add(s);
          }
          for (let i = 0; i < 6; i++) {
            mol.add(createCylinderBetween(cPts[i], cPts[(i + 1) % 6], 0.05, bondMat));
          }
          const piTorus = new THREE.Mesh(
            new THREE.TorusGeometry(0.58, 0.055, 18, 56),
            createGlossyMaterial(LAB_COLORS.sageBright, {emissive: LAB_COLORS.sage, emissiveIntensity: 0.45}),
          );
          const oAtom = new THREE.Mesh(
            new THREE.SphereGeometry(0.28, 28, 20),
            createGlossyMaterial(LAB_COLORS.terracottaBright, {emissive: LAB_COLORS.terracotta, emissiveIntensity: 0.5}),
          );
          oAtom.position.set(0, 1.65, 0);
          mol.add(piTorus, oAtom, createCylinderBetween(cPts[0].clone().set(0, 1.0, 0), oAtom.position, 0.05, bondMat));
          root.add(mol);

          const acidBar = new THREE.Mesh(
            new THREE.BoxGeometry(0.75, 2.2, 0.75),
            createGlossyMaterial(LAB_COLORS.terracottaBright, {emissive: LAB_COLORS.terracotta, emissiveIntensity: 0.25}),
          );
          acidBar.position.set(1.9, -0.1, 0);
          root.add(acidBar);

          return {
            onFrame: ({dt, elapsed, values: v}) => {
              const idx = Math.round(v.compound ?? 2);
              const pkas = [15.9, 10.26, 10.0, 7.15, 0.38];
              const pka = pkas[idx] ?? 10.0;
              piTorus.visible = idx !== 0;
              mol.rotation.y = Math.sin(elapsed * 0.7) * 0.45;
              const hScale = Math.max(0.15, (16.5 - pka) / 16.5);
              acidBar.scale.y = THREE.MathUtils.damp(acidBar.scale.y, hScale, 12, dt);
              acidBar.position.y = -1.2 + acidBar.scale.y * 1.1;
            },
          };
        }

        case 'chem-carbonyls': {
          // 3D Sp2 Planar Carbonyl C=O with 107 deg Burgi-Dunitz Attack
          const cAtom = new THREE.Mesh(
            new THREE.SphereGeometry(0.4, 32, 24),
            createGlossyMaterial(0x2a2521, {roughness: 0.25}),
          );
          const oAtom = new THREE.Mesh(
            new THREE.SphereGeometry(0.34, 32, 24),
            createGlossyMaterial(LAB_COLORS.terracottaBright, {emissive: LAB_COLORS.terracotta, emissiveIntensity: 0.45}),
          );
          oAtom.position.set(0, 1.25, 0);
          const bMat = createGlossyMaterial(0xd6cfc2, {metalness: 0.5});
          const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.15, 20), bMat);
          b1.position.set(-0.09, 0.62, 0);
          const b2 = b1.clone();
          b2.position.set(0.09, 0.62, 0);

          const nu = new THREE.Mesh(
            new THREE.SphereGeometry(0.28, 28, 20),
            createGlossyMaterial(LAB_COLORS.sageBright, {emissive: LAB_COLORS.sage, emissiveIntensity: 0.6}),
          );
          root.add(cAtom, oAtom, b1, b2, nu);

          return {
            onFrame: ({elapsed}) => {
              const t = (Math.sin(elapsed * 1.9) + 1) * 0.5;
              // 107 deg angle from C=O axis (pointing down-left in 3D)
              const ang = (107 * Math.PI) / 180;
              const dist = THREE.MathUtils.lerp(2.5, 1.05, t);
              nu.position.set(-Math.sin(ang) * dist, Math.cos(ang) * dist, 0.35 * (1 - t));
            },
          };
        }

        case 'chem-amines': {
          // 3D Pyramidal Amine Center + 5 3D Basicity Comparison Towers
          const nAtom = new THREE.Mesh(
            new THREE.SphereGeometry(0.36, 32, 24),
            createGlossyMaterial(LAB_COLORS.cobaltBright, {emissive: LAB_COLORS.cobalt, emissiveIntensity: 0.45}),
          );
          nAtom.position.set(-1.85, 0.35, 0);
          const lonePair = new THREE.Mesh(
            new THREE.SphereGeometry(0.24, 24, 18),
            createGlassMaterial(LAB_COLORS.amberBright, 0.55),
          );
          lonePair.scale.set(0.85, 1.45, 0.85);
          lonePair.position.set(-1.85, 0.95, 0);
          root.add(nAtom, lonePair);

          const bars = [0, 1, 2, 3, 4].map((i) => {
            const m = new THREE.Mesh(
              new THREE.BoxGeometry(0.45, 2.0, 0.45),
              createGlossyMaterial(LAB_COLORS.sage, {roughness: 0.3}),
            );
            m.position.set(-0.2 + i * 0.72, -0.3, 0);
            root.add(m);
            return m;
          });

          return {
            onFrame: ({dt, values: v}) => {
              const aType = Math.round(v.amineType ?? 2);
              const isAq = Math.round(v.phase ?? 1) === 1;
              const aqPkb = [4.75, 3.29, 3.0, 3.25, 9.38];
              const gasPkb = [5.8, 4.1, 3.6, 3.2, 9.5];
              bars.forEach((b, i) => {
                const val = isAq ? aqPkb[i] : gasPkb[i];
                const h = Math.max(0.18, ((10.2 - val) / 7.5));
                b.scale.y = THREE.MathUtils.damp(b.scale.y, h, 12, dt);
                b.position.y = -1.35 + b.scale.y;
                const mat = b.material as THREE.MeshStandardMaterial;
                mat.color.setHex(i === aType ? LAB_COLORS.terracottaBright : LAB_COLORS.sage);
              });
            },
          };
        }

        case 'chem-biomolecules': {
          // 3D Glucose Pyranose Ring with Flipping Anomeric C1 -OH + Zwitterion Balance
          const ringGroup = new THREE.Group();
          const cMat = createGlossyMaterial(0x2a2521, {roughness: 0.28});
          const oMat = createGlossyMaterial(LAB_COLORS.terracottaBright, {roughness: 0.25});
          const bMat = createGlossyMaterial(0xd6cfc2, {metalness: 0.4});
          const pts: THREE.Vector3[] = [];
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const yPuck = i % 2 === 0 ? 0.14 : -0.14;
            const p = new THREE.Vector3(Math.cos(a) * 1.15, yPuck, Math.sin(a) * 1.15);
            pts.push(p);
            const atom = new THREE.Mesh(
              new THREE.SphereGeometry(0.22, 18, 14),
              i === 5 ? oMat : cMat,
            );
            atom.position.copy(p);
            ringGroup.add(atom);
          }
          for (let i = 0; i < 6; i++) {
            ringGroup.add(createCylinderBetween(pts[i], pts[(i + 1) % 6], 0.055, bMat));
          }
          const anomericOH = new THREE.Mesh(
            new THREE.SphereGeometry(0.24, 18, 14),
            createGlossyMaterial(LAB_COLORS.sageBright, {emissive: LAB_COLORS.sage, emissiveIntensity: 0.45}),
          );
          ringGroup.add(anomericOH);
          root.add(ringGroup);

          return {
            onFrame: ({elapsed, values: v}) => {
              ringGroup.rotation.y = elapsed * 0.42;
              const beta = (v.betaPct ?? 64) / 100;
              // Anomeric C1 at pts[0]: beta is equatorial/up, alpha is axial/down
              anomericOH.position.set(1.65, THREE.MathUtils.lerp(-0.8, 0.55, beta), 0);
            },
          };
        }

        default:
          return {onFrame: () => {}};
      }
    },
    [spec.engine],
  );

  return (
    <Quadra3DCanvas
      sceneKey={spec.id}
      values={values}
      isPlaying={isPlaying}
      releaseSignal={releaseSignal}
      onUpdateValue={onUpdateValue}
      setupScene={setupScene}
    />
  );
}
