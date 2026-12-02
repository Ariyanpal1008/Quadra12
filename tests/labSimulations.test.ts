import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {describe, it} from 'node:test';

import {SUBJECTS} from '../src/data/pcmbData';
import {
  ALL_SIMULATIONS,
  BIOLOGY_SIMULATIONS,
  CHEMISTRY_SIMULATIONS,
  LAB_HUB_PATH,
  MATHS_SIMULATIONS,
  PHYSICS_SIMULATIONS,
  SITE_ORIGIN,
  SUBJECT_LAB_HUBS,
  applyVariableInput,
  buildInitialVarState,
  getCanonicalPublicUrl,
  getSimulationByChapterId,
  getSimulationById,
  getSimulationByPath,
  getSubjectHubByPath,
  normalizeRoutePath,
  validateSingleVariable,
} from '../src/data/simulations';

describe('Quadra 12 v3.2 — 50 Interactive PCMB Virtual Lab Simulations Catalog', () => {
  it('covers all 50 NCERT chapters 1:1 (14 Physics, 10 Chemistry, 13 Biology, 13 Mathematics) with unique slugs and paths', () => {
    assert.equal(PHYSICS_SIMULATIONS.length, 14);
    assert.equal(CHEMISTRY_SIMULATIONS.length, 10);
    assert.equal(BIOLOGY_SIMULATIONS.length, 13);
    assert.equal(MATHS_SIMULATIONS.length, 13);
    assert.equal(ALL_SIMULATIONS.length, 50);

    const allChapterIds = SUBJECTS.flatMap((s) => s.chapters.map((c) => c.id));
    assert.equal(allChapterIds.length, 50);

    const seenIds = new Set<string>();
    const seenSlugs = new Set<string>();
    const seenPaths = new Set<string>();

    for (const chId of allChapterIds) {
      const sim = getSimulationByChapterId(chId);
      assert.ok(sim, `Missing interactive simulation for chapter ${chId}`);
      assert.equal(seenIds.has(sim.id), false, `Duplicate simulation ID ${sim.id}`);
      assert.equal(seenSlugs.has(sim.slug), false, `Duplicate simulation slug ${sim.slug}`);
      assert.equal(seenPaths.has(sim.path), false, `Duplicate simulation path ${sim.path}`);

      seenIds.add(sim.id);
      seenSlugs.add(sim.slug);
      seenPaths.add(sim.path);

      assert.ok(sim.seoTitle.length >= 20, `Short seoTitle on ${sim.id}`);
      assert.ok(sim.metaDescription.length >= 40, `Short metaDescription on ${sim.id}`);
      assert.ok(sim.keywords.length >= 3, `Insufficient SEO keywords on ${sim.id}`);
      assert.ok(sim.formulas.length >= 1, `Missing formulas on ${sim.id}`);
      assert.ok(sim.explanation.length >= 25, `Short explanation on ${sim.id}`);
      assert.ok(sim.observationGuide.length >= 1, `Missing observationGuide on ${sim.id}`);
      assert.ok(sim.instructions.length >= 2, `Short instructions on ${sim.id}`);
      assert.ok(sim.guidedSteps.length >= 1, `Missing guidedSteps on ${sim.id}`);
      assert.equal(sim.quiz.length, 3, `Expected 3 quiz questions on ${sim.id}`);

      for (const q of sim.quiz) {
        assert.equal(q.options.length, 4);
        assert.ok([0, 1, 2, 3].includes(q.correctIndex));
        assert.ok(q.prompt.trim().length > 5);
        assert.ok(q.explanation.trim().length > 5);
      }

      for (const relId of sim.relatedIds) {
        assert.ok(getSimulationById(relId), `Unresolved relatedId ${relId} in ${sim.id}`);
      }
    }
  });

  it('computes finite metrics and charts cleanly at defaults, min bounds, and max bounds across all 50 simulations', () => {
    for (const sim of ALL_SIMULATIONS) {
      assert.ok(sim.variables.length >= 2, `Expected at least 2 variables in ${sim.id}`);

      const defaultState = buildInitialVarState(sim);
      assert.equal(defaultState.hasErrors, false);

      const minValues: Record<string, number> = {};
      const maxValues: Record<string, number> = {};

      for (const v of sim.variables) {
        assert.ok(v.min <= v.defaultValue && v.defaultValue <= v.max, `Default out of bounds in ${sim.id}:${v.id}`);
        assert.equal(validateSingleVariable(v, String(v.defaultValue)).valid, true);
        assert.equal(validateSingleVariable(v, String(v.min)).valid, true);
        assert.equal(validateSingleVariable(v, String(v.max)).valid, true);

        minValues[v.id] = v.min;
        maxValues[v.id] = v.max;
      }

      for (const presetValues of [defaultState.values, minValues, maxValues]) {
        const res = sim.compute(presetValues);
        assert.ok(res.metrics.length >= 2, `Too few metrics from ${sim.id}`);
        assert.ok(res.liveFormula.trim().length > 3, `Empty liveFormula from ${sim.id}`);
        assert.ok(res.observationSummary.trim().length > 5, `Empty observationSummary from ${sim.id}`);
        for (const m of res.metrics) {
          assert.equal(m.value.includes('NaN'), false, `NaN leaked in metric ${m.label} of ${sim.id}`);
          assert.equal(m.value.includes('Infinity'), false, `Infinity leaked in metric ${m.label} of ${sim.id}`);
        }
        if (res.chartPoints) {
          assert.ok(res.chartPoints.length >= 3, `Insufficient chartPoints in ${sim.id}`);
          for (const pt of res.chartPoints) {
            assert.equal(Number.isFinite(pt.x), true, `Non-finite x in ${sim.id}`);
            assert.equal(Number.isFinite(pt.y), true, `Non-finite y in ${sim.id}`);
            if (pt.y2 !== undefined) {
              assert.equal(Number.isFinite(pt.y2), true, `Non-finite y2 in ${sim.id}`);
            }
          }
        }
      }
    }
  });

  it('guards invalid raw decimal inputs without silent mutation and catches zero/negative violations', () => {
    const zeroBlockedSim = ALL_SIMULATIONS.find((s) => s.variables.some((v) => v.allowZero === false));
    assert.ok(zeroBlockedSim, 'Expected at least one simulation enforcing non-zero denominator');
    const zeroVar = zeroBlockedSim.variables.find((v) => v.allowZero === false)!;

    let state = buildInitialVarState(zeroBlockedSim);
    const originalValidValue = state.values[zeroVar.id];

    // Partial typing / invalid raw text preserves raw keystroke while keeping last valid solver number
    state = applyVariableInput(zeroBlockedSim, state, zeroVar.id, 'abc');
    assert.equal(state.hasErrors, true);
    assert.equal(state.rawInputs[zeroVar.id], 'abc');
    assert.equal(state.values[zeroVar.id], originalValidValue);

    // Zero division check
    state = applyVariableInput(zeroBlockedSim, state, zeroVar.id, '0');
    assert.equal(state.hasErrors, true);
    assert.equal(state.rawInputs[zeroVar.id], '0');
    assert.match(state.errors[zeroVar.id], /0|zero/i);

    // Non-negative check
    const nonNegSim = ALL_SIMULATIONS.find((s) => s.variables.some((v) => v.allowNegative === false));
    assert.ok(nonNegSim);
    const nonNegVar = nonNegSim.variables.find((v) => v.allowNegative === false)!;
    const negCheck = validateSingleVariable(nonNegVar, '-5');
    assert.equal(negCheck.valid, false);
    assert.match(negCheck.error || '', /negative/i);
  });

  it('resolves clean path routes identically for / and GitHub Pages /Quadra12/ base prefixes', () => {
    assert.equal(normalizeRoutePath('/Quadra12/lab/'), '/lab');
    assert.equal(normalizeRoutePath('https://ariyanpal1008.github.io/Quadra12/physics/index.html'), '/physics');
    assert.ok(getSubjectHubByPath('/Quadra12/chemistry/'));

    const sampleSim = PHYSICS_SIMULATIONS[0];
    assert.equal(getSimulationByPath(`/Quadra12${sampleSim.path}/`)?.id, sampleSim.id);
    assert.equal(getCanonicalPublicUrl(LAB_HUB_PATH), `${SITE_ORIGIN}/lab/`);
    assert.equal(SUBJECT_LAB_HUBS.length, 4);
  });
});

