import type {SubjectId} from '../pcmbData';

export type SimEngineFamily =
  | 'physics-electrostatics'
  | 'physics-capacitor'
  | 'physics-circuit'
  | 'physics-lorentz'
  | 'physics-magnetism'
  | 'physics-faraday'
  | 'physics-ac-rlc'
  | 'physics-em-wave'
  | 'physics-ray-optics'
  | 'physics-wave-optics'
  | 'physics-photoelectric'
  | 'physics-bohr'
  | 'physics-nuclear'
  | 'physics-semiconductor'
  | 'chem-solutions'
  | 'chem-electrochemistry'
  | 'chem-kinetics'
  | 'chem-d-f-block'
  | 'chem-coordination'
  | 'chem-sn1-sn2'
  | 'chem-alcohols-phenols'
  | 'chem-carbonyls'
  | 'chem-amines'
  | 'chem-biomolecules'
  | 'bio-flower'
  | 'bio-menstrual'
  | 'bio-reproductive-health'
  | 'bio-punnett'
  | 'bio-molecular'
  | 'bio-hardy-weinberg'
  | 'bio-immunity'
  | 'bio-microbes'
  | 'bio-biotech-pcr'
  | 'bio-biotech-apps'
  | 'bio-population'
  | 'bio-ecosystem'
  | 'bio-biodiversity'
  | 'math-relations'
  | 'math-inverse-trig'
  | 'math-matrices'
  | 'math-determinants'
  | 'math-limits'
  | 'math-derivatives'
  | 'math-integrals'
  | 'math-area-between-curves'
  | 'math-diff-eq'
  | 'math-vectors'
  | 'math-3d-geometry'
  | 'math-lpp'
  | 'math-probability';

export interface SimVariableOption {
  value: number;
  label: string;
}

export interface SimVariableDef {
  id: string;
  label: string;
  symbol: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  allowNegative?: boolean;
  allowZero?: boolean;
  zeroErrorText?: string;
  helpText?: string;
  /** Optional discrete selector buttons (e.g. function mode, crystal geometry, gate type) while keeping numeric input/slider */
  discreteOptions?: SimVariableOption[];
}

export interface SimComputedMetric {
  label: string;
  value: string;
  unit?: string;
  highlight?: boolean;
}

export interface SimPreset {
  id: string;
  label: string;
  values: Record<string, number>;
}

export interface SimGuidedStep {
  title: string;
  instruction: string;
  expectedObservation: string;
  presetValues?: Record<string, number>;
}

export interface SimQuizQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface SimulationComputation {
  metrics: SimComputedMetric[];
  liveFormula: string;
  observationSummary: string;
  warnings?: string[];
  chartPoints?: {x: number; y: number; y2?: number}[];
  chartMeta?: {
    xLabel: string;
    yLabel: string;
    y2Label?: string;
  };
}

export interface SimulationSpec {
  id: string;
  slug: string;
  /** Public canonical route path (e.g. "/physics/current-electricity/ohms-law-simulation") */
  path: string;
  subjectId: SubjectId;
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  keywords: string[];
  engine: SimEngineFamily;
  objective: string;
  formulas: string[];
  explanation: string;
  observationGuide: string[];
  instructions: string[];
  modelNotes: string;
  variables: SimVariableDef[];
  presets?: SimPreset[];
  guidedSteps: SimGuidedStep[];
  quiz: [SimQuizQuestion, SimQuizQuestion, SimQuizQuestion];
  relatedIds: string[];
  compute: (values: Record<string, number>) => SimulationComputation;
}

export interface ValidatedVarMap {
  /** Last valid numeric map used by the solver & visual stage */
  values: Record<string, number>;
  /** Raw text currently in each manual numeric input box (never silently overwritten on invalid keystrokes) */
  rawInputs: Record<string, string>;
  /** Per-variable clear validation error string when input is invalid or out of domain */
  errors: Record<string, string>;
  hasErrors: boolean;
}

export function buildInitialVarState(spec: SimulationSpec): ValidatedVarMap {
  const values: Record<string, number> = {};
  const rawInputs: Record<string, string> = {};
  spec.variables.forEach((v) => {
    values[v.id] = v.defaultValue;
    rawInputs[v.id] = String(v.defaultValue);
  });
  return {values, rawInputs, errors: {}, hasErrors: false};
}

export function validateSingleVariable(
  def: SimVariableDef,
  rawStr: string,
): {valid: boolean; num?: number; error?: string} {
  const trimmed = rawStr.trim();
  if (trimmed === '' || trimmed === '-' || trimmed === '.' || trimmed === '-.') {
    return {
      valid: false,
      error: `Enter a numeric value between ${def.min} and ${def.max}${def.unit ? ` ${def.unit}` : ''}.`,
    };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return {
      valid: false,
      error: `"${trimmed}" is not a valid number.`,
    };
  }
  if (def.allowNegative === false && num < 0) {
    return {
      valid: false,
      error: `${def.label} cannot be negative (valid range: ${def.min} to ${def.max}${def.unit ? ` ${def.unit}` : ''}).`,
    };
  }
  if (def.allowZero === false && num === 0) {
    return {
      valid: false,
      error:
        def.zeroErrorText ||
        `${def.label} cannot be 0 (would cause division by zero or invalid state).`,
    };
  }
  if (num < def.min || num > def.max) {
    return {
      valid: false,
      error: `Value must be between ${def.min} and ${def.max}${def.unit ? ` ${def.unit}` : ''}.`,
    };
  }
  return {valid: true, num};
}

export function applyVariableInput(
  spec: SimulationSpec,
  current: ValidatedVarMap,
  varId: string,
  rawStr: string,
): ValidatedVarMap {
  const def = spec.variables.find((v) => v.id === varId);
  if (!def) return current;
  const check = validateSingleVariable(def, rawStr);
  const nextRaw = {...current.rawInputs, [varId]: rawStr};
  const nextErrors = {...current.errors};
  const nextValues = {...current.values};

  if (check.valid && check.num !== undefined) {
    delete nextErrors[varId];
    nextValues[varId] = check.num;
  } else {
    nextErrors[varId] = check.error || 'Invalid value.';
  }

  return {
    values: nextValues,
    rawInputs: nextRaw,
    errors: nextErrors,
    hasErrors: Object.keys(nextErrors).length > 0,
  };
}

export function formatNum(val: number, decimals = 3): string {
  if (!Number.isFinite(val)) return '—';
  const abs = Math.abs(val);
  if (abs > 0 && (abs >= 1e6 || abs < 1e-3)) {
    return val.toExponential(decimals > 2 ? 2 : decimals);
  }
  const fixed = Number(val.toFixed(decimals));
  return Object.is(fixed, -0) ? '0' : String(fixed);
}
