import type {SubjectId} from '../pcmbData';
import {PHYSICS_SIMULATIONS} from './physicsLabs';
import {CHEMISTRY_SIMULATIONS} from './chemistryLabs';
import {BIOLOGY_SIMULATIONS} from './biologyLabs';
import {MATHS_SIMULATIONS} from './mathsLabs';
import type {SimulationSpec} from './types';

export * from './types';
export {PHYSICS_SIMULATIONS} from './physicsLabs';
export {CHEMISTRY_SIMULATIONS} from './chemistryLabs';
export {BIOLOGY_SIMULATIONS} from './biologyLabs';
export {MATHS_SIMULATIONS} from './mathsLabs';

export const SITE_ORIGIN = 'https://ariyanpal1008.github.io/Quadra12';

export const ALL_SIMULATIONS: SimulationSpec[] = [
  ...PHYSICS_SIMULATIONS,
  ...CHEMISTRY_SIMULATIONS,
  ...BIOLOGY_SIMULATIONS,
  ...MATHS_SIMULATIONS,
];

export interface SubjectLabHubMeta {
  subjectId: SubjectId;
  slug: string;
  path: string;
  label: string;
  seoTitle: string;
  metaDescription: string;
  chapterCount: number;
}

export const SUBJECT_LAB_HUBS: SubjectLabHubMeta[] = [
  {
    subjectId: 'physics',
    slug: 'physics',
    path: '/physics',
    label: 'Physics Interactive Lab',
    seoTitle: 'Class 12 Physics Interactive Simulations (All 14 Chapters) — Quadra 12',
    metaDescription:
      'Free offline-ready Class 12 Physics simulations for all 14 CBSE chapters: Electric Fields, Capacitors, Ohm’s Law Circuits, Cyclotron Magnetism, Faraday Induction, LCR AC, Ray & Wave Optics, Photoelectric Effect, Bohr Atom, Nuclei, and Semiconductors.',
    chapterCount: PHYSICS_SIMULATIONS.length,
  },
  {
    subjectId: 'chemistry',
    slug: 'chemistry',
    path: '/chemistry',
    label: 'Chemistry Interactive Lab',
    seoTitle: 'Class 12 Chemistry Virtual Lab Simulations (All 10 Chapters) — Quadra 12',
    metaDescription:
      'Free offline-ready Class 12 Chemistry virtual experiments across all 10 CBSE chapters: Raoult’s Law, Daniell Galvanic Cell & Nernst Equation, Arrhenius Kinetics, 3d Magnetic Moments, Crystal Field Δ₀, SN1/SN2, Phenols, Carbonyls, Amines, and Biomolecules.',
    chapterCount: CHEMISTRY_SIMULATIONS.length,
  },
  {
    subjectId: 'biology',
    slug: 'biology',
    path: '/biology',
    label: 'Biology Interactive Lab',
    seoTitle: 'Class 12 Biology Interactive Simulations (All 13 Chapters) — Quadra 12',
    metaDescription:
      'Free offline-ready Class 12 Biology interactive labs for all 13 CBSE chapters: Double Fertilisation, Menstrual Hormones, Contraception, Mendelian Punnett Squares, DNA Replication, Hardy–Weinberg Evolution, Immunity, Microbes BOD, PCR/Gel Biotech, Population Curves, and Ecosystems.',
    chapterCount: BIOLOGY_SIMULATIONS.length,
  },
  {
    subjectId: 'maths',
    slug: 'mathematics',
    path: '/mathematics',
    label: 'Mathematics Interactive Lab',
    seoTitle: 'Class 12 Mathematics Interactive Lab (All 13 Chapters) — Quadra 12',
    metaDescription:
      'Free offline-ready Class 12 Mathematics interactive simulations for all 13 CBSE chapters: Bijective Mappings, Inverse Trig Branches, 2×2 Matrix Transforms, Determinants, Limits, Tangent & Normal, Riemann Integrals, Area Between Curves, ODE Slope Fields, 3D Vectors, LPP, and Bayes Probability.',
    chapterCount: MATHS_SIMULATIONS.length,
  },
];

export const LAB_HUB_PATH = '/lab';

const SIM_BY_ID = new Map<string, SimulationSpec>(
  ALL_SIMULATIONS.map((sim) => [sim.id, sim]),
);

const SIM_BY_CHAPTER_ID = new Map<string, SimulationSpec>(
  ALL_SIMULATIONS.map((sim) => [sim.chapterId, sim]),
);

const SIM_BY_PATH = new Map<string, SimulationSpec>(
  ALL_SIMULATIONS.map((sim) => [normalizeRoutePath(sim.path), sim]),
);

export function normalizeRoutePath(raw: string): string {
  let clean = raw.trim();
  // Strip origin if passed full URL
  clean = clean.replace(/^https?:\/\/[^/]+/i, '');
  // Strip GitHub Pages repo base path (/Quadra12) case-insensitively
  clean = clean.replace(/^\/Quadra12(?=\/|$)/i, '');
  // Strip leading # if came from hash route
  clean = clean.replace(/^#\/?/, '/');
  // Collapse double slashes and trim trailing slash + index.html
  clean = clean.replace(/\/index\.html$/i, '');
  clean = clean.replace(/\/+/g, '/');
  if (clean.length > 1 && clean.endsWith('/')) {
    clean = clean.slice(0, -1);
  }
  if (!clean.startsWith('/')) {
    clean = '/' + clean;
  }
  return clean.toLowerCase();
}

export function getSimulationById(id: string): SimulationSpec | undefined {
  return SIM_BY_ID.get(id);
}

export function getSimulationByChapterId(chapterId: string): SimulationSpec | undefined {
  return SIM_BY_CHAPTER_ID.get(chapterId);
}

export function getSimulationByPath(rawPath: string): SimulationSpec | undefined {
  return SIM_BY_PATH.get(normalizeRoutePath(rawPath));
}

export function getSubjectHubByPath(rawPath: string): SubjectLabHubMeta | undefined {
  const norm = normalizeRoutePath(rawPath);
  return SUBJECT_LAB_HUBS.find((h) => h.path === norm);
}

export function getSimulationsBySubject(subjectId: SubjectId): SimulationSpec[] {
  return ALL_SIMULATIONS.filter((s) => s.subjectId === subjectId);
}

export function getCanonicalPublicUrl(path: string): string {
  const norm = normalizeRoutePath(path);
  return norm === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${norm}/`;
}

/**
 * Returns href usable cleanly in browser navigation inside both root (/) and GitHub Pages (/Quadra12/).
 */
export function buildPublicHref(targetPath: string, currentLocationPathname?: string): string {
  const norm = normalizeRoutePath(targetPath);
  if (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'file:' ||
      window.location.protocol === 'capacitor:')
  ) {
    const hub = getSubjectHubByPath(norm);
    if (hub) {
      return `#/lab/${hub.slug}`;
    }
    return `#${norm}`;
  }
  const pn = currentLocationPathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const basePrefix = /^\/Quadra12(?=\/|$)/i.test(pn) ? '/Quadra12' : '';
  return norm === '/' ? `${basePrefix || '/'}` : `${basePrefix}${norm}/`;
}
