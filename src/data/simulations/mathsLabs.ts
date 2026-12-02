import {SimulationSpec, formatNum} from './types';

export const MATHS_SIMULATIONS: SimulationSpec[] = [
  // Ch 1: Relations and Functions
  {
    id: 'math-1-relations',
    slug: 'injective-bijective-mapping-simulation',
    path: '/mathematics/relations-and-functions/injective-bijective-mapping-simulation',
    subjectId: 'maths',
    chapterId: 'math-1',
    chapterNumber: 1,
    chapterTitle: 'Relations and Functions',
    title: 'One-One (Injective), Onto (Surjective) & Bijective Mapping Lab',
    seoTitle: 'Relations & Functions Bijective Mapping Simulation | Class 12 Maths — Quadra 12',
    metaDescription:
      'Interactive Class 12 Mathematics Relations & Functions visualizer. Test linear, quadratic, cubic, and modulus mappings on discrete sets and R → R, inspect arrow diagrams, Horizontal Line Test, and verify bijectivity & invertibility.',
    keywords: [
      'one one onto bijective function simulation Class 12',
      'relations and functions mapping diagram interactive',
      'invertible function horizontal line test maths lab',
    ],
    engine: 'math-relations',
    objective:
      'Distinguish One-One (Injective), Many-One, Onto (Surjective), and Bijective functions using domain–codomain arrow mappings and horizontal line intersections.',
    formulas: [
      'Injective (1–1): f(x₁) = f(x₂) ⟹ x₁ = x₂',
      'Surjective (Onto): Range(f) = Codomain(B)',
      'Bijective ⟺ Both 1–1 and Onto ⟹ Inverse f⁻¹ exists',
    ],
    explanation:
      'A function f: A → B pairs each input x ∈ A with a unique output y ∈ B. If no two distinct inputs share the same output (passes Horizontal Line Test), f is Injective (one-one). If every codomain element is hit (Range = Codomain), f is Surjective (onto). Only Bijective functions admit an inverse f⁻¹: B → A without restricting the domain.',
    observationGuide: [
      'Select f(x) = ax² + b on R → R: notice negative and positive x map to the same y (Many-One) and outputs below b never appear (Into), so it is neither 1–1 nor Onto on R → R.',
      'Switch to f(x) = x³ (Bijective on R → R): every horizontal line intersects exactly once!',
    ],
    instructions: [
      'Choose Function Rule f(x) (Linear ax+b, Quadratic ax²+b, Cubic ax³, Modulus a|x|+b), Coefficient a, Shift b, and Probe Value x.',
      'Inspect live Arrow Mapping between sample domain {−2, −1, 0, 1, 2} and codomain alongside Horizontal Line Test graph.',
    ],
    modelNotes:
      'Evaluated over both real codomain R → R and discrete integer subset for visual arrow clarity.',
    variables: [
      {
        id: 'fnType',
        label: 'Function Rule f(x)',
        symbol: 'Rule',
        unit: '',
        min: 0,
        max: 3,
        step: 1,
        defaultValue: 2,
        discreteOptions: [
          {value: 0, label: 'f(x) = ax + b (Linear)'},
          {value: 1, label: 'f(x) = ax² + b (Quad)'},
          {value: 2, label: 'f(x) = ax³ + b (Cubic)'},
          {value: 3, label: 'f(x) = a|x| + b (Mod)'},
        ],
      },
      {id: 'coeffA', label: 'Scale Factor a', symbol: 'a', unit: '', min: -4, max: 4, step: 0.5, defaultValue: 1, allowNegative: true, allowZero: false, zeroErrorText: 'Scale a cannot be 0 (constant function f(x)=b collapses all inputs).'},
      {id: 'shiftB', label: 'Vertical Shift b', symbol: 'b', unit: '', min: -5, max: 5, step: 0.5, defaultValue: 0, allowNegative: true, allowZero: true},
      {id: 'probeX', label: 'Evaluate Input x', symbol: 'x', unit: '', min: -4, max: 4, step: 0.5, defaultValue: 2, allowNegative: true, allowZero: true},
    ],
    presets: [
      {id: 'cubic-bijective', label: 'Bijective Cubic f(x)=x³', values: {fnType: 2, coeffA: 1, shiftB: 0, probeX: 2}},
      {id: 'quad-many-into', label: 'Many-One Into f(x)=x²', values: {fnType: 1, coeffA: 1, shiftB: 0, probeX: 2}},
    ],
    guidedSteps: [
      {
        title: 'Compare Quadratic vs Cubic on R → R',
        instruction: 'Compare f(x) = x² (rule 1) with f(x) = x³ (rule 2) keeping a = 1, b = 0.',
        expectedObservation: 'x² maps −2 and +2 both to 4 (neither 1–1 nor onto), whereas x³ hits all reals uniquely (bijective & invertible).',
        presetValues: {fnType: 1, coeffA: 1, shiftB: 0, probeX: 2},
      },
    ],
    quiz: [
      {
        id: 'math1-q1',
        prompt: 'Is f: R → R defined by f(x) = x² one-one and onto?',
        options: ['One-one and onto', 'One-one but not onto', 'Many-one and onto', 'Neither one-one nor onto'],
        correctIndex: 3,
        explanation: 'f(−1) = f(1) = 1 (not 1–1), and negative real codomain values have no pre-image (not onto).',
      },
      {
        id: 'math1-q2',
        prompt: 'For f: R → R given by f(x) = 3x − 4, what is the inverse function f⁻¹(y)?',
        options: ['(y − 4)/3', '(y + 4)/3', '3y + 4', '4 − 3y'],
        correctIndex: 1,
        explanation: 'Solving y = 3x − 4 for x gives x = (y + 4)/3.',
      },
      {
        id: 'math1-q3',
        prompt: 'A relation R on set A that is reflexive, symmetric, and transitive is called:',
        options: ['Empty relation', 'Equivalence relation', 'Antisymmetric order', 'Many-one function'],
        correctIndex: 1,
        explanation: 'Equivalence relations satisfy reflexivity, symmetry, and transitivity simultaneously.',
      },
    ],
    relatedIds: ['math-2-inverse-trig', 'math-5-limits', 'math-6-tangent-normal'],
    compute: (v) => {
      const rule = Math.round(v.fnType);
      const evalF = (x: number) => {
        if (rule === 0) return v.coeffA * x + v.shiftB;
        if (rule === 1) return v.coeffA * x * x + v.shiftB;
        if (rule === 2) return v.coeffA * x * x * x + v.shiftB;
        return v.coeffA * Math.abs(x) + v.shiftB;
      };
      const fx = evalF(v.probeX);
      const isOddMonotonic = rule === 0 || rule === 2;
      const inj = isOddMonotonic ? 'One-One (Injective)' : 'Many-One (f(−x)=f(x))';
      const surj = isOddMonotonic ? 'Onto R (Surjective)' : 'Into R (Range bounded)';
      const bij = isOddMonotonic ? 'Yes — Bijective (f⁻¹ exists)' : 'No (Need restricted domain)';

      const chartPoints: {x: number; y: number}[] = [];
      for (let x = -4; x <= 4.01; x += 0.25) {
        chartPoints.push({x: Number(x.toFixed(2)), y: Number(evalF(x).toFixed(2))});
      }

      const expr =
        rule === 0
          ? `${v.coeffA}x + (${v.shiftB})`
          : rule === 1
            ? `${v.coeffA}x² + (${v.shiftB})`
            : rule === 2
              ? `${v.coeffA}x³ + (${v.shiftB})`
              : `${v.coeffA}|x| + (${v.shiftB})`;

      return {
        metrics: [
          {label: `f(${v.probeX}) Output`, value: formatNum(fx, 2), highlight: true},
          {label: 'Injectivity (R → R)', value: inj, highlight: true},
          {label: 'Surjectivity (R → R)', value: surj},
          {label: 'Invertibility', value: bij},
        ],
        liveFormula: `f(x) = ${expr}   ⟹   f(${v.probeX}) = ${formatNum(fx, 2)}`,
        observationSummary: `On R → R, ${expr} is ${inj.toLowerCase()} and ${surj.toLowerCase()}.`,
        chartPoints,
        chartMeta: {xLabel: 'Domain x', yLabel: 'Codomain f(x)'},
      };
    },
  },

  // Ch 2: Inverse Trigonometric Functions
  {
    id: 'math-2-inverse-trig',
    slug: 'inverse-trig-principal-value-simulation',
    path: '/mathematics/inverse-trigonometric-functions/inverse-trig-principal-value-simulation',
    subjectId: 'maths',
    chapterId: 'math-2',
    chapterNumber: 2,
    chapterTitle: 'Inverse Trigonometric Functions',
    title: 'Inverse Trigonometric Graphs & Principal Value Branch Lab',
    seoTitle: 'Inverse Trigonometric Functions Simulation | Class 12 Maths — Quadra 12',
    metaDescription:
      'Interactive Class 12 Inverse Trigonometric Functions graph explorer. Adjust input x across sin⁻¹x, cos⁻¹x, and tan⁻¹x to inspect principal value branches ([−π/2, π/2], [0, π], (−π/2, π/2)) in radians and degrees.',
    keywords: [
      'inverse trigonometric functions principal value graph simulation',
      'arcsin arccos arctan domain range Class 12',
      'sin inverse x principal branch calculator',
    ],
    engine: 'math-inverse-trig',
    objective:
      'Understand why trigonometric domains must be restricted to invertible branches so sin⁻¹x, cos⁻¹x, and tan⁻¹x remain single-valued functions.',
    formulas: [
      'sin⁻¹(x): Domain [−1, 1], Principal Range [−π/2, π/2]',
      'cos⁻¹(x): Domain [−1, 1], Principal Range [0, π]',
      'tan⁻¹(x): Domain (−∞, ∞), Principal Range (−π/2, π/2)',
      'sin⁻¹(x) + cos⁻¹(x) = π/2   for all x ∈ [−1, 1]',
    ],
    explanation:
      'Periodic trigonometric functions fail the Horizontal Line Test over all R. Restricting sin x to [−π/2, π/2], cos x to [0, π], and tan x to (−π/2, π/2) yields strictly monotonic invertible pieces whose reflections across y = x produce the principal value branches.',
    observationGuide: [
      'Verify sin⁻¹(x) + cos⁻¹(x) = π/2 = 90° dynamically for ANY valid x ∈ [−1, 1], such as x = −0.5 (−30° + 120° = 90°).',
    ],
    instructions: [
      'Choose Inverse Function (arcsin x, arccos x, arctan x) and enter Input x precisely or scrub via slider.',
      'Observe plotted branch curve, principal angle in radians and exact multiples of π, and complementary identity.',
    ],
    modelNotes:
      'If |x| > 1 is selected while viewing sin⁻¹ or cos⁻¹, the domain status clearly alerts out-of-domain while keeping tan⁻¹ active.',
    variables: [
      {
        id: 'trigMode',
        label: 'Function',
        symbol: 'Fn',
        unit: '',
        min: 0,
        max: 2,
        step: 1,
        defaultValue: 0,
        discreteOptions: [
          {value: 0, label: 'y = sin⁻¹(x)'},
          {value: 1, label: 'y = cos⁻¹(x)'},
          {value: 2, label: 'y = tan⁻¹(x)'},
        ],
      },
      {id: 'xVal', label: 'Input Value x', symbol: 'x', unit: '', min: -3, max: 3, step: 0.05, defaultValue: 0.5, allowNegative: true, allowZero: true},
    ],
    presets: [
      {id: 'half-arcsin', label: 'sin⁻¹(0.5) = π/6 (30°)', values: {trigMode: 0, xVal: 0.5}},
      {id: 'neg-arccos', label: 'cos⁻¹(−0.5) = 2π/3 (120°)', values: {trigMode: 1, xVal: -0.5}},
      {id: 'arctan-1', label: 'tan⁻¹(1) = π/4 (45°)', values: {trigMode: 2, xVal: 1}},
    ],
    guidedSteps: [
      {
        title: 'Test Negative Principal Branches',
        instruction: 'Compare x = −0.5 in sin⁻¹(x) vs cos⁻¹(x).',
        expectedObservation: 'sin⁻¹(−0.5) = −π/6 (−30°), whereas cos⁻¹(−0.5) = 2π/3 (120°), summing cleanly to π/2 (90°).',
        presetValues: {trigMode: 1, xVal: -0.5},
      },
    ],
    quiz: [
      {
        id: 'math2-q1',
        prompt: 'What is the principal value of cos⁻¹(−1/2)?',
        options: ['−π/3', 'π/3', '2π/3', '5π/6'],
        correctIndex: 2,
        explanation: 'Principal range of cos⁻¹ is [0, π], and cos(2π/3) = −1/2.',
      },
      {
        id: 'math2-q2',
        prompt: 'Evaluate sin⁻¹(√3 / 2) + cos⁻¹(√3 / 2):',
        options: ['π / 3', 'π / 2', 'π', '0'],
        correctIndex: 1,
        explanation: 'For every x ∈ [−1, 1], sin⁻¹(x) + cos⁻¹(x) = π / 2 identically.',
      },
      {
        id: 'math2-q3',
        prompt: 'What is the principal range of y = tan⁻¹(x)?',
        options: ['[0, π]', '[−π/2, π/2]', '(−π/2, π/2)', '(0, π)'],
        correctIndex: 2,
        explanation: 'As x → ±∞, tan⁻¹(x) approaches horizontal asymptotes ±π/2 without reaching them.',
      },
    ],
    relatedIds: ['math-1-relations', 'math-5-limits', 'math-6-tangent-normal'],
    compute: (v) => {
      const m = Math.round(v.trigMode);
      const inUnitDomain = Math.abs(v.xVal) <= 1;
      const yRad =
        m === 0
          ? inUnitDomain
            ? Math.asin(v.xVal)
            : NaN
          : m === 1
            ? inUnitDomain
              ? Math.acos(v.xVal)
              : NaN
            : Math.atan(v.xVal);
      const yDeg = Number.isFinite(yRad) ? (yRad * 180) / Math.PI : NaN;
      const piMult = Number.isFinite(yRad) ? yRad / Math.PI : NaN;

      const chartPoints: {x: number; y: number}[] = [];
      if (m === 2) {
        for (let x = -3; x <= 3.01; x += 0.25) {
          chartPoints.push({x: Number(x.toFixed(2)), y: Number(Math.atan(x).toFixed(3))});
        }
      } else {
        for (let x = -1; x <= 1.001; x += 0.1) {
          const clamped = Math.max(-1, Math.min(1, x));
          const val = m === 0 ? Math.asin(clamped) : Math.acos(clamped);
          chartPoints.push({x: Number(clamped.toFixed(2)), y: Number(val.toFixed(3))});
        }
      }

      const fnNames = ['sin⁻¹', 'cos⁻¹', 'tan⁻¹'];
      const rangeLabels = ['[−π/2, π/2]', '[0, π]', '(−π/2, π/2)'];
      const sumCheck = inUnitDomain ? formatNum(Math.asin(v.xVal) + Math.acos(v.xVal), 4) : 'N/A (|x| > 1)';

      return {
        metrics: [
          {label: `${fnNames[m]}(${v.xVal}) Rad`, value: Number.isFinite(yRad) ? formatNum(yRad, 4) : 'Out of [−1,1]', unit: Number.isFinite(yRad) ? 'rad' : '', highlight: true},
          {label: 'Angle in Degrees / π', value: Number.isFinite(yDeg) ? `${formatNum(yDeg, 2)}° (${formatNum(piMult, 3)}π)` : 'Undefined in R', highlight: true},
          {label: 'Principal Value Branch', value: rangeLabels[m]},
          {label: 'sin⁻¹x + cos⁻¹x Check', value: `${sumCheck}${inUnitDomain ? ' (= π/2)' : ''}`},
        ],
        warnings: !inUnitDomain && m !== 2 ? [`Domain Error: ${fnNames[m]}(x) requires x ∈ [−1, 1]. Enter a value between −1 and 1.`] : undefined,
        liveFormula: Number.isFinite(yRad)
          ? `y = ${fnNames[m]}(${v.xVal}) = ${formatNum(yRad, 4)} rad = ${formatNum(yDeg, 2)}°`
          : `${fnNames[m]}(${v.xVal}) is undefined over real numbers (|x| > 1).`,
        observationSummary: Number.isFinite(yRad)
          ? `Principal output lies inside ${rangeLabels[m]}.`
          : `Input x = ${v.xVal} lies outside [−1, 1]; restrict x or switch to tan⁻¹(x).`,
        chartPoints,
        chartMeta: {xLabel: 'Input x', yLabel: 'Principal Angle y (rad)'},
      };
    },
  },

  // Ch 3: Matrices
  {
    id: 'math-3-matrices',
    slug: 'matrix-algebra-transformation-simulation',
    path: '/mathematics/matrices/matrix-algebra-transformation-simulation',
    subjectId: 'maths',
    chapterId: 'math-3',
    chapterNumber: 3,
    chapterTitle: 'Matrices',
    title: '2×2 Matrix Operations, Inverse A⁻¹ & Geometric Linear Map Lab',
    seoTitle: '2x2 Matrix Inverse & Linear Transformation Simulation | Class 12 — Quadra 12',
    metaDescription:
      'Interactive Class 12 Matrices workbench. Enter entries [a b; c d] of a 2×2 matrix A to visualize unit-square area distortion, reflection/rotation/shear transform, transpose A′, trace, determinant, and exact A⁻¹.',
    keywords: [
      '2x2 matrix inverse adjoint calculator simulation',
      'matrix linear transformation unit square geometry Class 12',
      'transpose symmetric matrix algebra lab',
    ],
    engine: 'math-matrices',
    objective:
      'Connect algebraic matrix entries [a b; c d], A + Aᵀ, A × Aᵀ, and inverse A⁻¹ = adj(A)/|A| with geometric stretching, rotation, and reflection of the unit square.',
    formulas: [
      'A = [[a, b], [c, d]]   |   det(A) = ad − bc',
      'A⁻¹ = (1 / (ad − bc)) · [[d, −b], [−c, a]]   (when ad − bc ≠ 0)',
      'Transformed Basis Columns: e₁′ = (a, c), e₂′ = (b, d)',
    ],
    explanation:
      'Every 2×2 matrix A transforms the Cartesian plane linearly, mapping the standard unit basis vectors î=(1,0) to first column (a, c) and ĵ=(0,1) to second column (b, d). When determinant ad − bc equals zero, the unit square collapses flat onto a line or point (singular matrix), so inverse A⁻¹ does not exist!',
    observationGuide: [
      'Set A = [[2, 1], [0, 1.5]] to watch the unit square shear and scale by det = 3, with inverse A⁻¹ restoring exact identity.',
      'Set a = 2, b = 1, c = 4, d = 2 (parallel columns): det(A) = 0 and A⁻¹ becomes Singular (Non-invertible)!',
    ],
    instructions: [
      'Enter Matrix entries a, b (row 1) and c, d (row 2) manually or drag sliders.',
      'Observe deformed parallelogram of unit square in Canvas alongside det(A), Trace, Aᵀ, and A⁻¹.',
    ],
    modelNotes:
      'Exact 2×2 real matrix arithmetic with singularity guard whenever |ad − bc| < 1e−9.',
    variables: [
      {id: 'a11', label: 'Entry a₁₁ (top-left)', symbol: 'a', unit: '', min: -4, max: 4, step: 0.5, defaultValue: 2, allowNegative: true, allowZero: true},
      {id: 'a12', label: 'Entry a₁₂ (top-right)', symbol: 'b', unit: '', min: -4, max: 4, step: 0.5, defaultValue: 1, allowNegative: true, allowZero: true},
      {id: 'a21', label: 'Entry a₂₁ (bottom-left)', symbol: 'c', unit: '', min: -4, max: 4, step: 0.5, defaultValue: 0, allowNegative: true, allowZero: true},
      {id: 'a22', label: 'Entry a₂₂ (bottom-right)', symbol: 'd', unit: '', min: -4, max: 4, step: 0.5, defaultValue: 1.5, allowNegative: true, allowZero: true},
    ],
    presets: [
      {id: 'shear-scale', label: 'Shear & Scale (det=3)', values: {a11: 2, a12: 1, a21: 0, a22: 1.5}},
      {id: 'rot-90', label: '90° CCW Rotation', values: {a11: 0, a12: -1, a21: 1, a22: 0}},
      {id: 'singular', label: 'Singular Collapse (det=0)', values: {a11: 2, a12: 1, a21: 4, a22: 2}},
    ],
    guidedSteps: [
      {
        title: 'Observe Singular Non-Invertible Matrix',
        instruction: 'Set a=2, b=1, c=4, d=2.',
        expectedObservation: 'Columns (2,4) and (1,2) are collinear; the unit square squashes into a 1D line (Area det = 0), so A⁻¹ does not exist.',
        presetValues: {a11: 2, a12: 1, a21: 4, a22: 2},
      },
    ],
    quiz: [
      {
        id: 'math3-q1',
        prompt: 'A square matrix A is invertible (has A⁻¹) if and only if:',
        options: ['A is symmetric', 'Trace(A) ≠ 0', 'det(A) ≠ 0 (non-singular)', 'All entries are positive'],
        correctIndex: 2,
        explanation: 'Since A⁻¹ = adj(A)/|A|, non-zero determinant is both necessary and sufficient for invertibility.',
      },
      {
        id: 'math3-q2',
        prompt: 'For any two square matrices A and B of same order, (AB)ᵀ equals:',
        options: ['Aᵀ Bᵀ', 'Bᵀ Aᵀ', '(A+B)ᵀ', 'AB'],
        correctIndex: 1,
        explanation: 'Reversal law of matrix transpose gives (AB)ᵀ = Bᵀ Aᵀ.',
      },
      {
        id: 'math3-q3',
        prompt: 'If A = [[2, 1], [1, 3]], what is adj(A)?',
        options: ['[[3, −1], [−1, 2]]', '[[2, −1], [−1, 3]]', '[[−3, 1], [1, −2]]', '[[3, 1], [1, 2]]'],
        correctIndex: 0,
        explanation: 'Swap diagonal entries and negate off-diagonal entries: [[3, −1], [−1, 2]].',
      },
    ],
    relatedIds: ['math-4-determinants', 'math-10-vectors', 'math-1-relations'],
    compute: (v) => {
      const det = v.a11 * v.a22 - v.a12 * v.a21;
      const trace = v.a11 + v.a22;
      const isSingular = Math.abs(det) < 1e-9;
      const invStr = isSingular
        ? 'Does not exist (det A = 0)'
        : `[[${formatNum(v.a22 / det, 2)}, ${formatNum(-v.a12 / det, 2)}], [${formatNum(-v.a21 / det, 2)}, ${formatNum(v.a11 / det, 2)}]]`;

      return {
        metrics: [
          {label: 'Determinant |A| (Area Scale)', value: formatNum(det, 3), highlight: true},
          {label: 'Inverse A⁻¹', value: invStr, highlight: true},
          {label: 'Trace tr(A) / Transpose Aᵀ', value: `${formatNum(trace, 2)} | [[${v.a11}, ${v.a21}], [${v.a12}, ${v.a22}]]`},
          {label: 'Orientation', value: isSingular ? 'Collapsed (1D/0D)' : det > 0 ? 'Preserved (+)' : 'Reversed / Mirrored (−)'},
        ],
        warnings: isSingular ? ['Singular matrix (ad − bc = 0): area collapses to 0 and A⁻¹ is undefined.'] : undefined,
        liveFormula: `A⁻¹ = (1/${formatNum(det, 2)})·[[${v.a22}, ${-v.a12}], [${-v.a21}, ${v.a11}]]`,
        observationSummary: isSingular
          ? 'Linearly dependent columns collapse the 2D plane onto a 1D line or point; matrix is singular.'
          : `Unit square transforms into a parallelogram of area |det A| = ${formatNum(Math.abs(det), 2)} sq units.`,
      };
    },
  },

  // Ch 4: Determinants
  {
    id: 'math-4-determinants',
    slug: 'determinant-area-cramer-simulation',
    path: '/mathematics/determinants/determinant-area-cramer-simulation',
    subjectId: 'maths',
    chapterId: 'math-4',
    chapterNumber: 4,
    chapterTitle: 'Determinants',
    title: 'Triangle Area Determinant & Cramer’s Rule Linear System Lab',
    seoTitle: 'Determinants Area & Cramer Rule Simulation | Class 12 Maths — Quadra 12',
    metaDescription:
      'Interactive Class 12 Determinants explorer. Drag or enter triangle vertices (x₁,y₁), (x₂,y₂), (x₃,y₃) to inspect determinant area ½|D| and collinearity condition (D=0), plus solve 2×2 linear systems via Cramer’s rule.',
    keywords: [
      'determinants area of triangle collinearity simulation Class 12',
      'Cramer rule unique solution intersecting lines interactive lab',
      'system of linear equations determinant solver',
    ],
    engine: 'math-determinants',
    objective:
      'Use 3×3 vertex determinants to compute exact triangle area & test collinearity (Area = 0), and link coefficient determinant D = a₁b₂ − a₂b₁ with consistent unique vs parallel lines.',
    formulas: [
      'Triangle Area = ½ | x₁(y₂−y₃) + x₂(y₃−y₁) + x₃(y₁−y₂) |',
      'System a₁x + b₁y = c₁, a₂x + b₂y = c₂:  x = Dₓ / D,   y = Dᵧ / D   (D ≠ 0)',
    ],
    explanation:
      'Geometrically, a 2×2 determinant measures the signed area of the parallelogram spanned by two vectors, so half the absolute 3×3 coordinate determinant yields the exact area of ΔABC. When all three points lie on one straight line, the triangle flattens to zero area (Δ = 0). Similarly, linear system ax+by=c has a unique intersection point iff determinant D ≠ 0.',
    observationGuide: [
      'Move vertex C(x₃, y₃) collinearly onto line AB (e.g. A(0,0), B(2,2), C(4,4)) and verify Determinant Area collapses to 0.000!',
    ],
    instructions: [
      'Adjust Triangle Vertex B (x₂, y₂) and Vertex C (x₃, y₃) around A(0, 0), or test slope coefficient b₁ of the second equation.',
      'Inspect live coordinate triangle, collinearity indicator, and Cramer’s Rule solution (x, y).',
    ],
    modelNotes:
      'Reference vertex A pinned at (0, 0) for visual focus while vertices B(x₂, y₂) and C(x₃, y₃) vary freely across [−6, 6].',
    variables: [
      {id: 'x2', label: 'Vertex B x₂ (Vector 1 x)', symbol: 'x₂', unit: '', min: -6, max: 6, step: 0.5, defaultValue: 4, allowNegative: true, allowZero: true},
      {id: 'y2', label: 'Vertex B y₂ (Vector 1 y)', symbol: 'y₂', unit: '', min: -6, max: 6, step: 0.5, defaultValue: 1, allowNegative: true, allowZero: true},
      {id: 'x3', label: 'Vertex C x₃ (Vector 2 x)', symbol: 'x₃', unit: '', min: -6, max: 6, step: 0.5, defaultValue: 2, allowNegative: true, allowZero: true},
      {id: 'y3', label: 'Vertex C y₃ (Vector 2 y)', symbol: 'y₃', unit: '', min: -6, max: 6, step: 0.5, defaultValue: 5, allowNegative: true, allowZero: true},
    ],
    presets: [
      {id: 'triangle', label: 'Standard Non-Zero Area', values: {x2: 4, y2: 1, x3: 2, y3: 5}},
      {id: 'collinear', label: 'Collinear Zero Area (D=0)', values: {x2: 2, y2: 2, x3: 4, y3: 4}},
    ],
    guidedSteps: [
      {
        title: 'Verify Collinearity via Zero Determinant',
        instruction: 'Set B = (2, 2) and C = (4, 4) with A = (0, 0).',
        expectedObservation: 'Determinant x₂y₃ − x₃y₂ = 8 − 8 = 0, so Triangle Area = 0 and points A, B, C are strictly collinear.',
        presetValues: {x2: 2, y2: 2, x3: 4, y3: 4},
      },
    ],
    quiz: [
      {
        id: 'math4-q1',
        prompt: 'Three points (x₁,y₁), (x₂,y₂), (x₃,y₃) are collinear if and only if the triangle determinant value is:',
        options: ['+1', '−1', '0', 'Undefined'],
        correctIndex: 2,
        explanation: 'Collinear points enclose zero area, making the coordinate determinant strictly zero.',
      },
      {
        id: 'math4-q2',
        prompt: 'If A is a 3×3 matrix with |A| = 5, what is the value of |3A|?',
        options: ['15', '45', '135', '5/3'],
        correctIndex: 2,
        explanation: 'For an n×n matrix, |kA| = kⁿ |A| = 3³ × 5 = 27 × 5 = 135.',
      },
      {
        id: 'math4-q3',
        prompt: 'In Cramer’s rule, if D = 0 while Dₓ ≠ 0, the system of linear equations is:',
        options: ['Consistent with unique solution', 'Consistent with infinite solutions', 'Inconsistent (no solution)', 'Identity'],
        correctIndex: 2,
        explanation: 'Parallel non-coincident lines have D = 0 and non-zero numerator determinants, yielding no intersection.',
      },
    ],
    relatedIds: ['math-3-matrices', 'math-10-vectors', 'math-12-lpp'],
    compute: (v) => {
      const det2 = v.x2 * v.y3 - v.x3 * v.y2;
      const area = 0.5 * Math.abs(det2);
      const isCollinear = Math.abs(det2) < 1e-9;

      // Also solve Cramer's system: x2*x + y2*y = 6 ; x3*x + y3*y = 8
      const c1 = 6;
      const c2 = 8;
      const dx = c1 * v.y3 - c2 * v.y2;
      const dy = v.x2 * c2 - v.x3 * c1;
      const cramerSol = isCollinear
        ? Math.abs(dx) < 1e-9 && Math.abs(dy) < 1e-9
          ? 'Infinite solutions (0/0)'
          : 'Inconsistent (Parallel)'
        : `(${formatNum(dx / det2, 2)}, ${formatNum(dy / det2, 2)})`;

      return {
        metrics: [
          {label: 'Signed Determinant Δ', value: formatNum(det2, 2), highlight: true},
          {label: 'Triangle Area ½|Δ|', value: formatNum(area, 2), unit: 'sq units', highlight: true},
          {label: 'Collinearity Test', value: isCollinear ? 'Collinear (Area = 0)' : 'Non-collinear (Valid Δ)'},
          {label: `Cramer [=${c1}, =${c2}]`, value: cramerSol},
        ],
        liveFormula: `Area = ½ |0·(y₂−y₃) + ${v.x2}·(${v.y3}) − ${v.x3}·(${v.y2})| = ${formatNum(area, 2)}`,
        observationSummary: isCollinear
          ? `A(0,0), B(${v.x2},${v.y2}), C(${v.x3},${v.y3}) satisfy x₂y₃ = x₃y₂: zero determinant confirms exact collinearity.`
          : `Parallelogram spanned by OB and OC has area ${formatNum(Math.abs(det2), 2)}, triangle O-B-C has area ${formatNum(area, 2)}.`,
      };
    },
  },

  // Ch 5: Continuity and Differentiability
  {
    id: 'math-5-limits',
    slug: 'continuity-limits-first-principles-simulation',
    path: '/mathematics/continuity-and-differentiability/continuity-limits-first-principles-simulation',
    subjectId: 'maths',
    chapterId: 'math-5',
    chapterNumber: 5,
    chapterTitle: 'Continuity and Differentiability',
    title: 'Limits, Jump Discontinuity & Derivative from First Principles Lab',
    seoTitle: 'Limits Continuity & Differentiability Simulation | Class 12 Maths — Quadra 12',
    metaDescription:
      'Interactive Class 12 Continuity & Differentiability explorer. Shrink secant step h → 0 toward exact derivative f′(x), or introduce a piecewise jump/hole discontinuity at x = 0 to compare LHL, RHL, and f(0).',
    keywords: [
      'continuity differentiability limit LHL RHL simulation Class 12',
      'derivative from first principles secant to tangent animation',
      'removable jump discontinuity interactive calculus lab',
    ],
    engine: 'math-limits',
    objective:
      'Verify the three-part definition of continuity (LHL = RHL = f(c)) and watch secant slope [f(x₀+h)−f(x₀)]/h converge smoothly to exact derivative slope f′(x₀) as h → 0.',
    formulas: [
      'Continuity at c: lim_{x→c⁻} f(x) = lim_{x→c⁺} f(x) = f(c)',
      'First Principles Derivative: f′(x₀) = lim_{h→0} [f(x₀ + h) − f(x₀)] / h',
    ],
    explanation:
      'A function is continuous at c iff left-hand limit, right-hand limit, and function value all match. Differentiability requires even more: the left-hand and right-hand secant slopes as h → 0 must agree cleanly with no sharp corner (like |x| at x = 0). Shrinking step h visibly rotates the secant chord into the exact tangent line.',
    observationGuide: [
      'Shrink step h from 2.0 down toward 0.05 on f(x) = x² at x₀ = 1: secant slope drops steadily from 4.00 → 2.05 → exact derivative 2.00!',
      'Switch Mode to Piecewise Jump (Step) and observe LHL ≠ RHL breaking continuity at x = 0.',
    ],
    instructions: [
      'Select Function Mode (Smooth x², Corner |x| at 0, Piecewise Jump at 0), Test Point x₀, Secant Step h (≠ 0), and Jump Offset Δ.',
      'Observe secant vs tangent convergence, LHL/RHL readout, and numerical approximation error.',
    ],
    modelNotes:
      'Finite-difference Newton quotient with zero-step h = 0 exclusion guard.',
    variables: [
      {
        id: 'mode',
        label: 'Test Function',
        symbol: 'Mode',
        unit: '',
        min: 0,
        max: 2,
        step: 1,
        defaultValue: 0,
        discreteOptions: [
          {value: 0, label: 'Smooth f(x) = x²'},
          {value: 1, label: 'Corner f(x) = |x|'},
          {value: 2, label: 'Piecewise Jump at 0'},
        ],
      },
      {id: 'x0', label: 'Point x₀', symbol: 'x₀', unit: '', min: -2.5, max: 2.5, step: 0.25, defaultValue: 1, allowNegative: true, allowZero: true},
      {id: 'stepH', label: 'Secant Step h', symbol: 'h', unit: '', min: 0.02, max: 2.0, step: 0.02, defaultValue: 0.8, allowNegative: false, allowZero: false, zeroErrorText: 'Secant step h cannot be 0 in [f(x₀+h)−f(x₀)]/h! Observe limiting trend as h → 0.'},
      {id: 'jumpSize', label: 'Jump Offset Δ (Mode 2)', symbol: 'Δ', unit: '', min: -3, max: 3, step: 0.5, defaultValue: 2, allowNegative: true, allowZero: true},
    ],
    presets: [
      {id: 'secant-close', label: 'Secant Converging on x² (h=0.1)', values: {mode: 0, x0: 1, stepH: 0.1, jumpSize: 0}},
      {id: 'corner-abs', label: 'Sharp Corner |x| at x₀=0', values: {mode: 1, x0: 0, stepH: 0.5, jumpSize: 0}},
      {id: 'jump-disc', label: 'Jump Discontinuity at x=0', values: {mode: 2, x0: 0, stepH: 0.4, jumpSize: 2}},
    ],
    guidedSteps: [
      {
        title: 'Check |x| Continuous-but-Non-Differentiable Corner',
        instruction: 'Choose f(x) = |x| (Mode 1) at x₀ = 0.',
        expectedObservation: 'LHL = RHL = f(0) = 0 (continuous!), yet LHD = −1 while RHD = +1 (not differentiable at sharp corner).',
        presetValues: {mode: 1, x0: 0, stepH: 0.5, jumpSize: 0},
      },
    ],
    quiz: [
      {
        id: 'math5-q1',
        prompt: 'At x = 0, the modulus function f(x) = |x| is:',
        options: ['Discontinuous and not differentiable', 'Continuous but NOT differentiable', 'Differentiable but discontinuous', 'Both continuous and differentiable'],
        correctIndex: 1,
        explanation: 'At x = 0, LHL = RHL = f(0) = 0 (continuous), whereas LHD = −1 ≠ RHD = +1 (not differentiable).',
      },
      {
        id: 'math5-q2',
        prompt: 'Every differentiable function at a point c is necessarily:',
        options: ['Monotonic', 'Linear', 'Continuous at c', 'Periodic'],
        correctIndex: 2,
        explanation: 'Differentiability implies continuity at that point, though converse is false (e.g. |x| at 0).',
      },
      {
        id: 'math5-q3',
        prompt: 'For f(x) = x², what is the difference quotient [f(1+h) − f(1)] / h when h = 0.2?',
        options: ['2.0', '2.2', '1.8', '2.4'],
        correctIndex: 1,
        explanation: '[(1.2)² − 1²] / 0.2 = (1.44 − 1)/0.2 = 0.44 / 0.2 = 2.2 → approaches 2.0 as h → 0.',
      },
    ],
    relatedIds: ['math-6-tangent-normal', 'math-7-integrals', 'math-1-relations'],
    compute: (v) => {
      const m = Math.round(v.mode);
      const evalF = (x: number) =>
        m === 0 ? x * x : m === 1 ? Math.abs(x) : x >= 0 ? x + v.jumpSize : x;
      const fx0 = evalF(v.x0);
      const fxH = evalF(v.x0 + v.stepH);
      const secantSlope = (fxH - fx0) / v.stepH;
      const lhl = evalF(v.x0 - 1e-4);
      const rhl = evalF(v.x0 + 1e-4);
      const lhd = (fx0 - evalF(v.x0 - 1e-4)) / 1e-4;
      const rhd = (evalF(v.x0 + 1e-4) - fx0) / 1e-4;
      const isCont = Math.abs(lhl - rhl) < 0.05;
      const isDiff = isCont && Math.abs(lhd - rhd) < 0.05;

      const chartPoints: {x: number; y: number; y2: number}[] = [];
      for (let x = -3; x <= 3.01; x += 0.25) {
        chartPoints.push({
          x: Number(x.toFixed(2)),
          y: Number(evalF(x).toFixed(2)),
          y2: Number((fx0 + secantSlope * (x - v.x0)).toFixed(2)),
        });
      }

      return {
        metrics: [
          {label: 'Secant Slope (h=' + v.stepH + ')', value: formatNum(secantSlope, 3), highlight: true},
          {label: 'Exact LHD / RHD', value: `${formatNum(lhd, 2)} / ${formatNum(rhd, 2)}`, highlight: true},
          {label: 'Continuity at x₀', value: isCont ? 'Continuous (LHL=RHL)' : 'Discontinuous (Jump!)'},
          {label: 'Differentiability', value: isDiff ? `Differentiable (f′=${formatNum(rhd, 2)})` : 'Not Differentiable'},
        ],
        liveFormula: `[f(${formatNum(v.x0 + v.stepH, 2)}) − f(${v.x0})] / ${v.stepH} = ${formatNum(secantSlope, 3)}`,
        observationSummary: isDiff
          ? `As h shrinks toward 0, secant slope (${formatNum(secantSlope, 3)}) locks onto exact derivative f′(${v.x0}) = ${formatNum(rhd, 2)}.`
          : !isCont
            ? `Jump of ${v.jumpSize} at x = 0 breaks continuity (LHL ≠ RHL).`
            : 'Continuous at corner x = 0, but left slope (−1) ≠ right slope (+1).',
        chartPoints,
        chartMeta: {xLabel: 'x', yLabel: 'Function f(x)', y2Label: 'Secant Line'},
      };
    },
  },

  // Ch 6: Application of Derivatives (EXACT URL from prompt!)
  {
    id: 'math-6-tangent-normal',
    slug: 'tangent-and-normal-simulation',
    path: '/mathematics/applications-of-derivatives/tangent-and-normal-simulation',
    subjectId: 'maths',
    chapterId: 'math-6',
    chapterNumber: 6,
    chapterTitle: 'Application of Derivatives',
    title: 'Interactive Tangent, Normal, Slope & Local Extrema Explorer',
    seoTitle: 'Tangent and Normal Simulation | Class 12 Applications of Derivatives — Quadra 12',
    metaDescription:
      'Interactive Class 12 Calculus tangent and normal simulation. Drag or enter point x₀ along polynomials and cubics to inspect tangent slope dy/dx, normal slope −1/m, tangent/normal equations, increasing/decreasing sign, and local maxima/minima.',
    keywords: [
      'calculus derivative graph simulation',
      'tangent and normal line calculator interactive Class 12',
      'increasing decreasing maxima minima derivative lab',
    ],
    engine: 'math-derivatives',
    objective:
      'Explore instantaneous tangent slope m = f′(x₀), orthogonal normal slope −1/m, monotonicity via sign of f′(x), and classifying stationary points (f′ = 0) using f″(x).',
    formulas: [
      'Tangent Line at (x₀, y₀):  y − y₀ = f′(x₀)(x − x₀)',
      'Normal Line at (x₀, y₀):   y − y₀ = [−1 / f′(x₀)](x − x₀)',
      'Local Max: f′(c)=0, f″(c)<0  |  Local Min: f′(c)=0, f″(c)>0',
    ],
    explanation:
      'At any point (x₀, y₀) on a smooth curve y = f(x), the first derivative f′(x₀) gives the instantaneous tangent slope. Where f′(x) > 0 the curve climbs (strictly increasing); where f′(x) < 0 it descends (decreasing). At horizontal tangent turning points f′(c) = 0, the second derivative sign distinguishes a local crest (f″ < 0) from a local valley (f″ > 0).',
    observationGuide: [
      'In Cubic Mode f(x) = x³ − 3x, move x₀ cleanly to x = −1 (Local Maximum, slope 0) and x = +1 (Local Minimum, slope 0).',
      'Verify Tangent and Normal stay strictly perpendicular at every non-zero slope point!',
    ],
    instructions: [
      'Select Curve Family (Cubic x³ − ax, Parabola ax² − 2, Cosine Curve cos(x)), Parameter a, and Movable Point x₀.',
      'Inspect rendered Tangent, Normal, coordinates, monotonicity badge, and Second Derivative concavity.',
    ],
    modelNotes:
      'Exact analytical f, f′, and f″ evaluation with horizontal-tangent guard (vertical normal when f′(x₀) = 0).',
    variables: [
      {
        id: 'curveType',
        label: 'Curve Family',
        symbol: 'f(x)',
        unit: '',
        min: 0,
        max: 2,
        step: 1,
        defaultValue: 0,
        discreteOptions: [
          {value: 0, label: 'Cubic x³ − ax'},
          {value: 1, label: 'Parabola ½ax² − 2'},
          {value: 2, label: 'Wave 2·sin(x)'},
        ],
      },
      {id: 'paramA', label: 'Shape Parameter a', symbol: 'a', unit: '', min: 0.5, max: 5, step: 0.5, defaultValue: 3, allowNegative: false, allowZero: false},
      {id: 'x0', label: 'Curve Point x₀', symbol: 'x₀', unit: '', min: -2.5, max: 2.5, step: 0.1, defaultValue: 1.5, allowNegative: true, allowZero: true},
    ],
    presets: [
      {id: 'cubic-local-max', label: 'Cubic Local Max (x₀ = −1)', values: {curveType: 0, paramA: 3, x0: -1}},
      {id: 'cubic-local-min', label: 'Cubic Local Min (x₀ = +1)', values: {curveType: 0, paramA: 3, x0: 1}},
      {id: 'cubic-steep', label: 'Increasing Slope (x₀ = 1.6)', values: {curveType: 0, paramA: 3, x0: 1.6}},
    ],
    guidedSteps: [
      {
        title: 'Identify Local Extrema on x³ − 3x',
        instruction: 'Use Cubic Mode with a = 3 and test x₀ = −1 and x₀ = +1.',
        expectedObservation: 'At x₀ = −1, f′(−1) = 0 and f″ = −6 < 0 (Local Max y=2). At x₀ = +1, f′(1) = 0 and f″ = +6 > 0 (Local Min y=−2).',
        presetValues: {curveType: 0, paramA: 3, x0: -1},
      },
    ],
    quiz: [
      {
        id: 'math6-q1',
        prompt: 'What is the slope of the normal to the curve y = x³ − 3x at x = 2?',
        options: ['9', '−9', '−1/9', '1/9'],
        correctIndex: 2,
        explanation: 'dy/dx = 3x² − 3 = 3(4) − 3 = 9; normal slope = −1 / m = −1/9.',
      },
      {
        id: 'math6-q2',
        prompt: 'On which interval is f(x) = x³ − 3x strictly decreasing?',
        options: ['(−∞, −1)', '(−1, 1)', '(1, ∞)', 'Everywhere'],
        correctIndex: 1,
        explanation: 'f′(x) = 3(x² − 1) < 0 strictly between x = −1 and x = +1.',
      },
      {
        id: 'math6-q3',
        prompt: 'If f′(c) = 0 and f″(c) < 0 at an interior point c, then c is a point of:',
        options: ['Local minimum', 'Local maximum', 'Inflection always', 'Discontinuity'],
        correctIndex: 1,
        explanation: 'Downward concavity (f″ < 0) with horizontal tangent guarantees a local peak (maximum).',
      },
    ],
    relatedIds: ['math-5-limits', 'math-7-integrals', 'math-8-area-curves'],
    compute: (v) => {
      const ct = Math.round(v.curveType);
      const evalY = (x: number) =>
        ct === 0 ? x * x * x - v.paramA * x : ct === 1 ? 0.5 * v.paramA * x * x - 2 : 2 * Math.sin(x);
      const evalDy = (x: number) =>
        ct === 0 ? 3 * x * x - v.paramA : ct === 1 ? v.paramA * x : 2 * Math.cos(x);
      const evalD2y = (x: number) =>
        ct === 0 ? 6 * x : ct === 1 ? v.paramA : -2 * Math.sin(x);

      const y0 = evalY(v.x0);
      const mTan = evalDy(v.x0);
      const d2 = evalD2y(v.x0);
      const isHoriz = Math.abs(mTan) < 1e-4;
      const mNorm = isHoriz ? null : -1 / mTan;

      const behavior = isHoriz
        ? d2 < 0
          ? 'Local Maximum (f′=0, f″<0)'
          : d2 > 0
            ? 'Local Minimum (f′=0, f″>0)'
            : 'Horizontal Inflection Point'
        : mTan > 0
          ? 'Strictly Increasing (f′ > 0)'
          : 'Strictly Decreasing (f′ < 0)';

      const chartPoints: {x: number; y: number; y2: number}[] = [];
      for (let x = -2.5; x <= 2.51; x += 0.2) {
        const yVal = evalY(x);
        const yTan = y0 + mTan * (x - v.x0);
        chartPoints.push({x: Number(x.toFixed(2)), y: Number(yVal.toFixed(2)), y2: Number(yTan.toFixed(2))});
      }

      return {
        metrics: [
          {label: 'Point (x₀, y₀)', value: `(${formatNum(v.x0, 2)}, ${formatNum(y0, 2)})`, highlight: true},
          {label: 'Tangent Slope dy/dx', value: formatNum(mTan, 3), highlight: true},
          {label: 'Normal Slope −1/m', value: mNorm === null ? '∞ (Vertical Normal)' : formatNum(mNorm, 3)},
          {label: 'Curve Monotonicity / f″', value: `${behavior} (f″=${formatNum(d2, 2)})`},
        ],
        liveFormula: `Tangent: y = ${formatNum(mTan, 2)}(x − ${formatNum(v.x0, 2)}) + ${formatNum(y0, 2)}`,
        observationSummary: `At x₀ = ${v.x0}, curve state is ${behavior}. ${isHoriz ? 'Tangent is horizontal (x = ' + v.x0 + ' normal).' : `Tangent slope ${formatNum(mTan, 2)} × Normal slope ${formatNum(mNorm!, 2)} = −1.`}`,
        chartPoints,
        chartMeta: {xLabel: 'x', yLabel: 'Curve y = f(x)', y2Label: 'Tangent Line'},
      };
    },
  },

  // Ch 7: Integrals
  {
    id: 'math-7-integrals',
    slug: 'definite-integral-riemann-sum-simulation',
    path: '/mathematics/integrals/definite-integral-riemann-sum-simulation',
    subjectId: 'maths',
    chapterId: 'math-7',
    chapterNumber: 7,
    chapterTitle: 'Integrals',
    title: 'Definite Integrals, Riemann Sums & Fundamental Theorem Lab',
    seoTitle: 'Definite Integral & Riemann Sum Simulation | Class 12 Maths — Quadra 12',
    metaDescription:
      'Interactive Class 12 Integrals workbench. Vary lower limit a, upper limit b, and subinterval rectangles n to watch Left/Right/Midpoint Riemann sums converge smoothly to exact ∫ₐᵇ f(x) dx = F(b) − F(a).',
    keywords: [
      'Riemann sum definite integral simulation Class 12',
      'Fundamental Theorem of Calculus area accumulation visualizer',
      'numerical integration midpoint rectangles error calculator',
    ],
    engine: 'math-integrals',
    objective:
      'Visualize definite integration as the limiting sum of thin rectangles ∑ f(xᵢ)Δx as partition count n → ∞, and compare it directly with F(b) − F(a).',
    formulas: [
      '∫ₐᵇ f(x) dx = lim_{n→∞} ∑_{i=1}^n f(xᵢ) · Δx   where Δx = (b − a) / n',
      'Fundamental Theorem: ∫ₐᵇ f(x) dx = F(b) − F(a)',
    ],
    explanation:
      'A Riemann sum divides interval [a, b] into n equal strips of width Δx = (b − a)/n and sums rectangle areas f(xᵢ)Δx. With small n (e.g. 4 strips), coarse step-edges leave approximation error; as n grows to 40+, those gaps vanish and the Riemann sum converges cleanly to the exact antiderivative difference F(b) − F(a).',
    observationGuide: [
      'Set ∫₀² x² dx (curve 0, a=0, b=2): increase subintervals n from 2 → 8 → 40 and watch Riemann sum converge onto exact 8/3 = 2.667!',
    ],
    instructions: [
      'Pick Integrand f(x) (x², 4−x², sin x + 1.5, e^{0.5x}), Integration Bounds a and b, and Rectangle Count n.',
      'Compare live Riemann Approximation vs Exact F(b) − F(a) and Approximation Error %.',
    ],
    modelNotes:
      'Midpoint Riemann sum rule paired with exact analytical antiderivatives F(b) − F(a).',
    variables: [
      {
        id: 'fnMode',
        label: 'Integrand f(x)',
        symbol: 'f(x)',
        unit: '',
        min: 0,
        max: 2,
        step: 1,
        defaultValue: 0,
        discreteOptions: [
          {value: 0, label: 'f(x) = x²'},
          {value: 1, label: 'f(x) = x + 1'},
          {value: 2, label: 'f(x) = sin(x) + 1.5'},
        ],
      },
      {id: 'aLim', label: 'Lower Limit a', symbol: 'a', unit: '', min: 0, max: 3, step: 0.25, defaultValue: 0, allowNegative: false, allowZero: true},
      {id: 'bLim', label: 'Upper Limit b', symbol: 'b', unit: '', min: 0.5, max: 4, step: 0.25, defaultValue: 2, allowNegative: false, allowZero: false},
      {id: 'rectsN', label: 'Subintervals n', symbol: 'n', unit: 'rects', min: 2, max: 50, step: 2, defaultValue: 8, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'x2-0-2', label: '∫₀² x² dx = 8/3 (2.667)', values: {fnMode: 0, aLim: 0, bLim: 2, rectsN: 8}},
      {id: 'fine-40', label: 'Converged Fine n=40', values: {fnMode: 0, aLim: 0, bLim: 2, rectsN: 40}},
    ],
    guidedSteps: [
      {
        title: 'Observe Convergence as n Grows',
        instruction: 'Keep ∫₀² x² dx fixed and raise rectangles n from 4 to 40.',
        expectedObservation: 'Error shrinks by ~100× (since Midpoint error scales as 1/n²) toward exact 2.6667.',
        presetValues: {fnMode: 0, aLim: 0, bLim: 2, rectsN: 40},
      },
    ],
    quiz: [
      {
        id: 'math7-q1',
        prompt: 'Evaluate exact definite integral ∫₀² x² dx:',
        options: ['4/3', '8/3', '4', '2'],
        correctIndex: 1,
        explanation: '[x³/3]₀² = 8/3 − 0 = 8/3 ≈ 2.667.',
      },
      {
        id: 'math7-q2',
        prompt: 'What is the value of ∫_{-a}^{a} f(x) dx if f(x) is an odd function (f(−x) = −f(x))?',
        options: ['2 ∫₀ᵃ f(x) dx', 'Zero', 'a²', 'f(a) − f(−a)'],
        correctIndex: 1,
        explanation: 'Symmetric negative and positive signed areas on [−a, 0] and [0, a] cancel identically to 0.',
      },
      {
        id: 'math7-q3',
        prompt: 'By the Fundamental Theorem of Calculus, if F′(x) = f(x), then d/dx ∫ₐˣ f(t) dt equals:',
        options: ['F(a)', 'f(x)', '0', 'f(x) − f(a)'],
        correctIndex: 1,
        explanation: 'Differentiation and definite area accumulation act as inverse operations.',
      },
    ],
    relatedIds: ['math-6-tangent-normal', 'math-8-area-curves', 'math-9-diff-eq'],
    compute: (v) => {
      const m = Math.round(v.fnMode);
      const a = Math.min(v.aLim, v.bLim);
      const b = Math.max(v.aLim, v.bLim);
      const n = Math.max(1, Math.round(v.rectsN));
      const f = (x: number) => (m === 0 ? x * x : m === 1 ? x + 1 : Math.sin(x) + 1.5);
      const antiF = (x: number) =>
        m === 0 ? (x * x * x) / 3 : m === 1 ? 0.5 * x * x + x : -Math.cos(x) + 1.5 * x;

      const dx = (b - a) / n;
      let riemannMid = 0;
      for (let i = 0; i < n; i++) {
        const midX = a + (i + 0.5) * dx;
        riemannMid += f(midX) * dx;
      }
      const exact = antiF(b) - antiF(a);
      const absErr = Math.abs(exact - riemannMid);

      const chartPoints: {x: number; y: number}[] = [];
      for (let x = 0; x <= 4.01; x += 0.2) {
        chartPoints.push({x: Number(x.toFixed(2)), y: Number(f(x).toFixed(3))});
      }

      const fnLabel = m === 0 ? 'x²' : m === 1 ? '(x + 1)' : '(sin x + 1.5)';
      return {
        metrics: [
          {label: 'Exact Integral ∫ f(x)dx', value: formatNum(exact, 4), highlight: true},
          {label: `Riemann Sum (n=${n})`, value: formatNum(riemannMid, 4), highlight: true},
          {label: 'Step Width Δx', value: formatNum(dx, 3)},
          {label: 'Approximation Error', value: formatNum(absErr, 5)},
        ],
        liveFormula: `∫_${a}^${b} ${fnLabel} dx = F(${b}) − F(${a}) = ${formatNum(exact, 4)}`,
        observationSummary: `Dividing [${a}, ${b}] into ${n} strips (Δx=${formatNum(dx, 3)}) yields midpoint sum ${formatNum(riemannMid, 4)} within ${formatNum(absErr, 5)} of exact integral.`,
        chartPoints,
        chartMeta: {xLabel: 'x', yLabel: `f(x) = ${fnLabel}`},
      };
    },
  },

  // Ch 8: Application of Integrals
  {
    id: 'math-8-area-curves',
    slug: 'area-between-curves-ellipse-simulation',
    path: '/mathematics/applications-of-integrals/area-between-curves-ellipse-simulation',
    subjectId: 'maths',
    chapterId: 'math-8',
    chapterNumber: 8,
    chapterTitle: 'Application of Integrals',
    title: 'Area Between Two Curves & Ellipse Area Integration Lab',
    seoTitle: 'Area Under & Between Curves Integration Simulation | Class 12 — Quadra 12',
    metaDescription:
      'Interactive Class 12 Applications of Integrals simulator. Compute exact bounded area ∫ₐᵇ |y_top − y_bot| dx between parabola y = ax² and line y = mx, or ellipse x²/a² + y²/b² = 1 with movable boundary controls.',
    keywords: [
      'area between two curves definite integral simulation Class 12',
      'area enclosed by parabola and line calculus lab',
      'ellipse area pi a b integral visualiser',
    ],
    engine: 'math-area-between-curves',
    objective:
      'Compute the exact enclosed geometric area between intersecting curves (e.g. parabola y = ax² and line y = mx) by locating intersection limits x = 0 and x = m/a and integrating upper minus lower boundary.',
    formulas: [
      'Enclosed Area A = ∫_{x₁}^{x₂} (y_upper − y_lower) dx',
      'Between y = mx and y = ax²: Intersections 0 and m/a  ⟹  Area = m³ / (6a²)',
    ],
    explanation:
      'Integrating from the left intersection x₁ to right intersection x₂ sums infinitesimally thin vertical strips of height y_upper(x) − y_lower(x). Between line y = mx (upper) and upward parabola y = ax² (lower), the curves cross at x = 0 and x = m/a, capturing exact area A = m³ / (6a²).',
    observationGuide: [
      'Set a = 1 (y = x²) and line slope m = 2 (y = 2x): intersections sit cleanly at (0,0) and (2,4), enclosing Area = 2³ / 6 = 4/3 ≈ 1.333 sq units.',
    ],
    instructions: [
      'Adjust Parabola Curvature a (y = ax²) and Line Slope m (y = mx), or inspect symmetric vertical strip x.',
      'Observe shaded bounded lens region, intersection coordinates, and live integral evaluation.',
    ],
    modelNotes:
      'Exact analytical shaded area between y = mx and y = ax² on [0, m/a].',
    variables: [
      {id: 'paraA', label: 'Parabola Coefficient a (y=ax²)', symbol: 'a', unit: '', min: 0.25, max: 3, step: 0.25, defaultValue: 1, allowNegative: false, allowZero: false, zeroErrorText: 'Curvature a cannot be 0 (parabola flattens onto y=0 with no bounded finite right intersection).'},
      {id: 'lineM', label: 'Line Slope m (y=mx)', symbol: 'm', unit: '', min: 0.5, max: 5, step: 0.25, defaultValue: 2, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'std-parabola-line', label: 'y=2x & y=x² (Area = 4/3)', values: {paraA: 1, lineM: 2}},
      {id: 'wide-lens', label: 'Slope 3 & y=0.5x² (Area = 18)', values: {paraA: 0.5, lineM: 3}},
    ],
    guidedSteps: [
      {
        title: 'Compute Standard CBSE Bounded Area',
        instruction: 'Set parabola y = 1·x² and line y = 2·x.',
        expectedObservation: 'Curves meet at (0,0) and (2,4); ∫₀² (2x − x²) dx = [x² − x³/3]₀² = 4 − 8/3 = 4/3 ≈ 1.333 sq units.',
        presetValues: {paraA: 1, lineM: 2},
      },
    ],
    quiz: [
      {
        id: 'math8-q1',
        prompt: 'What is the area bounded by the parabola y = x² and the line y = x in the first quadrant?',
        options: ['1/2', '1/3', '1/6', '2/3'],
        correctIndex: 2,
        explanation: 'Intersecting at x = 0 and x = 1: ∫₀¹ (x − x²) dx = 1/2 − 1/3 = 1/6.',
      },
      {
        id: 'math8-q2',
        prompt: 'What is the total area enclosed by the ellipse x²/16 + y²/9 = 1?',
        options: ['7π', '12π', '25π', '144π'],
        correctIndex: 1,
        explanation: 'Total ellipse area = πab = π × 4 × 3 = 12π sq units.',
      },
      {
        id: 'math8-q3',
        prompt: 'If a curve crosses the x-axis, how must we compute geometric area over [a, b]?',
        options: ['Take plain ∫ f(x) dx without signs', 'Split at roots and integrate |f(x)|', 'Multiply by 2π', 'Differentiate first'],
        correctIndex: 1,
        explanation: 'Geometric area is strictly non-negative, so negative loops below x-axis are taken with absolute value.',
      },
    ],
    relatedIds: ['math-7-integrals', 'math-6-tangent-normal', 'math-9-diff-eq'],
    compute: (v) => {
      const xInt = v.lineM / v.paraA;
      const yInt = v.lineM * xInt;
      const area = Math.pow(v.lineM, 3) / (6 * v.paraA * v.paraA);

      const chartPoints: {x: number; y: number; y2: number}[] = [];
      const maxX = Math.max(2, xInt * 1.2);
      const step = maxX / 20;
      for (let x = 0; x <= maxX + 0.001; x += step) {
        chartPoints.push({
          x: Number(x.toFixed(2)),
          y: Number((v.lineM * x).toFixed(2)),
          y2: Number((v.paraA * x * x).toFixed(2)),
        });
      }

      return {
        metrics: [
          {label: 'Bounded Area A', value: formatNum(area, 4), unit: 'sq units', highlight: true},
          {label: 'Upper Intersection', value: `(${formatNum(xInt, 2)}, ${formatNum(yInt, 2)})`, highlight: true},
          {label: 'Limits of Integration', value: `[0, ${formatNum(xInt, 2)}]`},
          {label: 'Centroid-Slice Check', value: `m³/(6a²) = ${formatNum(area, 3)}`},
        ],
        liveFormula: `∫_0^${formatNum(xInt, 2)} (${v.lineM}x − ${v.paraA}x²) dx = ${formatNum(area, 4)}`,
        observationSummary: `Upper line y = ${v.lineM}x and lower parabola y = ${v.paraA}x² intersect at x = 0 and x = ${formatNum(xInt, 2)}, enclosing ${formatNum(area, 3)} sq units.`,
        chartPoints,
        chartMeta: {xLabel: 'x', yLabel: 'Line y = mx', y2Label: 'Parabola y = ax²'},
      };
    },
  },

  // Ch 9: Differential Equations
  {
    id: 'math-9-diff-eq',
    slug: 'differential-equation-slope-field-simulation',
    path: '/mathematics/differential-equations/differential-equation-slope-field-simulation',
    subjectId: 'maths',
    chapterId: 'math-9',
    chapterNumber: 9,
    chapterTitle: 'Differential Equations',
    title: 'Differential Equation Slope Field & Initial-Value Solution Lab',
    seoTitle: 'Differential Equations Slope Field Simulation | Class 12 Maths — Quadra 12',
    metaDescription:
      'Interactive Class 12 Differential Equations slope field explorer. Compare general vs particular solution trajectories passing through initial condition (x₀, y₀) for dy/dx = kx, dy/dx = −x/y (circles), and dy/dx = ky.',
    keywords: [
      'differential equations slope field simulation Class 12',
      'particular vs general solution initial value problem IVP',
      'first order linear separable ODE visualizer',
    ],
    engine: 'math-diff-eq',
    objective:
      'Visualize direction slope segments (x, y) ↦ dy/dx across the plane and see how specifying initial point (0, y₀) selects one unique particular solution out of the general family.',
    formulas: [
      'Separable dy/dx = k·x  ⟹  y = ½k·x² + C   (Family of Parabolas)',
      'Separable dy/dx = k·y  ⟹  y = y₀·e^(kx)   (Exponential Growth/Decay)',
      'Orthogonal dy/dx = −x/y ⟹ x² + y² = R²   (Concentric Circles)',
    ],
    explanation:
      'A first-order differential equation dy/dx = F(x, y) prescribes the exact tangent slope at every grid point (x, y), forming a direction field. Any integral curve threading tangentially through those arrows is a General Solution containing arbitrary constant C; fixing one point (x₀, y₀) determines C uniquely to trace the Particular Solution.',
    observationGuide: [
      'Change Initial Value y₀ from 0.5 to 2.5 and watch the yellow/terracotta trajectory glide parallel to the underlying slope vectors without changing the slope field.',
    ],
    instructions: [
      'Pick ODE Family (dy/dx = k·x, dy/dx = k·y, dy/dx = −x/y circle quadrant), Constant k, and Initial Condition y(0) = y₀.',
      'Inspect live 2D Vector Direction Field alongside traced Particular Solution Curve.',
    ],
    modelNotes:
      'Exact closed-form particular solutions overlaid onto uniformly sampled unit-normalized slope segments.',
    variables: [
      {
        id: 'odeMode',
        label: 'ODE Form dy/dx',
        symbol: 'ODE',
        unit: '',
        min: 0,
        max: 2,
        step: 1,
        defaultValue: 0,
        discreteOptions: [
          {value: 0, label: 'dy/dx = k·x (Parabola)'},
          {value: 1, label: 'dy/dx = k·y (Exponential)'},
          {value: 2, label: 'dy/dx = −x/y (Circle)'},
        ],
      },
      {id: 'paramK', label: 'Rate Parameter k', symbol: 'k', unit: '', min: -2, max: 2, step: 0.25, defaultValue: 1, allowNegative: true, allowZero: true},
      {id: 'y0', label: 'Initial Value y(0) = y₀', symbol: 'y₀', unit: '', min: 0.5, max: 4, step: 0.25, defaultValue: 1.5, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'parabola-ode', label: 'dy/dx = x through (0, 1.5)', values: {odeMode: 0, paramK: 1, y0: 1.5}},
      {id: 'decay-ode', label: 'Decay dy/dx = −0.5y', values: {odeMode: 1, paramK: -0.5, y0: 3}},
      {id: 'circle-ode', label: 'Circle dy/dx = −x/y (R=2.5)', values: {odeMode: 2, paramK: 1, y0: 2.5}},
    ],
    guidedSteps: [
      {
        title: 'Observe Circular Integral Curves',
        instruction: 'Select dy/dx = −x/y (Mode 2) with y₀ = 2.5.',
        expectedObservation: 'Because y dy + x dx = 0, slopes stay strictly perpendicular to radii, generating circular arc x² + y² = 6.25.',
        presetValues: {odeMode: 2, paramK: 1, y0: 2.5},
      },
    ],
    quiz: [
      {
        id: 'math9-q1',
        prompt: 'What are the Order and Degree of (d²y/dx²)³ + (dy/dx)² + y = 0?',
        options: ['Order 3, Degree 2', 'Order 2, Degree 3', 'Order 2, Degree 2', 'Order 1, Degree 3'],
        correctIndex: 1,
        explanation: 'Highest derivative is second-order (d²y/dx²), and its highest power is 3 → Order 2, Degree 3.',
      },
      {
        id: 'math9-q2',
        prompt: 'How many arbitrary constants appear in the general solution of a 2nd-order differential equation?',
        options: ['0', '1', '2', '3'],
        correctIndex: 2,
        explanation: 'Each integration introduces one independent constant; nth-order ODE general solutions carry n constants.',
      },
      {
        id: 'math9-q3',
        prompt: 'What is the Integrating Factor (I.F.) of the linear ODE dy/dx + (2/x)y = x²?',
        options: ['e^(2x)', 'x²', '2x', 'ln x'],
        correctIndex: 1,
        explanation: 'I.F. = e^(∫ (2/x) dx) = e^(2 ln x) = x².',
      },
    ],
    relatedIds: ['math-7-integrals', 'math-6-tangent-normal', 'bio-11-population'],
    compute: (v) => {
      const m = Math.round(v.odeMode);
      const chartPoints: {x: number; y: number}[] = [];
      let yAt2 = 0;
      if (m === 0) {
        yAt2 = 0.5 * v.paramK * 4 + v.y0;
        for (let x = -2.5; x <= 2.51; x += 0.25) {
          chartPoints.push({x: Number(x.toFixed(2)), y: Number((0.5 * v.paramK * x * x + v.y0).toFixed(2))});
        }
      } else if (m === 1) {
        yAt2 = v.y0 * Math.exp(v.paramK * 2);
        for (let x = -2.5; x <= 2.51; x += 0.25) {
          chartPoints.push({x: Number(x.toFixed(2)), y: Number(Math.min(20, v.y0 * Math.exp(v.paramK * x)).toFixed(2))});
        }
      } else {
        const R = v.y0;
        yAt2 = R >= 2 ? Math.sqrt(R * R - 4) : 0;
        for (let x = -R; x <= R + 0.001; x += R / 10) {
          const xc = Math.max(-R, Math.min(R, x));
          chartPoints.push({x: Number(xc.toFixed(2)), y: Number(Math.sqrt(Math.max(0, R * R - xc * xc)).toFixed(2))});
        }
      }

      const eqStr =
        m === 0
          ? `y = ${formatNum(0.5 * v.paramK, 2)}x² + ${v.y0}`
          : m === 1
            ? `y = ${v.y0}·e^(${v.paramK}x)`
            : `x² + y² = ${formatNum(v.y0 * v.y0, 2)}`;

      return {
        metrics: [
          {label: 'Particular Solution', value: eqStr, highlight: true},
          {label: 'Value at x = 2', value: m === 2 && v.y0 < 2 ? 'Outside Circle Domain' : formatNum(yAt2, 3), highlight: true},
          {label: 'Order & Linearity', value: m === 2 ? 'Order 1 · Separable' : 'Order 1 · Linear'},
          {label: 'Arbitrary Constant C', value: m === 2 ? `R² = ${formatNum(v.y0 * v.y0, 2)}` : `C = ${v.y0}`},
        ],
        liveFormula: `IVP Solution through (0, ${v.y0}):  ${eqStr}`,
        observationSummary: `Direction field prescribes local tangent slope dy/dx; initial point (0, ${v.y0}) locks constant C cleanly to yield ${eqStr}.`,
        chartPoints,
        chartMeta: {xLabel: 'x', yLabel: 'Particular Solution y(x)'},
      };
    },
  },

  // Ch 10: Vector Algebra
  {
    id: 'math-10-vectors',
    slug: 'vector-algebra-dot-cross-simulation',
    path: '/mathematics/vector-algebra/vector-algebra-simulation',
    subjectId: 'maths',
    chapterId: 'math-10',
    chapterNumber: 10,
    chapterTitle: 'Vector Algebra',
    title: '2D/3D Vector Addition, Dot Product Projection & Cross Product Lab',
    seoTitle: 'Vector Algebra Dot & Cross Product Simulation | Class 12 Maths — Quadra 12',
    metaDescription:
      'Interactive Class 12 Vector Algebra workbench. Adjust components of vectors a and b to visualize resultant a + b, orthogonal projection, dot product a·b, angle θ, and cross product area |a × b|.',
    keywords: [
      'vector algebra dot cross product simulation Class 12',
      'vector addition parallelogram law projection calculator',
      'angle between two vectors cross product area lab',
    ],
    engine: 'math-vectors',
    objective:
      'Compute vector resultant a + b, scalar dot product a·b = |a||b|cosθ, vector projection, angle θ, and parallelogram area |a × b| = |a||b|sinθ geometrically.',
    formulas: [
      'a · b = a₁b₁ + a₂b₂ + a₃b₃ = |a||b| cos θ',
      'Parallelogram Area = |a × b| = |a||b| sin θ',
      'Projection of a on b = (a · b) / |b|',
    ],
    explanation:
      'Two vectors a and b interact geometrically in complementary ways: their Dot Product measures parallel alignment (vanishing to 0 when orthogonal at 90°), whereas their Cross Product vector points perpendicular to their plane with magnitude equal to the area of the parallelogram they span (vanishing when parallel at 0° or 180°).',
    observationGuide: [
      'Set a = (3, 4) and b = (−4, 3): verify a · b = 0 so vectors meet at exact 90.0° and |a × b| = 25 (full rectangle area)!',
    ],
    instructions: [
      'Enter Vector a (aₓ, aᵧ) and Vector b (bₓ, bᵧ) components (with z-component fixed 0 or switchable in 3D geometry lab).',
      'Observe tip-to-tail / parallelogram resultant a + b, orthogonal projection shadow, and dot/cross products.',
    ],
    modelNotes:
      'Planar 2D slice of R³ space (z = 0) so resultant, projection shadow, and signed z-component of a × b render cleanly.',
    variables: [
      {id: 'ax', label: 'Vector aₓ', symbol: 'aₓ', unit: '', min: -6, max: 6, step: 0.5, defaultValue: 4, allowNegative: true, allowZero: true},
      {id: 'ay', label: 'Vector aᵧ', symbol: 'aᵧ', unit: '', min: -6, max: 6, step: 0.5, defaultValue: 1, allowNegative: true, allowZero: true},
      {id: 'bx', label: 'Vector bₓ', symbol: 'bₓ', unit: '', min: -6, max: 6, step: 0.5, defaultValue: 2, allowNegative: true, allowZero: true},
      {id: 'by', label: 'Vector bᵧ', symbol: 'bᵧ', unit: '', min: -6, max: 6, step: 0.5, defaultValue: 4, allowNegative: true, allowZero: true},
    ],
    presets: [
      {id: 'acute', label: 'Acute Angle Vectors', values: {ax: 4, ay: 1, bx: 2, by: 4}},
      {id: 'ortho', label: 'Perpendicular (90°, a·b = 0)', values: {ax: 3, ay: 4, bx: -4, by: 3}},
      {id: 'parallel', label: 'Parallel (0°, a×b = 0)', values: {ax: 2, ay: 1, bx: 4, by: 2}},
    ],
    guidedSteps: [
      {
        title: 'Test Orthogonality via Dot Product',
        instruction: 'Set a = (3, 4) and b = (−4, 3).',
        expectedObservation: 'a·b = (3)(−4) + (4)(3) = 0; angle θ = 90°, scalar projection = 0, and area |a×b| = 25.',
        presetValues: {ax: 3, ay: 4, bx: -4, by: 3},
      },
    ],
    quiz: [
      {
        id: 'math10-q1',
        prompt: 'Two non-zero vectors a and b are perpendicular if and only if:',
        options: ['a × b = 0', 'a · b = 0', '|a| = |b|', 'a + b = 0'],
        correctIndex: 1,
        explanation: 'a · b = |a||b|cos(90°) = 0 iff vectors are orthogonal.',
      },
      {
        id: 'math10-q2',
        prompt: 'For unit vector â along (3î + 4ĵ), what is â?',
        options: ['3î + 4ĵ', '(3/5)î + (4/5)ĵ', '(3/25)î + (4/25)ĵ', '5(3î + 4ĵ)'],
        correctIndex: 1,
        explanation: '|3î + 4ĵ| = √(9 + 16) = 5, so unit vector â = a / |a| = 0.6î + 0.8ĵ.',
      },
      {
        id: 'math10-q3',
        prompt: 'What is the area of triangle formed by adjacent edge vectors a and b?',
        options: ['a · b', '|a × b|', '½ |a × b|', '|a| + |b|'],
        correctIndex: 2,
        explanation: 'Parallelogram area is |a × b|, so half gives triangle area = ½ |a × b|.',
      },
    ],
    relatedIds: ['math-11-3d-vectors', 'math-4-determinants', 'phy-4-lorentz-force'],
    compute: (v) => {
      const magA = Math.hypot(v.ax, v.ay);
      const magB = Math.hypot(v.bx, v.by);
      const dot = v.ax * v.bx + v.ay * v.by;
      const crossZ = v.ax * v.by - v.ay * v.bx;
      const areaPara = Math.abs(crossZ);
      const angleDeg =
        magA > 1e-9 && magB > 1e-9
          ? (Math.acos(Math.max(-1, Math.min(1, dot / (magA * magB)))) * 180) / Math.PI
          : NaN;
      const projOnB = magB > 1e-9 ? dot / magB : NaN;

      return {
        metrics: [
          {label: 'Resultant a + b', value: `(${v.ax + v.bx})î + (${v.ay + v.by})ĵ`, highlight: true},
          {label: 'Dot Product a · b / θ', value: `${formatNum(dot, 2)} (${Number.isFinite(angleDeg) ? formatNum(angleDeg, 1) + '°' : 'Zero Vector'})`, highlight: true},
          {label: 'Cross Product a × b', value: `${crossZ >= 0 ? '+' : ''}${formatNum(crossZ, 2)} k̂ (Area=${formatNum(areaPara, 2)})`},
          {label: 'Scalar Proj a on b', value: Number.isFinite(projOnB) ? formatNum(projOnB, 3) : 'Undefined (|b|=0)'},
        ],
        warnings: magA === 0 || magB === 0 ? ['Zero vector present: angle between vectors requires non-zero |a| and |b|.'] : undefined,
        liveFormula: `a·b = (${v.ax})(${v.bx}) + (${v.ay})(${v.by}) = ${formatNum(dot, 2)}   |   |a×b| = ${formatNum(areaPara, 2)}`,
        observationSummary: Number.isFinite(angleDeg)
          ? `Angle between a (|a|=${formatNum(magA, 2)}) and b (|b|=${formatNum(magB, 2)}) is ${formatNum(angleDeg, 1)}°, spanning parallelogram area ${formatNum(areaPara, 2)}.`
          : 'Zero-magnitude vector has indeterminate direction angle.',
      };
    },
  },

  // Ch 11: Three-Dimensional Geometry (EXACT URL from prompt!)
  {
    id: 'math-11-3d-vectors',
    slug: '3d-vector-simulation',
    path: '/mathematics/three-dimensional-geometry/3d-vector-simulation',
    subjectId: 'maths',
    chapterId: 'math-11',
    chapterNumber: 11,
    chapterTitle: 'Three-Dimensional Geometry',
    title: '3D Direction Cosines, Lines & Skew-Line Shortest Distance Lab',
    seoTitle: '3D Vector & Three-Dimensional Geometry Simulation | Class 12 Maths — Quadra 12',
    metaDescription:
      'Interactive Class 12 3D Geometry visualizer. Rotate 3D Cartesian axes, adjust direction ratios (a, b, c) and point coordinates (x₁, y₁, z₁) to inspect unit vector & direction cosines (l²+m²+n²=1), line angles, and skew shortest distance.',
    keywords: [
      '3D vector interactive geometry',
      'three dimensional geometry direction cosines shortest distance simulation',
      'Class 12 skew lines shortest distance calculator',
    ],
    engine: 'math-3d-geometry',
    objective:
      'Verify direction cosine identity l² + m² + n² = 1 for 3D space vectors and compute exact angle & perpendicular shortest distance between lines in R³.',
    formulas: [
      'Direction Cosines: l = a/|r|, m = b/|r|, n = c/|r|   ⟹   l² + m² + n² = 1',
      'Angle cos θ = |b₁ · b₂| / (|b₁| |b₂|)',
      'Skew Distance d = |(a₂ − a₁) · (b₁ × b₂)| / |b₁ × b₂|',
    ],
    explanation:
      'In 3D space, a line passing through position vector a₁ parallel to direction vector b₁ = (a, b, c) follows r = a₁ + λb₁. Normalizing b₁ yields direction cosines (l, m, n) = (cos α, cos β, cos γ) whose squares always sum to 1. Two non-parallel, non-intersecting 3D lines (skew lines) have a unique common perpendicular shortest distance projected along b₁ × b₂.',
    observationGuide: [
      'Inspect Direction Ratios (1, 2, 2): magnitude |b₁| = √(1+4+4) = 3 gives exact rational direction cosines (1/3, 2/3, 2/3) with sum of squares = 1.000.',
      'Drag horizontally on the 3D viewport to orbit the spatial X-Y-Z triad!',
    ],
    instructions: [
      'Enter Line 1 Direction Vector b₁ = (dx, dy, dz) and Vertical Skew Offset Δz between Line 1 and Line 2 (which runs along X-axis b₂ = (1, 0, 0) unless angled).',
      'Drag on canvas (or use Yaw Angle slider) to orbit 3D cube projection and inspect angle & shortest distance.',
    ],
    modelNotes:
      'Interactive isometric/perspective R³ vector projector with zero-vector direction guard.',
    variables: [
      {id: 'dx', label: 'Direction Ratio a (x)', symbol: 'dₓ', unit: '', min: -5, max: 5, step: 0.5, defaultValue: 1, allowNegative: true, allowZero: true},
      {id: 'dy', label: 'Direction Ratio b (y)', symbol: 'dᵧ', unit: '', min: -5, max: 5, step: 0.5, defaultValue: 2, allowNegative: true, allowZero: true},
      {id: 'dz', label: 'Direction Ratio c (z)', symbol: 'd_z', unit: '', min: -5, max: 5, step: 0.5, defaultValue: 2, allowNegative: true, allowZero: true},
      {id: 'offsetZ', label: 'Skew Separation Δz', symbol: 'Δz', unit: '', min: 0, max: 5, step: 0.5, defaultValue: 2, allowNegative: false, allowZero: true},
    ],
    presets: [
      {id: 'pyth-122', label: 'Rational Quadruple (1, 2, 2)', values: {dx: 1, dy: 2, dz: 2, offsetZ: 2}},
      {id: 'equal-axes', label: 'Equally Inclined (1, 1, 1)', values: {dx: 1, dy: 1, dz: 1, offsetZ: 1.5}},
    ],
    guidedSteps: [
      {
        title: 'Verify Direction Cosines Sum-of-Squares = 1',
        instruction: 'Set Direction Ratios to (1, 2, 2).',
        expectedObservation: '|b₁| = 3, giving l = 1/3, m = 2/3, n = 2/3, and l² + m² + n² = 1/9 + 4/9 + 4/9 = 1.000.',
        presetValues: {dx: 1, dy: 2, dz: 2, offsetZ: 2},
      },
    ],
    quiz: [
      {
        id: 'math11-q1',
        prompt: 'If a line makes equal angles α with all three positive coordinate axes, what are its direction cosines?',
        options: ['(1, 1, 1)', '(±1/√3, ±1/√3, ±1/√3)', '(1/3, 1/3, 1/3)', '(1/√2, 1/√2, 0)'],
        correctIndex: 1,
        explanation: '3 cos²α = 1 ⟹ cos α = ±1/√3.',
      },
      {
        id: 'math11-q2',
        prompt: 'What are the direction cosines of the vector b = î + 2ĵ + 2k̂?',
        options: ['(1, 2, 2)', '(1/3, 2/3, 2/3)', '(1/5, 2/5, 2/5)', '(1/9, 4/9, 4/9)'],
        correctIndex: 1,
        explanation: 'Length |b| = √(1² + 2² + 2²) = √9 = 3, so divide each component by 3.',
      },
      {
        id: 'math11-q3',
        prompt: 'Two skew lines in 3D space are lines that are:',
        options: ['Intersecting at right angles', 'Parallel and coplanar', 'Neither parallel nor intersecting (non-coplanar)', 'Collinear'],
        correctIndex: 2,
        explanation: 'Skew lines lie in distinct planes and therefore never intersect yet are not parallel.',
      },
    ],
    relatedIds: ['math-10-vectors', 'math-4-determinants', 'phy-4-lorentz-force'],
    compute: (v) => {
      const mag = Math.sqrt(v.dx * v.dx + v.dy * v.dy + v.dz * v.dz);
      const isZero = mag < 1e-6;
      const l = isZero ? 0 : v.dx / mag;
      const m = isZero ? 0 : v.dy / mag;
      const n = isZero ? 0 : v.dz / mag;
      // Compare L1 (through origin along b1) vs reference skew line L2 through (0, 1, offsetZ) along (0, 1, 0)
      // b1 x b2 where b2 = (0, 1, 0) is (-dz, 0, dx)
      const cx = -v.dz;
      const cz = v.dx;
      const crossMag = Math.hypot(cx, cz);
      const sepDot = 0 * cx + 1 * 0 + v.offsetZ * cz;
      const skewDist = crossMag > 1e-6 ? Math.abs(sepDot) / crossMag : Math.hypot(1, v.offsetZ);
      const angleYDeg = isZero ? NaN : (Math.acos(Math.min(1, Math.abs(m))) * 180) / Math.PI;

      return {
        metrics: [
          {label: 'Magnitude |b₁|', value: formatNum(mag, 3), highlight: true},
          {label: 'Direction Cosines (l, m, n)', value: isZero ? 'Undefined (0 vector)' : `(${formatNum(l, 3)}, ${formatNum(m, 3)}, ${formatNum(n, 3)})`, highlight: true},
          {label: 'Identity l² + m² + n²', value: isZero ? '0' : formatNum(l * l + m * m + n * n, 4)},
          {label: 'Skew Dist to Ref L₂ / β°', value: `${formatNum(skewDist, 3)} | ${Number.isFinite(angleYDeg) ? formatNum(angleYDeg, 1) + '°' : '—'}`},
        ],
        warnings: isZero ? ['Zero vector (0, 0, 0) has no direction; set at least one component non-zero.'] : undefined,
        liveFormula: isZero ? 'b₁ = (0,0,0) invalid' : `r = λ(${v.dx}î + ${v.dy}ĵ + ${v.dz}k̂)  |  l²+m²+n² = 1`,
        observationSummary: isZero
          ? 'Direction vector cannot be zero.'
          : `Vector b₁ = (${v.dx}, ${v.dy}, ${v.dz}) has length ${formatNum(mag, 2)}, unit cosines (${formatNum(l, 2)}, ${formatNum(m, 2)}, ${formatNum(n, 2)}), and skew clearance ${formatNum(skewDist, 2)} from L₂.`,
      };
    },
  },

  // Ch 12: Linear Programming
  {
    id: 'math-12-lpp',
    slug: 'linear-programming-feasible-region-simulation',
    path: '/mathematics/linear-programming/linear-programming-feasible-region-simulation',
    subjectId: 'maths',
    chapterId: 'math-12',
    chapterNumber: 12,
    chapterTitle: 'Linear Programming',
    title: 'Linear Programming Feasible Region & Corner-Point Optimizer Lab',
    seoTitle: 'Linear Programming Corner Point Simulation | Class 12 Maths — Quadra 12',
    metaDescription:
      'Interactive Class 12 Linear Programming (LPP) solver. Adjust objective weights c₁, c₂ in Z = c₁x + c₂y and constraint limits to shade the convex feasible polygon, evaluate every corner vertex, and pinpoint optimal Z_max.',
    keywords: [
      'linear programming feasible region corner point simulation',
      'LPP graphical method maximize Z calculator Class 12',
      'convex polygon constraints optimizer maths lab',
    ],
    engine: 'math-lpp',
    objective:
      'Plot linear inequality half-planes (x ≥ 0, y ≥ 0, x + 2y ≤ C₁, 3x + y ≤ C₂), shade the bounded feasible convex polygon, and prove optimal Z occurs strictly at a corner point.',
    formulas: [
      'Maximize Z = c₁x + c₂y   subject to:',
      'Constraint 1: x + 2y ≤ C₁   |   Constraint 2: 3x + y ≤ C₂   |   x, y ≥ 0',
      'Fundamental Corner-Point Theorem: Optimal Z lies at a vertex of the bounded convex polygon',
    ],
    explanation:
      'Every linear inequality defines a closed half-plane. Intersecting x ≥ 0, y ≥ 0, x + 2y ≤ C₁, and 3x + y ≤ C₂ carves a bounded convex quadrilateral (bounded above by the two constraint boundary lines). By the Corner-Point Theorem, linear objective contours c₁x + c₂y = Z achieve both global maximum and minimum strictly at vertices of this feasible region.',
    observationGuide: [
      'Raise c₁ relative to c₂ so objective tilt favours higher x: watch optimum jump from the top y-intercept toward the intersection vertex or x-intercept!',
    ],
    instructions: [
      'Adjust Objective Weights c₁, c₂ (Maximize Z = c₁x + c₂y) and Constraint RHS bounds C₁ (x + 2y ≤ C₁) and C₂ (3x + y ≤ C₂).',
      'Inspect shaded Feasible Polygon, corner-point coordinates, and optimal maximum Z*.',
    ],
    modelNotes:
      'Exact vertex enumeration solver for 2-variable first-quadrant bounded linear programs.',
    variables: [
      {id: 'c1', label: 'Objective Weight c₁ (x)', symbol: 'c₁', unit: '', min: 1, max: 12, step: 1, defaultValue: 4, allowNegative: false, allowZero: true},
      {id: 'c2', label: 'Objective Weight c₂ (y)', symbol: 'c₂', unit: '', min: 1, max: 12, step: 1, defaultValue: 3, allowNegative: false, allowZero: true},
      {id: 'rhs1', label: 'Constraint 1 RHS (x+2y≤)', symbol: 'C₁', unit: '', min: 4, max: 16, step: 1, defaultValue: 8, allowNegative: false, allowZero: false},
      {id: 'rhs2', label: 'Constraint 2 RHS (3x+y≤)', symbol: 'C₂', unit: '', min: 4, max: 18, step: 1, defaultValue: 12, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'interior-vertex', label: 'Intersection Optimum (4x+3y)', values: {c1: 4, c2: 3, rhs1: 8, rhs2: 12}},
      {id: 'x-dominant', label: 'x-Axis Corner Optimum (10x+2y)', values: {c1: 10, c2: 2, rhs1: 8, rhs2: 12}},
    ],
    guidedSteps: [
      {
        title: 'Solve NCERT-Style Two-Constraint LPP',
        instruction: 'Use Z = 4x + 3y with x + 2y ≤ 8 and 3x + y ≤ 12.',
        expectedObservation: 'Feasible vertices are (0,0), (4,0), (3.2, 2.4), and (0,4). Z peaks at (3.2, 2.4) giving Z_max = 20.0.',
        presetValues: {c1: 4, c2: 3, rhs1: 8, rhs2: 12},
      },
    ],
    quiz: [
      {
        id: 'math12-q1',
        prompt: 'In Linear Programming, if the feasible region is bounded, where does the objective function Z achieve its maximum or minimum?',
        options: ['Strictly at the centroid', 'Only on axes', 'At one or more corner points (vertices)', 'Outside the feasible region'],
        correctIndex: 2,
        explanation: 'The Fundamental Corner-Point Theorem guarantees bounded linear optima occur at corner vertices (or edges joining two equal optimal corners).',
      },
      {
        id: 'math12-q2',
        prompt: 'All constraints in a standard Linear Programming problem must be:',
        options: ['Quadratic curves', 'Linear equations or inequalities', 'Logarithmic', 'Exponential'],
        correctIndex: 1,
        explanation: 'Linearity in both objective Z and constraints defines LPP.',
      },
      {
        id: 'math12-q3',
        prompt: 'In Maximize Z = 4x + 3y over vertices (0,0), (4,0), (3.2, 2.4), and (0,4), what is Z_max?',
        options: ['12', '16', '20', '24'],
        correctIndex: 2,
        explanation: 'Z(0,0)=0, Z(4,0)=16, Z(0,4)=12, Z(3.2, 2.4)=12.8+7.2=20 (maximum).',
      },
    ],
    relatedIds: ['math-4-determinants', 'math-3-matrices', 'math-8-area-curves'],
    compute: (v) => {
      // Half planes: x >= 0, y >= 0, x + 2y <= rhs1, 3x + y <= rhs2
      const candidates: [number, number][] = [
        [0, 0],
        [Math.min(v.rhs1, v.rhs2 / 3), 0],
        [0, Math.min(v.rhs1 / 2, v.rhs2)],
      ];
      // Intersection of x+2y = rhs1 and 3x+y = rhs2 => 5x = 2*rhs2 - rhs1
      const xInt = (2 * v.rhs2 - v.rhs1) / 5;
      const yInt = (v.rhs1 - xInt) / 2;
      if (xInt >= -1e-6 && yInt >= -1e-6) {
        candidates.push([Math.max(0, xInt), Math.max(0, yInt)]);
      }

      const validCorners = candidates.filter(
        ([x, y]) => x + 2 * y <= v.rhs1 + 1e-6 && 3 * x + y <= v.rhs2 + 1e-6 && x >= -1e-6 && y >= -1e-6,
      );
      let bestCorner: [number, number] = [0, 0];
      let bestZ = -Infinity;
      validCorners.forEach(([x, y]) => {
        const z = v.c1 * x + v.c2 * y;
        if (z > bestZ) {
          bestZ = z;
          bestCorner = [x, y];
        }
      });

      const cornerListStr = validCorners
        .map(([x, y]) => `(${formatNum(x, 1)}, ${formatNum(y, 1)})`)
        .join(', ');

      return {
        metrics: [
          {label: 'Maximum Z*', value: formatNum(bestZ, 2), highlight: true},
          {label: 'Optimal Corner (x*, y*)', value: `(${formatNum(bestCorner[0], 2)}, ${formatNum(bestCorner[1], 2)})`, highlight: true},
          {label: 'Feasible Corners', value: cornerListStr},
          {label: 'Constraint Check', value: 'Bounded Convex Polygon'},
        ],
        liveFormula: `Z_max = ${v.c1}(${formatNum(bestCorner[0], 2)}) + ${v.c2}(${formatNum(bestCorner[1], 2)}) = ${formatNum(bestZ, 2)}`,
        observationSummary: `Evaluating Z = ${v.c1}x + ${v.c2}y across ${validCorners.length} feasible vertices peaks at (${formatNum(bestCorner[0], 2)}, ${formatNum(bestCorner[1], 2)}) giving ${formatNum(bestZ, 2)}.`,
      };
    },
  },

  // Ch 13: Probability
  {
    id: 'math-13-probability',
    slug: 'bayes-theorem-conditional-probability-simulation',
    path: '/mathematics/probability/bayes-theorem-conditional-probability-simulation',
    subjectId: 'maths',
    chapterId: 'math-13',
    chapterNumber: 13,
    chapterTitle: 'Probability',
    title: 'Bayes’ Theorem, Medical Diagnostic Screening & Conditional Tree Lab',
    seoTitle: 'Bayes Theorem & Conditional Probability Simulation | Class 12 Maths — Quadra 12',
    metaDescription:
      'Interactive Class 12 Probability Bayes’ Theorem simulator. Adjust disease/event prior prevalence P(E₁), test sensitivity P(A|E₁), and false-positive rate P(A|E₂) to compute exact posterior probability P(E₁|A) and inspect probability tree.',
    keywords: [
      'Bayes theorem probability tree simulation Class 12',
      'conditional probability false positive posterior calculator',
      'law of total probability independent events interactive lab',
    ],
    engine: 'math-probability',
    objective:
      'Calculate total probability P(A) and update prior belief P(E₁) to posterior P(E₁|A) via Bayes’ Theorem—revealing why false positives dominate when prior prevalence is rare!',
    formulas: [
      'Total Probability: P(A) = P(E₁)P(A|E₁) + P(E₂)P(A|E₂)',
      'Bayes’ Theorem: P(E₁|A) = [P(E₁) · P(A|E₁)] / P(A)',
      'Independent Events Check: P(A ∩ B) = P(A) · P(B)',
    ],
    explanation:
      'Bayes’ theorem reverses conditional probability: knowing how often a test triggers when an event occurs P(A|E₁) and when it does not P(A|E₂), plus base rate P(E₁), lets us find the true probability P(E₁|A) given a positive result. Even a 99% accurate screening test yields many false alarms when the underlying condition is very rare (base-rate effect).',
    observationGuide: [
      'Keep Sensitivity = 98% and False Positive = 2%, then drop Base Rate P(E₁) from 50% down to 1%: watch true posterior P(E₁|+) plummet from 98% down to just ~33%!',
    ],
    instructions: [
      'Set Prior Probability / Prevalence P(E₁) %, True Positive Sensitivity P(A|E₁) %, and False Positive Rate P(A|E₂) %.',
      'Observe the branching Probability Tree and exact Bayes posterior distribution.',
    ],
    modelNotes:
      'Two-hypothesis exhaustive partition (E₁ and E₂ = E₁′) probability tree & exact Bayes identity.',
    variables: [
      {id: 'priorPct', label: 'Base Rate P(E₁)', symbol: 'P(E₁)', unit: '%', min: 0.5, max: 95, step: 0.5, defaultValue: 5, allowNegative: false, allowZero: false},
      {id: 'sensPct', label: 'True Positive P(A|E₁)', symbol: 'Sens', unit: '%', min: 5, max: 100, step: 1, defaultValue: 96, allowNegative: false, allowZero: false},
      {id: 'fpPct', label: 'False Positive P(A|E₂)', symbol: 'FP', unit: '%', min: 0, max: 50, step: 0.5, defaultValue: 4, allowNegative: false, allowZero: true},
    ],
    presets: [
      {id: 'rare-screen', label: 'Rare Event Screening (5% Prior)', values: {priorPct: 5, sensPct: 96, fpPct: 4}},
      {id: 'fair-coin-urn', label: 'Balanced 50/50 Urns', values: {priorPct: 50, sensPct: 75, fpPct: 25}},
    ],
    guidedSteps: [
      {
        title: 'Observe the Base-Rate Paradox',
        instruction: 'Compare Prior P(E₁) = 5% vs 50% with 96% sensitivity and 4% false-positive rate.',
        expectedObservation: 'At 5% prevalence, even with 96% test accuracy, P(E₁|A) is only ~55.8% because 95% healthy cases contribute substantial false positives.',
        presetValues: {priorPct: 5, sensPct: 96, fpPct: 4},
      },
    ],
    quiz: [
      {
        id: 'math13-q1',
        prompt: 'If P(A) = 0.4, P(B) = 0.5, and A, B are independent events, what is P(A ∩ B)?',
        options: ['0.90', '0.20', '0.10', '0.80'],
        correctIndex: 1,
        explanation: 'Independence defines P(A ∩ B) = P(A) · P(B) = 0.4 × 0.5 = 0.20.',
      },
      {
        id: 'math13-q2',
        prompt: 'In Bayes’ theorem P(E₁|A) = [P(E₁)P(A|E₁)] / P(A), the denominator P(A) comes from:',
        options: ['Law of Total Probability across partition {Eᵢ}', 'Standard deviation', 'Binomial mean', 'P(E₁) + P(E₂)'],
        correctIndex: 0,
        explanation: 'The Law of Total Probability sums P(Eᵢ)P(A|Eᵢ) over all mutually exclusive exhaustive hypotheses.',
      },
      {
        id: 'math13-q3',
        prompt: 'Which condition defines conditional probability P(A | B) cleanly (with P(B) > 0)?',
        options: ['P(A ∪ B) / P(B)', 'P(A ∩ B) / P(B)', 'P(A ∩ B) / P(A)', 'P(A) · P(B)'],
        correctIndex: 1,
        explanation: 'Restricting sample space to B yields P(A|B) = P(A ∩ B) / P(B).',
      },
    ],
    relatedIds: ['bio-4-punnett-square', 'math-12-lpp', 'math-1-relations'],
    compute: (v) => {
      const pE1 = v.priorPct / 100;
      const pE2 = 1 - pE1;
      const pAGivenE1 = v.sensPct / 100;
      const pAGivenE2 = v.fpPct / 100;
      const pTotalA = pE1 * pAGivenE1 + pE2 * pAGivenE2;
      const postE1 = pTotalA > 0 ? (pE1 * pAGivenE1) / pTotalA : 0;
      const postE2 = 1 - postE1;

      const chartPoints: {x: number; y: number}[] = [];
      for (let pr = 2; pr <= 90; pr += 4) {
        const pe1 = pr / 100;
        const pa = pe1 * pAGivenE1 + (1 - pe1) * pAGivenE2;
        chartPoints.push({x: pr, y: Number((pa > 0 ? ((pe1 * pAGivenE1) / pa) * 100 : 0).toFixed(1))});
      }

      return {
        metrics: [
          {label: 'Posterior P(E₁ | A)', value: formatNum(postE1 * 100, 2), unit: '%', highlight: true},
          {label: 'False Alarm Share P(E₂ | A)', value: formatNum(postE2 * 100, 2), unit: '%', highlight: true},
          {label: 'Total P(A) Observed', value: formatNum(pTotalA * 100, 2), unit: '%'},
          {label: 'True / False Positives (per 1000)', value: `${formatNum(pE1 * pAGivenE1 * 1000, 1)} / ${formatNum(pE2 * pAGivenE2 * 1000, 1)}`},
        ],
        liveFormula: `P(E₁|A) = (${formatNum(pE1, 3)}·${formatNum(pAGivenE1, 2)}) / ${formatNum(pTotalA, 4)} = ${formatNum(postE1 * 100, 2)}%`,
        observationSummary: `With prior P(E₁)=${v.priorPct}%, observing positive event A boosts probability from ${v.priorPct}% to ${formatNum(postE1 * 100, 1)}%.`,
        chartPoints,
        chartMeta: {xLabel: 'Prior Base Rate P(E₁) (%)', yLabel: 'Posterior P(E₁ | A) (%)'},
      };
    },
  },
];