describe('Quadra 12 v3.2 — Post-Build Static SEO Pages & Sitemap Integrity', () => {
  it('verifies generated static HTML pages, canonical links, JSON-LD, asset depth prefixes, and sitemap when dist exists', (t) => {
    const root = process.cwd();
    const distLab = path.join(root, 'dist', 'lab', 'index.html');
    if (!fs.existsSync(distLab)) {
      t.skip('dist/lab/index.html not built yet (run npm run build before verifying static SEO artifacts)');
      return;
    }

    const labHtml = fs.readFileSync(distLab, 'utf8');
    assert.match(labHtml, /rel="canonical" href="https:\/\/ariyanpal1008\.github\.io\/Quadra12\/lab\/"/);
    assert.doesNotMatch(labHtml, /(?:href|src)="\.\/assets\//);
    assert.match(labHtml, /(?:href|src)="\.\.\/assets\//);

    for (const hub of SUBJECT_LAB_HUBS) {
      const hubFile = path.join(root, 'dist', hub.slug, 'index.html');
      assert.equal(fs.existsSync(hubFile), true, `Missing pre-rendered hub ${hubFile}`);
    }

    for (const sim of ALL_SIMULATIONS) {
      const simRel = sim.path.replace(/^\/|\/$/g, '');
      const simFile = path.join(root, 'dist', simRel, 'index.html');
      assert.equal(fs.existsSync(simFile), true, `Missing pre-rendered simulation ${simFile}`);
      const html = fs.readFileSync(simFile, 'utf8');
      assert.match(html, new RegExp(`rel="canonical" href="${SITE_ORIGIN}${sim.path}/"`));
      assert.match(html, /"@type": "LearningResource"/);
      assert.match(html, /\.\.\/\.\.\/\.\.\/assets\//);
      assert.doesNotMatch(html, /(?:href|src)="\.\/assets\//);
    }

    const sitemap = fs.readFileSync(path.join(root, 'dist', 'sitemap.xml'), 'utf8');
    for (const sim of ALL_SIMULATIONS) {
      assert.equal(sitemap.includes(`${SITE_ORIGIN}${sim.path}/`), true, `Missing sitemap entry for ${sim.path}`);
    }
  });
});
