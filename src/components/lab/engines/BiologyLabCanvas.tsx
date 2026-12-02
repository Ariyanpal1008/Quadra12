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
  createGlassMaterial,
  createGlossyMaterial,
  createGlowRing,
  createLabelSprite,
} from './threeHelpers';

const _vTmp = new THREE.Vector3();

function snapToStep(val: number, min: number, max: number, step = 1): number {
  const clamped = Math.max(min, Math.min(max, val));
  return Number((Math.round(clamped / step) * step).toFixed(2));
}

export function BiologyLabCanvas({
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
        case 'bio-flower': {
          // 1. Translucent 3D Carpel / Pistil Profile via LatheGeometry (Ovary -> Style -> Stigma)
          const pistilPts = [
            new THREE.Vector2(0.01, -1.65),
            new THREE.Vector2(0.92, -1.55),
            new THREE.Vector2(1.22, -0.95),
            new THREE.Vector2(1.08, -0.35),
            new THREE.Vector2(0.32, 0.15),
            new THREE.Vector2(0.24, 1.38),
            new THREE.Vector2(0.68, 1.72),
            new THREE.Vector2(0.45, 1.85),
          ];
          const pistilGeo = new THREE.LatheGeometry(pistilPts, 56);
          const pistilMat = createGlassMaterial(0xf2a799, 0.32);
          const pistil = new THREE.Mesh(pistilGeo, pistilMat);
          root.add(pistil);

          // Inner Translucent Ovule / Embryo Sac Chamber
          const ovule = new THREE.Mesh(
            new THREE.SphereGeometry(0.68, 36, 26),
            createGlassMaterial(0xa7f3d0, 0.28),
          );
          ovule.scale.set(0.88, 1.15, 0.88);
          ovule.position.set(0, -0.92, 0);
          root.add(ovule);

          // 3 Antipodal Cells (Chalazal upper pole of embryo sac)
          const antipodalMat = createGlossyMaterial(0x9c9387, {roughness: 0.4});
          [-0.18, 0, 0.18].forEach((xOff, i) => {
            const anti = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), antipodalMat);
            anti.position.set(xOff, -0.36 + (i === 1 ? 0.05 : 0), 0);
            root.add(anti);
          });

          // 2 Central Polar Nuclei (glowing Amber -> becomes Triple Fusion PEN)
          const polarMat = createGlossyMaterial(LAB_COLORS.amberBright, {
            emissive: LAB_COLORS.amber,
            emissiveIntensity: 0.45,
          });
          const polar1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 18), polarMat);
          polar1.position.set(-0.08, -0.86, 0);
          const polar2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 18), polarMat);
          polar2.position.set(0.08, -0.86, 0);
          root.add(polar1, polar2);

          // Egg Cell (glowing Terracotta-Rose -> Syngamy Zygote) + 2 Synergids
          const eggMat = createGlossyMaterial(LAB_COLORS.terracottaBright, {
            emissive: LAB_COLORS.terracotta,
            emissiveIntensity: 0.45,
          });
          const egg = new THREE.Mesh(new THREE.SphereGeometry(0.125, 24, 18), eggMat);
          egg.position.set(0, -1.28, 0.05);
          const synMat = createGlossyMaterial(0xcbc3b6, {roughness: 0.35});
          const syn1 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), synMat);
          syn1.position.set(-0.18, -1.38, 0);
          const syn2 = syn1.clone();
          syn2.position.set(0.18, -1.38, 0);
          root.add(egg, syn1, syn2);

          // Golden Pollen Grain atop Stigma
          const pollen = new THREE.Mesh(
            new THREE.SphereGeometry(0.2, 28, 22),
            createGlossyMaterial(LAB_COLORS.gold, {
              emissive: LAB_COLORS.amber,
              emissiveIntensity: 0.4,
              roughness: 0.25,
            }),
          );
          pollen.position.set(0, 1.88, 0);
          root.add(pollen);

          // Growing 3D Pollen Tube Path (Stigma -> Style -> Micropyle curve -> Synergid)
          const fullTubeCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 1.82, 0),
            new THREE.Vector3(0, 1.15, 0),
            new THREE.Vector3(0, 0.25, 0),
            new THREE.Vector3(0.45, -0.45, 0.12),
            new THREE.Vector3(0.42, -1.25, 0.14),
            new THREE.Vector3(0.04, -1.52, 0.06),
            new THREE.Vector3(0, -1.26, 0.04),
          ]);
          const tubeMat = createGlossyMaterial(LAB_COLORS.sageBright, {
            emissive: LAB_COLORS.sage,
            emissiveIntensity: 0.55,
            roughness: 0.2,
          });
          let tubeMesh: THREE.Mesh | null = null;
          let lastTubeBuildPct = -1;

          // Two Male Gamete Nuclei inside Tube Tip
          const gameteMat = createGlossyMaterial(LAB_COLORS.cyan, {
            emissive: LAB_COLORS.cyan,
            emissiveIntensity: 0.85,
          });
          const gamete1 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), gameteMat);
          const gamete2 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), gameteMat);
          root.add(gamete1, gamete2);

          // Draggable Tube Tip Handle
          const tipGroup = new THREE.Group();
          const tipRing = createGlowRing(LAB_COLORS.sageBright, 0.34);
          tipRing.rotation.x = 0; // face camera
          const tipHit = new THREE.Mesh(
            new THREE.SphereGeometry(0.7, 12, 10),
            new THREE.MeshBasicMaterial({visible: false}),
          );
          tipGroup.add(tipRing, tipHit);
          root.add(tipGroup);

          // Labels
          const lblStigma = createLabelSprite('Stigma', {scale: 0.0075});
          lblStigma.position.set(1.1, 1.75, 0);
          const lblOvary = createLabelSprite('Ovule & Embryo Sac', {scale: 0.0075});
          lblOvary.position.set(-1.6, -0.9, 0);
          root.add(lblStigma, lblOvary);

          let autoGrowActive = false;
          let simPct = ctx.values.tubePct ?? 75;
          let lastPropPct = simPct;

          const rebuildTubeMesh = (pct: number) => {
            if (tubeMesh) {
              tubeMesh.geometry.dispose();
              root.remove(tubeMesh);
              tubeMesh = null;
            }
            const frac = Math.max(0.04, Math.min(1, pct / 100));
            const segPts: THREE.Vector3[] = [];
            const steps = 32;
            for (let i = 0; i <= steps; i++) {
              segPts.push(fullTubeCurve.getPointAt((i / steps) * frac));
            }
            const subCurve = new THREE.CatmullRomCurve3(segPts);
            tubeMesh = new THREE.Mesh(
              new THREE.TubeGeometry(subCurve, 44, 0.068, 16, false),
              tubeMat,
            );
            root.add(tubeMesh);
          };

          const handles: QuadraDraggableHandle[] = [
            {
              hitbox: tipHit,
              glowRing: tipRing,
              planeNormal: new THREE.Vector3(0, 0, 1),
              planePoint: new THREE.Vector3(0, 0, 0),
              onDragWorld: (pt, dCtx) => {
                autoGrowActive = false;
                // Map Y height (1.8 down to -1.55) directly to pollen tube progress 0..100%
                const pct = snapToStep(((1.8 - pt.y) / 3.35) * 100, 0, 100, 5);
                simPct = pct;
                lastPropPct = pct;
                dCtx.onUpdateValue?.('tubePct', pct);
                fullTubeCurve.getPointAt(Math.max(0.01, pct / 100), _vTmp);
                return _vTmp.clone();
              },
            },
          ];

          return {
            handles,
            onFrame: ({dt, elapsed, values: v, isPlaying: playing, releasedThisFrame, onUpdateValue: upd}) => {
              const incomingPct = v.tubePct ?? 75;
              if (Math.abs(incomingPct - lastPropPct) > 0.5) {
                simPct = incomingPct;
                lastPropPct = incomingPct;
                autoGrowActive = false;
              }
              if (releasedThisFrame) {
                simPct = 0;
                lastPropPct = 0;
                autoGrowActive = true;
              }

              // Real sucrose-modulated pollen tube elongation integration
              if (autoGrowActive && playing) {
                const suc = v.sucrosePct ?? 10;
                const optSuc = Math.exp(-Math.pow((suc - 10) / 8, 2));
                const growthRatePctPerSec = 24 * Math.max(0.25, optSuc);
                simPct = Math.min(100, simPct + growthRatePctPerSec * dt);
                const stepped = snapToStep(simPct, 0, 100, 5);
                if (stepped !== lastPropPct) {
                  lastPropPct = stepped;
                  upd?.('tubePct', stepped);
                }
                if (simPct >= 100) {
                  autoGrowActive = false;
                }
              }

              if (Math.abs(simPct - lastTubeBuildPct) > 0.4) {
                lastTubeBuildPct = simPct;
                rebuildTubeMesh(simPct);
              }

              const tipFrac = Math.max(0.02, Math.min(1, simPct / 100));
              fullTubeCurve.getPointAt(tipFrac, _vTmp);
              tipGroup.position.copy(_vTmp);

              const fertilized = simPct >= 95;
              if (!fertilized) {
                fullTubeCurve.getPointAt(Math.max(0.01, tipFrac - 0.04), gamete1.position);
                fullTubeCurve.getPointAt(Math.max(0.01, tipFrac - 0.08), gamete2.position);
                egg.scale.setScalar(1);
                polar1.scale.setScalar(1);
                polar2.scale.setScalar(1);
                polarMat.emissiveIntensity = 0.45;
              } else {
                // Syngamy (Gamete1 -> Egg) + Triple Fusion (Gamete2 -> Polar Nuclei)
                gamete1.position.lerp(egg.position, 0.85);
                gamete2.position.lerp(polar1.position, 0.85);
                const pulse = 1 + Math.sin(elapsed * 5) * 0.14;
                egg.scale.setScalar(1.28 * pulse);
                polar1.scale.setScalar(1.22 * pulse);
                polar2.scale.setScalar(1.22 * pulse);
                polarMat.emissiveIntensity = 0.95;
              }

              // Subtle ploidy visual sizing
              const femP = (v.femalePloidy ?? 2) / 2;
              const maleP = (v.malePloidy ?? 2) / 2;
              pollen.scale.setScalar(0.85 + maleP * 0.14);
              ovule.scale.set(0.82 + femP * 0.06, 1.15, 0.82 + femP * 0.06);
            },
          };
        }

        case 'bio-menstrual': {
          // 3D Endometrial Thickness Terrain Wave + Developing Ovarian Follicle Sphere
          const waveBars = Array.from({length: 28}, (_, i) => {
            const m = new THREE.Mesh(
              new THREE.BoxGeometry(0.18, 1, 0.55),
              createGlossyMaterial(LAB_COLORS.terracotta, {roughness: 0.35}),
            );
            m.position.set(-2.9 + i * 0.215, -0.75, 0);
            root.add(m);
            return m;
          });

          const follicle = new THREE.Mesh(
            new THREE.SphereGeometry(0.45, 24, 18),
            createGlossyMaterial(LAB_COLORS.amberBright, {
              emissive: LAB_COLORS.amber,
              emissiveIntensity: 0.4,
            }),
          );
          follicle.position.set(0, 1.1, 0);
          const fRing = createGlowRing(LAB_COLORS.cream, 0.56);
          follicle.add(fRing);
          const fHit = new THREE.Mesh(
            new THREE.SphereGeometry(0.75, 12, 10),
            new THREE.MeshBasicMaterial({visible: false}),
          );
          follicle.add(fHit);
          root.add(follicle);

          const handles: QuadraDraggableHandle[] = [
            {
              hitbox: fHit,
              glowRing: fRing,
              planeNormal: new THREE.Vector3(0, 0, 1),
              planePoint: new THREE.Vector3(0, 1.1, 0),
              onDragWorld: (pt, dCtx) => {
                const len = Math.round(dCtx.values.cycleLen ?? 28);
                const frac = THREE.MathUtils.clamp((pt.x + 2.9) / 5.8, 0, 1);
                const day = snapToStep(1 + frac * (len - 1), 1, len, 1);
                dCtx.onUpdateValue?.('day', day);
                return new THREE.Vector3(-2.9 + ((day - 1) / Math.max(1, len - 1)) * 5.8, 1.1, 0);
              },
            },
          ];

          return {
            handles,
            onFrame: ({values: v}) => {
              const day = Math.round(v.day ?? 14);
              const len = Math.round(v.cycleLen ?? 28);
              const ovDay = Math.max(10, len - 14);

              waveBars.forEach((b, i) => {
                const d = i + 1;
                b.visible = d <= len;
                const h =
                  d <= 5
                    ? 0.35
                    : d <= ovDay
                      ? 0.35 + ((d - 5) / Math.max(1, ovDay - 5)) * 0.9
                      : 1.25 + ((d - ovDay) / 14) * 0.35;
                b.scale.y = h;
                b.position.y = -1.25 + h * 0.5;
                const mat = b.material as THREE.MeshStandardMaterial;
                mat.color.setHex(
                  d === day
                    ? LAB_COLORS.sageBright
                    : Math.abs(d - ovDay) <= 1
                      ? LAB_COLORS.amberBright
                      : LAB_COLORS.terracotta,
                );
              });

              const curX = -2.9 + ((day - 1) / Math.max(1, len - 1)) * 5.8;
              follicle.position.set(curX, 1.1, 0);
              const fScale = day < ovDay ? 0.5 + (day / ovDay) * 0.7 : Math.abs(day - ovDay) <= 1 ? 1.35 : 0.9;
              follicle.scale.setScalar(fScale);
              const fMat = follicle.material as THREE.MeshStandardMaterial;
              fMat.color.setHex(
                Math.abs(day - ovDay) <= 1
                  ? LAB_COLORS.sageBright
                  : day > ovDay
                    ? LAB_COLORS.amberBright
                    : LAB_COLORS.terracottaBright,
              );
            },
          };
        }

        case 'bio-reproductive-health': {
          // 3D Copper-T IUD / Barrier Ring / Capsule Model + Efficacy Ring Gauge
          const tGroup = new THREE.Group();
          const stem = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.11, 2.1, 20),
            createGlossyMaterial(LAB_COLORS.cream, {roughness: 0.3}),
          );
          const arm = new THREE.Mesh(
            new THREE.CylinderGeometry(0.09, 0.09, 1.85, 20),
            createGlossyMaterial(LAB_COLORS.cream, {roughness: 0.3}),
          );
          arm.rotation.z = Math.PI / 2;
          arm.position.y = 0.95;
          const copperCoil = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.14, 1.1, 24),
            createGlossyMaterial(LAB_COLORS.copper, {metalness: 0.8, roughness: 0.22}),
          );
          tGroup.add(stem, arm, copperCoil);
          root.add(tGroup);

          const effRing = new THREE.Mesh(
            new THREE.TorusGeometry(1.75, 0.09, 14, 48),
            createGlossyMaterial(LAB_COLORS.sageBright, {emissive: LAB_COLORS.sage, emissiveIntensity: 0.4}),
          );
          root.add(effRing);

          return {
            onFrame: ({elapsed, values: v}) => {
              const idx = Math.round(v.methodIdx ?? 2);
              const fails = [24, 13, 0.8, 7, 0.2];
              const eff = (100 - (fails[idx] ?? 0.8)) / 100;
              tGroup.rotation.y = elapsed * 0.55;
              copperCoil.visible = idx === 2;
              arm.visible = idx !== 3;
              effRing.scale.setScalar(0.6 + eff * 0.55);
            },
          };
        }

        case 'bio-punnett': {
          // 3D Mendelian Punnett Checkerboard Plinth with Phenotype Pillars
          const pillars: THREE.Mesh[] = [];
          const pGeo = new THREE.BoxGeometry(0.7, 1, 0.7);
          for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
              const m = new THREE.Mesh(
                pGeo,
                createGlossyMaterial(LAB_COLORS.sageBright, {roughness: 0.28}),
              );
              m.position.set((c - 1.5) * 0.95, -0.5, (r - 1.5) * 0.95);
              m.castShadow = true;
              pillars.push(m);
              root.add(m);
            }
          }

          return {
            onFrame: ({dt, elapsed, values: v}) => {
              const mode = Math.round(v.crossMode ?? 1);
              const isDi = mode === 2;
              const size = isDi ? 4 : 2;
              root.rotation.y = Math.sin(elapsed * 0.3) * 0.2;

              pillars.forEach((p, idx) => {
                const r = Math.floor(idx / 4);
                const c = idx % 4;
                p.visible = r < size && c < size;
                if (!p.visible) return;
                p.position.x = (c - (size - 1) * 0.5) * 1.15;
                p.position.z = (r - (size - 1) * 0.5) * 1.15;
                const mat = p.material as THREE.MeshStandardMaterial;
                const domCount = (r < size - 1 ? 1 : 0) + (c < size - 1 ? 1 : 0);
                const h = isDi ? 0.45 + domCount * 0.45 : mode === 0 ? (r === 1 && c === 1 ? 0.5 : 1.4) : 1.0;
                p.scale.y = THREE.MathUtils.damp(p.scale.y, h, 12, dt);
                p.position.y = -1.2 + p.scale.y * 0.5;
                mat.color.setHex(
                  domCount === 2 ? LAB_COLORS.sageBright : domCount === 1 ? LAB_COLORS.cobaltBright : LAB_COLORS.terracottaBright,
                );
              });
            },
          };
        }

        case 'bio-molecular': {
          // 3D Rotating DNA Double Helix + Meselson-Stahl CsCl Centrifuge Glass Tube
          const helix = new THREE.Group();
          helix.position.set(-1.35, 0.1, 0);
          const sMatA = createGlossyMaterial(LAB_COLORS.terracottaBright, {emissive: LAB_COLORS.terracotta, emissiveIntensity: 0.25});
          const sMatB = createGlossyMaterial(LAB_COLORS.cobaltBright, {emissive: LAB_COLORS.cobalt, emissiveIntensity: 0.25});
          const rungMat = createGlossyMaterial(LAB_COLORS.amberBright, {roughness: 0.3});
          const beadGeo = new THREE.SphereGeometry(0.11, 22, 16);
          const rungGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.3, 16);
          for (let i = 0; i < 16; i++) {
            const t = i / 15;
            const y = (t - 0.5) * 2.8;
            const ang = t * Math.PI * 3;
            const x = Math.cos(ang) * 0.65;
            const z = Math.sin(ang) * 0.65;

            const n1 = new THREE.Mesh(beadGeo, sMatA);
            n1.position.set(x, y, z);
            const n2 = new THREE.Mesh(beadGeo, sMatB);
            n2.position.set(-x, y, -z);
            const rung = new THREE.Mesh(rungGeo, rungMat);
            rung.position.set(0, y, 0);
            rung.rotation.z = Math.PI / 2;
            rung.rotation.y = -ang;
            helix.add(n1, n2, rung);
          }
          root.add(helix);

          // CsCl Tube
          const csTube = new THREE.Mesh(
            new THREE.CylinderGeometry(0.72, 0.72, 2.4, 28, 1, true),
            createGlassMaterial(0xdbeafe, 0.26),
          );
          csTube.position.set(1.75, 0.1, 0);
          root.add(csTube);

          const bandHeavy = new THREE.Mesh(
            new THREE.CylinderGeometry(0.64, 0.64, 0.18, 24),
            createGlossyMaterial(LAB_COLORS.terracottaBright, {emissive: LAB_COLORS.terracotta, emissiveIntensity: 0.5}),
          );
          bandHeavy.position.set(1.75, -0.7, 0);
          const bandHybrid = new THREE.Mesh(
            new THREE.CylinderGeometry(0.64, 0.64, 0.18, 24),
            createGlossyMaterial(LAB_COLORS.cobaltBright, {emissive: LAB_COLORS.cobalt, emissiveIntensity: 0.5}),
          );
          bandHybrid.position.set(1.75, 0.1, 0);
          const bandLight = new THREE.Mesh(
            new THREE.CylinderGeometry(0.64, 0.64, 0.18, 24),
            createGlossyMaterial(LAB_COLORS.sageBright, {emissive: LAB_COLORS.sage, emissiveIntensity: 0.5}),
          );
          bandLight.position.set(1.75, 0.85, 0);
          root.add(bandHeavy, bandHybrid, bandLight);

          return {
            onFrame: ({elapsed, values: v}) => {
              helix.rotation.y = elapsed * 0.7;
              const gen = Math.round(v.generations ?? 2);
              const fracHybrid = gen === 0 ? 0 : Math.min(1, 2 * Math.pow(0.5, gen));
              const fracLight = Math.max(0, 1 - fracHybrid - (gen === 0 ? 1 : 0));
              bandHeavy.visible = gen === 0;
              bandHybrid.visible = fracHybrid > 0.01;
              bandLight.visible = fracLight > 0.01;
              bandHybrid.scale.y = 0.5 + fracHybrid * 1.3;
              bandLight.scale.y = 0.5 + fracLight * 1.3;
            },
          };
        }

        case 'bio-hardy-weinberg': {
          const cols = [LAB_COLORS.sageBright, LAB_COLORS.cobaltBright, LAB_COLORS.terracottaBright];
          const bars = cols.map((c, i) => {
            const m = new THREE.Mesh(
              new THREE.BoxGeometry(0.95, 2.4, 0.95),
              createGlossyMaterial(c, {emissive: c, emissiveIntensity: 0.25}),
            );
            m.position.set((i - 1) * 1.6, 0, 0);
            m.castShadow = true;
            root.add(m);
            return m;
          });

          return {
            onFrame: ({dt, values: v}) => {
              const p = v.pFreq ?? 0.6;
              const q = 1 - p;
              const vals = [p * p, 2 * p * q, q * q];
              bars.forEach((b, i) => {
                const h = Math.max(0.08, vals[i]);
                b.scale.y = THREE.MathUtils.damp(b.scale.y, h, 12, dt);
                b.position.y = -1.2 + b.scale.y * 1.2;
              });
            },
          };
        }

        case 'bio-immunity': {
          // 3D Y-shaped IgG Antibody H2L2 + Docking Antigens + Titre Pillars
          const abGroup = new THREE.Group();
          abGroup.position.set(-1.3, 0.1, 0);
          const hMat = createGlossyMaterial(LAB_COLORS.terracottaBright, {roughness: 0.26});
          const lMat = createGlossyMaterial(LAB_COLORS.cobaltBright, {roughness: 0.26});

          const fcStem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.25, 24), hMat);
          fcStem.position.y = -0.6;
          const fabL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.1, 24), hMat);
          fabL.position.set(-0.42, 0.42, 0);
          fabL.rotation.z = 0.65;
          const fabR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.1, 24), hMat);
          fabR.position.set(0.42, 0.42, 0);
          fabR.rotation.z = -0.65;

          const lightL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.72, 20), lMat);
          lightL.position.set(-0.68, 0.5, 0);
          lightL.rotation.z = 0.65;
          const lightR = lightL.clone();
          lightR.position.set(0.68, 0.5, 0);
          lightR.rotation.z = -0.65;

          abGroup.add(fcStem, fabL, fabR, lightL, lightR);
          root.add(abGroup);

          const igmBar = new THREE.Mesh(
            new THREE.BoxGeometry(0.7, 1.5, 0.7),
            createGlossyMaterial(0x787066, {roughness: 0.35}),
          );
          igmBar.position.set(1.2, -0.45, 0);
          const iggBar = new THREE.Mesh(
            new THREE.BoxGeometry(0.7, 2.3, 0.7),
            createGlossyMaterial(LAB_COLORS.sageBright, {emissive: LAB_COLORS.sage, emissiveIntensity: 0.3}),
          );
          iggBar.position.set(2.2, -0.1, 0);
          root.add(igmBar, iggBar);

          return {
            onFrame: ({dt, elapsed, values: v}) => {
              abGroup.rotation.y = Math.sin(elapsed * 0.8) * 0.45;
              const dose = v.antigenDose ?? 60;
              const mem = v.memoryEff ?? 85;
              const prim = THREE.MathUtils.clamp((dose * 0.35) / 60, 0.15, 1.0);
              const sec = THREE.MathUtils.clamp((dose * (1.1 + (mem / 100) * 0.9)) / 140, 0.3, 1.25);
              igmBar.scale.y = THREE.MathUtils.damp(igmBar.scale.y, prim, 12, dt);
              igmBar.position.y = -1.2 + igmBar.scale.y * 0.75;
              iggBar.scale.y = THREE.MathUtils.damp(iggBar.scale.y, sec, 12, dt);
              iggBar.position.y = -1.2 + iggBar.scale.y * 1.15;
            },
          };
        }

        case 'bio-microbes': {
          // 3D Aeration Bioreactor Tank + Lifting Methanogenic Biogas Dome
          const tank = new THREE.Mesh(
            new THREE.CylinderGeometry(1.15, 1.15, 1.9, 44, 1, true),
            createGlassMaterial(0x93c5fd, 0.28),
          );
          tank.position.set(-1.55, -0.2, 0);
          root.add(tank);

          const bubbleGeo = new THREE.SphereGeometry(0.09, 20, 16);
          const bubbles = Array.from({length: 14}, (_, i) => {
            const b = new THREE.Mesh(
              bubbleGeo,
              createGlossyMaterial(0xbfdbfe, {emissive: 0x60a5fa, emissiveIntensity: 0.45}),
            );
            b.userData = {
              x: -1.55 + Math.cos(i * 1.7) * 0.68,
              z: Math.sin(i * 1.7) * 0.68,
              off: i * 0.25,
            };
            root.add(b);
            return b;
          });

          const digBase = new THREE.Mesh(
            new THREE.CylinderGeometry(1.1, 1.1, 1.2, 44),
            createGlossyMaterial(0x4a423a, {roughness: 0.6}),
          );
          digBase.position.set(1.55, -0.65, 0);
          const dome = new THREE.Mesh(
            new THREE.SphereGeometry(1.05, 44, 24, 0, Math.PI * 2, 0, Math.PI / 2),
            createGlossyMaterial(LAB_COLORS.terracotta, {metalness: 0.25, roughness: 0.35}),
          );
          dome.position.set(1.55, -0.05, 0);
          root.add(digBase, dome);

          return {
            onFrame: ({dt, elapsed, values: v}) => {
              const temp = v.digTempC ?? 37;
              const lift = Math.max(0.05, Math.exp(-Math.pow((temp - 37) / 14, 2)) * 0.85);
              dome.position.y = THREE.MathUtils.damp(dome.position.y, -0.05 + lift, 10, dt);

              bubbles.forEach((b) => {
                const {x, z, off} = b.userData as {x: number; z: number; off: number};
                b.position.set(x, -1.0 + ((elapsed * 0.85 + off) % 1.7), z);
              });
            },
          };
        }

        case 'bio-biotech-pcr': {
          // 3D Dark Agarose Gel Slab with Fluorescent Migrating DNA Bands
          const gelTray = new THREE.Mesh(
            new THREE.BoxGeometry(3.2, 0.24, 3.6),
            createGlossyMaterial(0x161412, {roughness: 0.45, metalness: 0.1}),
          );
          gelTray.position.y = -0.35;
          root.add(gelTray);

          const ladderMat = createGlossyMaterial(LAB_COLORS.terracottaBright, {
            emissive: LAB_COLORS.terracottaBright,
            emissiveIntensity: 0.85,
          });
          [-1.1, -0.6, -0.1, 0.5, 1.1].forEach((z) => {
            const band = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.14), ladderMat);
            band.position.set(-0.75, -0.19, z);
            root.add(band);
          });

          const sampleBand = new THREE.Mesh(
            new THREE.BoxGeometry(0.75, 0.1, 0.18),
            createGlossyMaterial(LAB_COLORS.sageBright, {
              emissive: LAB_COLORS.sageBright,
              emissiveIntensity: 1.0,
            }),
          );
          sampleBand.position.set(0.65, -0.18, 0);
          root.add(sampleBand);

          return {
            onFrame: ({dt, values: v}) => {
              const cycles = v.cycles ?? 10;
              const fragKb = v.fragKb ?? 1.2;
              const V = v.gelVolt ?? 100;
              const dist = THREE.MathUtils.clamp((1 / Math.sqrt(Math.max(0.1, fragKb))) * (V / 100) * 1.15, 0.25, 2.8);
              sampleBand.position.z = THREE.MathUtils.damp(sampleBand.position.z, -1.45 + dist, 12, dt);
              sampleBand.scale.y = THREE.MathUtils.damp(sampleBand.scale.y, Math.min(2.4, 0.8 + cycles * 0.08), 12, dt);
            },
          };
        }

        case 'bio-biotech-apps': {
          // 3D Midgut Phospholipid Bilayer + Bt Cry Toxin Channel Pores
          const membrane = new THREE.Mesh(
            new THREE.BoxGeometry(5.6, 0.45, 2.4),
            createGlassMaterial(LAB_COLORS.terracotta, 0.48),
          );
          membrane.position.y = -0.25;
          root.add(membrane);

          const poreMat = createGlossyMaterial(LAB_COLORS.amberBright, {
            emissive: LAB_COLORS.terracottaBright,
            emissiveIntensity: 0.7,
          });
          const pores = [-1.4, 0, 1.4].map((x) => {
            const p = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.72, 32, 1, true), poreMat);
            p.position.set(x, -0.25, 0);
            root.add(p);
            return p;
          });

          const toxin = new THREE.Mesh(
            new THREE.IcosahedronGeometry(0.42, 1),
            createGlossyMaterial(LAB_COLORS.terracottaBright, {emissive: LAB_COLORS.terracotta, emissiveIntensity: 0.5}),
          );
          toxin.position.set(0, 1.1, 0);
          root.add(toxin);

          return {
            onFrame: ({elapsed, values: v}) => {
              const ph = v.gutPh ?? 9.2;
              const active = ph >= 8.0;
              pores.forEach((p) => {
                p.visible = active;
              });
              toxin.rotation.y = elapsed * 0.9;
              toxin.position.y = active ? 0.45 + Math.sin(elapsed * 3) * 0.08 : 1.25;
            },
          };
        }

        case 'bio-population': {
          // 3D Verhulst-Pearl Sigmoid Curve Tube & Carrying Capacity Plane K
          const kPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(6.2, 1.6),
            createGlassMaterial(LAB_COLORS.terracottaBright, 0.25),
          );
          kPlane.rotation.x = -Math.PI / 2;
          kPlane.position.y = 1.25;
          root.add(kPlane);

          let curveMesh: THREE.Mesh | null = null;
          let lastSig = '';
          const marker = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 28, 22),
            createGlossyMaterial(LAB_COLORS.amberBright, {emissive: LAB_COLORS.amberBright, emissiveIntensity: 0.8}),
          );
          root.add(marker);

          return {
            onFrame: ({values: v}) => {
              const n0 = v.n0 ?? 50;
              const r = v.r ?? 0.25;
              const K = v.K ?? 1000;
              const t = v.timeT ?? 15;
              const sig = `${n0}-${r}-${K}`;
              if (sig !== lastSig) {
                lastSig = sig;
                if (curveMesh) {
                  curveMesh.geometry.dispose();
                  root.remove(curveMesh);
                }
                const pts: THREE.Vector3[] = [];
                for (let i = 0; i <= 32; i++) {
                  const ti = (i / 32) * 35;
                  const ni = K / (1 + ((K - n0) / Math.max(1, n0)) * Math.exp(-r * ti));
                  pts.push(new THREE.Vector3(-2.8 + (ti / 35) * 5.6, -1.2 + (ni / K) * 2.45, 0));
                }
                curveMesh = new THREE.Mesh(
                  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 56, 0.065, 16, false),
                  createGlossyMaterial(LAB_COLORS.sageBright, {emissive: LAB_COLORS.sage, emissiveIntensity: 0.45}),
                );
                root.add(curveMesh);
              }
              const nCur = K / (1 + ((K - n0) / Math.max(1, n0)) * Math.exp(-r * t));
              marker.position.set(-2.8 + Math.min(1, t / 35) * 5.6, -1.2 + (nCur / K) * 2.45, 0);
            },
          };
        }

        case 'bio-ecosystem': {
          // 4-Tier 3D Ecological Pyramid of Energy (Always Upright)
          const colors = [LAB_COLORS.sageBright, LAB_COLORS.cobaltBright, LAB_COLORS.amberBright, LAB_COLORS.terracottaBright];
          const tiers = colors.map((col, idx) => {
            const w = 3.8 - idx * 0.85;
            const m = new THREE.Mesh(
              new THREE.BoxGeometry(w, 0.52, w),
              createGlossyMaterial(col, {emissive: col, emissiveIntensity: 0.22}),
            );
            m.position.y = -1.05 + idx * 0.65;
            m.castShadow = true;
            root.add(m);
            return m;
          });

          return {
            onFrame: ({dt, elapsed, values: v}) => {
              root.rotation.y = elapsed * 0.25;
              const eta = (v.transferPct ?? 10) / 100;
              tiers.forEach((tier, i) => {
                if (i === 0) return;
                const targetSc = THREE.MathUtils.clamp(Math.pow(eta * 10, i * 0.35), 0.25, 1.35);
                const nextSc = THREE.MathUtils.damp(tier.scale.x, targetSc, 12, dt);
                tier.scale.set(nextSc, 1, nextSc);
              });
            },
          };
        }

        case 'bio-biodiversity': {
          // 3D Forest Patch Grid shrinking dynamically with Habitat Fragmentation %
          const trees: THREE.Group[] = [];
          const trunkMat = createGlossyMaterial(0x5c4033, {roughness: 0.8});
          const crownMat = createGlossyMaterial(LAB_COLORS.sageBright, {roughness: 0.45});
          const trunkGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.5, 16);
          const crownGeo = new THREE.ConeGeometry(0.28, 0.72, 18);
          for (let i = 0; i < 25; i++) {
            const ix = (i % 5) - 2;
            const iz = Math.floor(i / 5) - 2;
            const g = new THREE.Group();
            const trunk = new THREE.Mesh(trunkGeo, trunkMat);
            trunk.position.y = 0.25;
            const crown = new THREE.Mesh(crownGeo, crownMat);
            crown.position.y = 0.7;
            g.add(trunk, crown);
            g.position.set(ix * 0.95, -1.25, iz * 0.95);
            g.userData.hash = (i * 17) % 25;
            trees.push(g);
            root.add(g);
          }

          return {
            onFrame: ({values: v}) => {
              const keep = Math.max(0.05, 1 - (v.lossPct ?? 40) / 100);
              const keepCount = Math.round(keep * 25);
              trees.forEach((t) => {
                t.visible = (t.userData.hash as number) < keepCount;
              });
            },
          };
        }

        default:
          return {onFrame: () => {}};
      }
    },
    [spec.engine],
  );

  const hint =
    spec.engine === 'bio-flower'
      ? 'Drag glowing pollen-tube tip or click Release to grow down style'
      : spec.engine === 'bio-menstrual'
        ? 'Drag Day cursor sphere along cycle · Orbit 3D wave'
        : undefined;

  return (
    <Quadra3DCanvas
      sceneKey={spec.id}
      values={values}
      isPlaying={isPlaying}
      releaseSignal={releaseSignal}
      onUpdateValue={onUpdateValue}
      stageHint={hint}
      setupScene={setupScene}
    />
  );
}
