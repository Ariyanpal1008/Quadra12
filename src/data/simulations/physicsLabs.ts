import {SimulationSpec, formatNum} from './types';

const K_E = 8.9875517923e9; // N·m²/C²
const EPSILON_0 = 8.8541878128e-12; // F/m
const H_PLANCK_EV_S = 4.135667696e-15; // eV·s
const H_PLANCK_J_S = 6.62607015e-34; // J·s
const C_LIGHT = 2.99792458e8; // m/s
const E_CHARGE = 1.602176634e-19; // C
const M_ELECTRON = 9.1093837015e-31; // kg

export const PHYSICS_SIMULATIONS: SimulationSpec[] = [
  // Ch 1: Electric Charges and Fields
  {
    id: 'phy-1-electric-field',
    slug: 'electric-field-simulation',
    path: '/physics/electric-charges-and-fields/electric-field-simulation',
    subjectId: 'physics',
    chapterId: 'phy-1',
    chapterNumber: 1,
    chapterTitle: 'Electric Charges and Fields',
    title: 'Coulomb Force & Electric Field Superposition Lab',
    seoTitle: 'Physics Electric Field Simulation | Class 12 Coulomb Law Lab — Quadra 12',
    metaDescription:
      'Interactive Class 12 Physics electric field and Coulomb force simulator. Adjust point charges q1, q2, separation r, and test-charge position to compute force, net field vectors, and dipole field lines offline.',
    keywords: [
      'physics electric field simulation',
      'Coulombs law interactive experiment',
      'electric dipole field lines simulator',
      'Class 12 Electric Charges and Fields lab',
    ],
    engine: 'physics-electrostatics',
    objective:
      'Explore inverse-square Coulomb interaction, vector superposition of electric field from two point charges (including opposite-charge electric dipoles), and field strength variation with distance.',
    formulas: [
      'F = k · |q₁ · q₂| / r²   (k = 8.98755 × 10⁹ N·m²/C²)',
      'E = k · q / r²   (N/C)',
      'E_net = E₁ + E₂   (Vector Superposition)',
      'Dipole Moment p = q · (2a)   (C·m)',
    ],
    explanation:
      'Every point charge creates an electric field radiating outward for positive charges and inward for negative charges. According to Coulomb’s law, electrostatic force and field intensity decay rapidly as 1/r². When two charges are present, the resultant electric field at any point is the vector sum of individual fields—forming a classic electric dipole pattern when q₁ and q₂ carry equal magnitude and opposite signs.',
    observationGuide: [
      'Make q₁ positive (+4 µC) and q₂ negative (−4 µC) to observe closed dipole field curves from +q₁ into −q₂.',
      'Double separation distance r from 0.20 m to 0.40 m and confirm Coulomb force drops by a factor of 4 (1/r² scaling).',
      'Set probe position x midway between equal positive charges to see net axial electric field cancel to 0 N/C.',
    ],
    instructions: [
      'Adjust Charge q₁ and Charge q₂ (in µC) using sliders or type exact values directly.',
      'Set separation distance r (in metres; cannot be 0) and inspect Force F in Newtons.',
      'Move probe coordinate x_probe along the axis to measure resultant electric field E_net and potential superposition.',
    ],
    modelNotes:
      'Point-charge approximation in free space (vacuum, εᵣ = 1). Extremely small separations below 0.05 m are clamped to avoid unphysical singularities at point charges.',
    variables: [
      {
        id: 'q1',
        label: 'Charge q₁',
        symbol: 'q₁',
        unit: 'µC',
        min: -10,
        max: 10,
        step: 0.5,
        defaultValue: 4,
        allowNegative: true,
        allowZero: true,
      },
      {
        id: 'q2',
        label: 'Charge q₂',
        symbol: 'q₂',
        unit: 'µC',
        min: -10,
        max: 10,
        step: 0.5,
        defaultValue: -4,
        allowNegative: true,
        allowZero: true,
      },
      {
        id: 'r',
        label: 'Separation Distance',
        symbol: 'r',
        unit: 'm',
        min: 0.05,
        max: 1.0,
        step: 0.01,
        defaultValue: 0.3,
        allowNegative: false,
        allowZero: false,
        zeroErrorText: 'Separation r cannot be 0 m (Coulomb denominator r² = 0).',
      },
      {
        id: 'probeX',
        label: 'Probe Offset from Centre',
        symbol: 'x',
        unit: 'm',
        min: -0.6,
        max: 0.6,
        step: 0.02,
        defaultValue: 0,
        allowNegative: true,
        allowZero: true,
      },
    ],
    presets: [
      {id: 'dipole', label: 'Electric Dipole (+4, −4 µC)', values: {q1: 4, q2: -4, r: 0.3, probeX: 0}},
      {id: 'repel', label: 'Equal Repulsion (+5, +5 µC)', values: {q1: 5, q2: 5, r: 0.3, probeX: 0}},
      {id: 'asymmetric', label: 'Asymmetric (+6, +2 µC)', values: {q1: 6, q2: 2, r: 0.25, probeX: 0.05}},
    ],
    guidedSteps: [
      {
        title: 'Verify Inverse-Square Law',
        instruction: 'Set q₁ = 4 µC, q₂ = 4 µC, and change r from 0.20 m to 0.40 m.',
        expectedObservation: 'Electrostatic force F falls from 3.595 N to 0.899 N (exactly 1/4th).',
        presetValues: {q1: 4, q2: 4, r: 0.2, probeX: 0},
      },
      {
        title: 'Observe Null Point',
        instruction: 'Keep q₁ = +4 µC, q₂ = +4 µC, and set probe offset x = 0 m.',
        expectedObservation: 'Fields E₁ and E₂ are equal and opposite at the midpoint, giving E_net = 0 N/C.',
        presetValues: {q1: 4, q2: 4, r: 0.3, probeX: 0},
      },
    ],
    quiz: [
      {
        id: 'phy1-q1',
        prompt: 'If distance r between two point charges is tripled, the Coulomb force between them becomes:',
        options: ['3 times', '1/3rd', '1/9th', '9 times'],
        correctIndex: 2,
        explanation: 'Coulomb force F ∝ 1/r², so tripling r reduces F by 3² = 9 times.',
      },
      {
        id: 'phy1-q2',
        prompt: 'What is the net electric field exactly midway between two equal positive charges +q separated by distance d?',
        options: ['Zero', '2kq/d²', '8kq/d²', 'kq/d²'],
        correctIndex: 0,
        explanation: 'Individual fields have equal magnitudes kq/(d/2)² pointing in opposite directions, so they cancel to zero.',
      },
      {
        id: 'phy1-q3',
        prompt: 'Two opposite charges of +4 µC and −4 µC separated by 0.2 m form a dipole. What is its dipole moment magnitude?',
        options: ['0.8 × 10⁻⁶ C·m', '1.6 × 10⁻⁶ C·m', '2.0 × 10⁻⁵ C·m', '4.0 × 10⁻⁶ C·m'],
        correctIndex: 0,
        explanation: 'Dipole moment p = q × separation = (4 × 10⁻⁶ C) × 0.2 m = 0.8 × 10⁻⁶ C·m.',
      },
    ],
    relatedIds: ['phy-2-capacitor', 'phy-3-ohms-law', 'phy-4-lorentz-force'],
    compute: (v) => {
      const q1C = v.q1 * 1e-6;
      const q2C = v.q2 * 1e-6;
      const r = Math.max(0.05, v.r);
      const force = (K_E * q1C * q2C) / (r * r); // +ve = repulsive, -ve = attractive
      const absForce = Math.abs(force);

      const x1 = -r / 2;
      const x2 = r / 2;
      const dx1 = v.probeX - x1;
      const dx2 = v.probeX - x2;
      const safeD1 = Math.abs(dx1) < 0.02 ? (dx1 >= 0 ? 0.02 : -0.02) : dx1;
      const safeD2 = Math.abs(dx2) < 0.02 ? (dx2 >= 0 ? 0.02 : -0.02) : dx2;
      const e1 = (K_E * q1C * Math.sign(safeD1)) / (safeD1 * safeD1);
      const e2 = (K_E * q2C * Math.sign(safeD2)) / (safeD2 * safeD2);
      const eNet = e1 + e2;

      const chartPoints: {x: number; y: number}[] = [];
      for (let dist = 0.05; dist <= 1.001; dist += 0.05) {
        chartPoints.push({
          x: Number(dist.toFixed(2)),
          y: Number((Math.abs((K_E * q1C * q2C) / (dist * dist))).toFixed(3)),
        });
      }

      const interactionType =
        q1C === 0 || q2C === 0
          ? 'No mutual force (one charge is 0)'
          : force > 0
            ? 'Repulsive (+)'
            : 'Attractive (−)';

      return {
        metrics: [
          {label: 'Coulomb Force |F|', value: formatNum(absForce, 3), unit: 'N', highlight: true},
          {label: 'Interaction', value: interactionType},
          {label: 'Net Axial Field E(x)', value: formatNum(eNet / 1000, 2), unit: 'kN/C', highlight: true},
          {label: 'Potential Energy U', value: formatNum((K_E * q1C * q2C) / r, 3), unit: 'J'},
        ],
        liveFormula: `|F| = (8.99×10⁹ · |${v.q1}µC · ${v.q2}µC|) / (${r} m)² = ${formatNum(absForce, 3)} N`,
        observationSummary:
          v.q1 === -v.q2 && v.q1 !== 0
            ? `Symmetric electric dipole (p = ${formatNum(Math.abs(q1C) * r, 3)} C·m): field lines start on positive charge and terminate smoothly on negative charge.`
            : `At r = ${r} m, mutual force is ${interactionType.toLowerCase()} with magnitude ${formatNum(absForce, 3)} N.`,
        chartPoints,
        chartMeta: {xLabel: 'Separation r (m)', yLabel: 'Coulomb Force |F| (N)'},
      };
    },
  },

  // Ch 2: Electrostatic Potential and Capacitance
  {
    id: 'phy-2-capacitor',
    slug: 'parallel-plate-capacitor-simulation',
    path: '/physics/electrostatic-potential-and-capacitance/parallel-plate-capacitor-simulation',
    subjectId: 'physics',
    chapterId: 'phy-2',
    chapterNumber: 2,
    chapterTitle: 'Electrostatic Potential and Capacitance',
    title: 'Parallel-Plate Capacitor, Dielectric & Energy Lab',
    seoTitle: 'Parallel Plate Capacitor & Dielectric Simulation | Class 12 Physics — Quadra 12',
    metaDescription:
      'Interactive Class 12 parallel-plate capacitor simulation. Adjust plate area A, separation d, dielectric constant K, and battery voltage V to measure capacitance, charge, electric field, and stored electrostatic energy.',
    keywords: [
      'parallel plate capacitor simulation',
      'dielectric constant capacitance lab',
      'electrostatic potential energy calculator',
    ],
    engine: 'physics-capacitor',
    objective:
      'Examine how geometric dimensions (plate area A and separation d) and dielectric constant K govern capacitance C, uniform internal field E, charge stored Q, and energy density.',
    formulas: [
      'C = K · ε₀ · A / d   (ε₀ = 8.854 × 10⁻¹² F/m)',
      'Q = C · V',
      'E = V / d   (V/m)',
      'U = ½ · C · V²   (Joules)',
    ],
    explanation:
      'A parallel-plate capacitor stores energy in the uniform electric field between two conducting plates. Increasing overlapping plate area A or inserting a dielectric slab of relative permittivity K increases capacitance, whereas increasing separation d reduces capacitance inversely. Polarization inside the dielectric reduces the effective field when isolated or lets the battery pump K times more charge at fixed voltage V.',
    observationGuide: [
      'Insert glass/mica dielectric (K = 4 to 6) while connected to constant V and notice C, Q, and stored energy U rise by factor K.',
      'Halve separation d from 4 mm to 2 mm: Capacitance doubles and electric field E = V/d doubles.',
    ],
    instructions: [
      'Set Plate Area A (cm²), Plate Separation d (mm), Battery Voltage V (V), and Dielectric Constant K.',
      'Enter exact values or slide continuously to inspect real-time pF/nF capacitance, charge, field vectors, and stored energy.',
    ],
    modelNotes:
      'Uniform-field ideal parallel-plate model (neglecting fringing field curvature at plate edges) assuming full dielectric fill between plates.',
    variables: [
      {id: 'areaCm2', label: 'Plate Area', symbol: 'A', unit: 'cm²', min: 10, max: 500, step: 5, defaultValue: 100, allowNegative: false, allowZero: false},
      {id: 'distMm', label: 'Plate Separation', symbol: 'd', unit: 'mm', min: 0.5, max: 20, step: 0.5, defaultValue: 2, allowNegative: false, allowZero: false, zeroErrorText: 'Plate separation d cannot be 0 mm (would short-circuit plates).'},
      {id: 'voltage', label: 'Applied Voltage', symbol: 'V', unit: 'V', min: 0, max: 240, step: 2, defaultValue: 12, allowNegative: false, allowZero: true},
      {
        id: 'dielectricK',
        label: 'Dielectric Constant',
        symbol: 'K',
        unit: '',
        min: 1,
        max: 12,
        step: 0.5,
        defaultValue: 1,
        allowNegative: false,
        allowZero: false,
        discreteOptions: [
          {value: 1, label: 'Air (1)'},
          {value: 2.2, label: 'Paper (2.2)'},
          {value: 4.5, label: 'Glass (4.5)'},
          {value: 6, label: 'Mica (6)'},
        ],
      },
    ],
    presets: [
      {id: 'air', label: 'Air Capacitor (K=1)', values: {areaCm2: 100, distMm: 2, voltage: 12, dielectricK: 1}},
      {id: 'mica', label: 'Mica Dielectric (K=6)', values: {areaCm2: 100, distMm: 2, voltage: 12, dielectricK: 6}},
      {id: 'hv', label: 'High-V Narrow Gap', values: {areaCm2: 250, distMm: 1, voltage: 100, dielectricK: 4.5}},
    ],
    guidedSteps: [
      {
        title: 'Air vs Mica Dielectric',
        instruction: 'Compare K = 1 (Air) and K = 6 (Mica) at A = 100 cm², d = 2 mm, V = 12 V.',
        expectedObservation: 'Capacitance rises from 44.27 pF to 265.6 pF; charge and energy multiply cleanly by 6.',
        presetValues: {areaCm2: 100, distMm: 2, voltage: 12, dielectricK: 6},
      },
    ],
    quiz: [
      {
        id: 'phy2-q1',
        prompt: 'If a dielectric slab of constant K = 5 fills the space between plates connected to a constant-voltage battery, capacitance becomes:',
        options: ['1/5th', 'Unchanged', '5 times', '25 times'],
        correctIndex: 2,
        explanation: 'C = Kε₀A/d, so filling the gap with dielectric K = 5 multiplies capacitance by 5.',
      },
      {
        id: 'phy2-q2',
        prompt: 'A 100 pF capacitor charged to 20 V has plate separation doubled while disconnected. What happens to energy stored?',
        options: ['Halves', 'Doubles', 'Becomes 4 times', 'Unchanged'],
        correctIndex: 1,
        explanation: 'Isolated charge Q stays constant; C halves so U = Q²/(2C) doubles due to mechanical work pulling plates apart.',
      },
      {
        id: 'phy2-q3',
        prompt: 'Equipotential surfaces between two large oppositely charged parallel plates are:',
        options: ['Concentric spheres', 'Parallel planes parallel to plates', 'Parabolic sheets', 'Cylinders'],
        correctIndex: 1,
        explanation: 'Because E is uniform and perpendicular to plates, surfaces perpendicular to E are flat planes parallel to the plates.',
      },
    ],
    relatedIds: ['phy-1-electric-field', 'phy-3-ohms-law', 'phy-7-ac-rlc'],
    compute: (v) => {
      const areaM2 = v.areaCm2 * 1e-4;
      const dM = v.distMm * 1e-3;
      const capF = (v.dielectricK * EPSILON_0 * areaM2) / dM;
      const capPf = capF * 1e12;
      const chargeNc = capF * v.voltage * 1e9;
      const field = v.voltage / dM;
      const energyNj = 0.5 * capF * v.voltage * v.voltage * 1e9;

      const chartPoints: {x: number; y: number}[] = [];
      for (let d = 0.5; d <= 10; d += 0.5) {
        const cPf = ((v.dielectricK * EPSILON_0 * areaM2) / (d * 1e-3)) * 1e12;
        chartPoints.push({x: d, y: Number(cPf.toFixed(2))});
      }

      return {
        metrics: [
          {label: 'Capacitance C', value: formatNum(capPf, 2), unit: 'pF', highlight: true},
          {label: 'Stored Charge Q', value: formatNum(chargeNc, 3), unit: 'nC', highlight: true},
          {label: 'Electric Field E', value: formatNum(field, 1), unit: 'V/m'},
          {label: 'Stored Energy U', value: formatNum(energyNj, 2), unit: 'nJ'},
        ],
        liveFormula: `C = ${v.dielectricK} · ε₀ · (${v.areaCm2}×10⁻⁴) / (${v.distMm}×10⁻³) = ${formatNum(capPf, 2)} pF`,
        observationSummary: `With K = ${v.dielectricK} and gap ${v.distMm} mm at ${v.voltage} V, uniform field inside dielectric is ${formatNum(field, 0)} V/m storing ${formatNum(energyNj, 2)} nJ.`,
        chartPoints,
        chartMeta: {xLabel: 'Plate Separation d (mm)', yLabel: 'Capacitance C (pF)'},
      };
    },
  },

  // Ch 3: Current Electricity (EXACT URL from prompt!)
  {
    id: 'phy-3-ohms-law',
    slug: 'ohms-law-simulation',
    path: '/physics/current-electricity/ohms-law-simulation',
    subjectId: 'physics',
    chapterId: 'phy-3',
    chapterNumber: 3,
    chapterTitle: 'Current Electricity',
    title: 'Ohm’s Law, Series–Parallel Circuit & Power Lab',
    seoTitle: 'Ohm’s Law & Circuit Simulation | Class 12 Current Electricity Lab — Quadra 12',
    metaDescription:
      'Interactive Class 12 Ohm’s law and series-parallel DC circuit experiment. Enter exact battery voltage V, resistors R₁ and R₂, toggle series vs parallel or switch state, and observe ammeter current, voltmeter drop, and V–I graph live.',
    keywords: [
      'Ohms law interactive experiment',
      'Class 12 current electricity simulation',
      'series parallel circuit simulator online',
    ],
    engine: 'physics-circuit',
    objective:
      'Measure DC circuit current, equivalent resistance, terminal potential drops, and Joule heating across single, series, and parallel resistor networks.',
    formulas: [
      'V = I · R_eq   (Ohm’s Law)',
      'Series: R_eq = R₁ + R₂   |   Parallel: 1/R_eq = 1/R₁ + 1/R₂',
      'Power P = V · I = I² · R_eq   (Watts)',
    ],
    explanation:
      'In an ohmic conductor at constant temperature, current I is strictly proportional to potential difference V across its ends (I = V/R). Connecting a second resistor in series increases total opposition (R_eq = R₁ + R₂) and divides voltage, whereas connecting it in parallel creates an extra current path, lowering R_eq below either individual resistor.',
    observationGuide: [
      'Enter Voltage = 12 V and R₁ = 4 Ω (Single / R₂ disconnected mode or identical parallel branch) to confirm I = 3 A directly on the ammeter.',
      'Switch between Series and Parallel at V = 12 V, R₁ = 4 Ω, R₂ = 4 Ω: R_eq shifts from 8 Ω (1.5 A) to 2 Ω (6 A).',
    ],
    instructions: [
      'Select Circuit Mode: Single Resistor (R₁ only), Series (R₁ + R₂), or Parallel (R₁ ∥ R₂), and toggle the circuit Switch ON/OFF.',
      'Adjust Battery Voltage V (V) and Resistors R₁, R₂ (Ω) using sliders or type exact numbers.',
    ],
    modelNotes:
      'Ohmic DC steady-state model assuming ideal zero-internal-resistance battery, ideal ammeter, and negligible connecting-wire resistance.',
    variables: [
      {id: 'voltage', label: 'Battery Voltage', symbol: 'V', unit: 'V', min: 0, max: 60, step: 0.5, defaultValue: 12, allowNegative: false, allowZero: true},
      {id: 'r1', label: 'Resistor R₁', symbol: 'R₁', unit: 'Ω', min: 0.5, max: 100, step: 0.5, defaultValue: 4, allowNegative: false, allowZero: false, zeroErrorText: 'Resistance R₁ cannot be 0 Ω (would cause short-circuit infinite current I = V/0).'},
      {id: 'r2', label: 'Resistor R₂', symbol: 'R₂', unit: 'Ω', min: 0.5, max: 100, step: 0.5, defaultValue: 4, allowNegative: false, allowZero: false, zeroErrorText: 'Resistance R₂ cannot be 0 Ω.'},
      {
        id: 'mode',
        label: 'Topology (0=Single, 1=Series, 2=Parallel)',
        symbol: 'Mode',
        unit: '',
        min: 0,
        max: 2,
        step: 1,
        defaultValue: 0,
        discreteOptions: [
          {value: 0, label: 'Single R₁'},
          {value: 1, label: 'Series R₁+R₂'},
          {value: 2, label: 'Parallel R₁∥R₂'},
        ],
      },
      {
        id: 'switchOn',
        label: 'Circuit Switch (1=Closed, 0=Open)',
        symbol: 'S',
        unit: '',
        min: 0,
        max: 1,
        step: 1,
        defaultValue: 1,
        discreteOptions: [
          {value: 1, label: 'Switch CLOSED'},
          {value: 0, label: 'Switch OPEN'},
        ],
      },
    ],
    presets: [
      {id: 'ohm-12-4', label: 'Classic 12V / 4Ω (= 3A)', values: {voltage: 12, r1: 4, r2: 4, mode: 0, switchOn: 1}},
      {id: 'series', label: 'Series Divider (12V, 4Ω+8Ω)', values: {voltage: 12, r1: 4, r2: 8, mode: 1, switchOn: 1}},
      {id: 'parallel', label: 'Parallel Branches (12V, 4Ω∥4Ω)', values: {voltage: 12, r1: 4, r2: 4, mode: 2, switchOn: 1}},
    ],
    guidedSteps: [
      {
        title: 'Direct Ohm’s Law Verification',
        instruction: 'Select Single R₁ mode, switch CLOSED, V = 12 V, and type R₁ = 4 Ω.',
        expectedObservation: 'Ammeter reads I = 12 / 4 = 3 A and power dissipated is 36 W.',
        presetValues: {voltage: 12, r1: 4, r2: 4, mode: 0, switchOn: 1},
      },
      {
        title: 'Series vs Parallel Check',
        instruction: 'Keep R₁ = 4 Ω and R₂ = 4 Ω at 12 V and switch from Series to Parallel.',
        expectedObservation: 'Equivalent resistance drops from 8 Ω to 2 Ω, quadrupling total current from 1.5 A to 6 A.',
        presetValues: {voltage: 12, r1: 4, r2: 4, mode: 2, switchOn: 1},
      },
    ],
    quiz: [
      {
        id: 'phy3-q1',
        prompt: 'With V = 12 V across an ohmic resistor R = 4 Ω, what is the current I?',
        options: ['48 A', '3 A', '0.33 A', '8 A'],
        correctIndex: 1,
        explanation: 'By Ohm’s law I = V/R = 12 / 4 = 3 A.',
      },
      {
        id: 'phy3-q2',
        prompt: 'Two 6 Ω resistors connected in parallel yield an equivalent resistance of:',
        options: ['12 Ω', '6 Ω', '3 Ω', '1.5 Ω'],
        correctIndex: 2,
        explanation: '1/R_eq = 1/6 + 1/6 = 2/6, so R_eq = 3 Ω.',
      },
      {
        id: 'phy3-q3',
        prompt: 'Which physical quantity remains identical across all resistors connected in series?',
        options: ['Potential difference', 'Electric current', 'Power dissipated', 'Resistance'],
        correctIndex: 1,
        explanation: 'In a single unbranched series loop, charge conservation ensures the same current I flows through every element.',
      },
    ],
    relatedIds: ['phy-2-capacitor', 'phy-4-lorentz-force', 'phy-7-ac-rlc'],
    compute: (v) => {
      const modeInt = Math.round(v.mode);
      const isClosed = Math.round(v.switchOn) === 1;
      const rEq =
        modeInt === 1
          ? v.r1 + v.r2
          : modeInt === 2
            ? (v.r1 * v.r2) / (v.r1 + v.r2)
            : v.r1;

      const current = isClosed ? v.voltage / rEq : 0;
      const v1 = isClosed
        ? modeInt === 1
          ? current * v.r1
          : v.voltage
        : 0;
      const v2 = isClosed
        ? modeInt === 1
          ? current * v.r2
          : modeInt === 2
            ? v.voltage
            : 0
        : 0;
      const power = isClosed ? v.voltage * current : 0;

      const chartPoints: {x: number; y: number}[] = [];
      for (let volt = 0; volt <= 60; volt += 5) {
        chartPoints.push({x: volt, y: Number((isClosed ? volt / rEq : 0).toFixed(3))});
      }

      const modeLabel = modeInt === 1 ? 'Series' : modeInt === 2 ? 'Parallel' : 'Single R₁';
      return {
        metrics: [
          {label: 'Current I (Ammeter)', value: formatNum(current, 3), unit: 'A', highlight: true},
          {label: 'Equivalent R_eq', value: formatNum(rEq, 3), unit: 'Ω', highlight: true},
          {label: 'Power Dissipated', value: formatNum(power, 2), unit: 'W'},
          {label: 'V₁ / V₂ Drops', value: `${formatNum(v1, 2)}V / ${formatNum(v2, 2)}V`},
        ],
        liveFormula: isClosed
          ? `I = V / R_eq = ${v.voltage} / ${formatNum(rEq, 3)} = ${formatNum(current, 3)} A (${modeLabel})`
          : `Switch OPEN → Circuit broken → I = 0 A`,
        observationSummary: isClosed
          ? `Closed ${modeLabel} circuit at ${v.voltage} V drives ${formatNum(current, 3)} A through R_eq = ${formatNum(rEq, 2)} Ω (${formatNum(power, 1)} W heat).`
          : 'Switch is open: potential difference remains across the source, zero current flows, and indicator lamp is OFF.',
        chartPoints,
        chartMeta: {xLabel: 'Applied Voltage V (V)', yLabel: 'Circuit Current I (A)'},
      };
    },
  },

  // Ch 4: Moving Charges and Magnetism
  {
    id: 'phy-4-lorentz-force',
    slug: 'cyclotron-lorentz-force-simulation',
    path: '/physics/moving-charges-and-magnetism/cyclotron-lorentz-force-simulation',
    subjectId: 'physics',
    chapterId: 'phy-4',
    chapterNumber: 4,
    chapterTitle: 'Moving Charges and Magnetism',
    title: 'Lorentz Magnetic Force & Cyclotron Motion Lab',
    seoTitle: 'Moving Charges & Cyclotron Magnetic Force Simulation | Class 12 — Quadra 12',
    metaDescription:
      'Interactive Class 12 Moving Charges & Magnetism simulator. Adjust charge velocity v, magnetic field B, pitch angle θ, and mass-to-charge ratio to inspect Lorentz force, cyclotron radius R, and frequency.',
    keywords: [
      'moving charges and magnetism simulation',
      'Lorentz force cyclotron radius calculator',
      'charged particle in magnetic field simulator',
    ],
    engine: 'physics-lorentz',
    objective:
      'Investigate circular/helical trajectories of charged particles under perpendicular magnetic fields and wire magnetic fields B = μ₀I/(2πr).',
    formulas: [
      'F_B = |q| · v · B · sin(θ)',
      'Cyclotron Radius R = (m · v⊥) / (|q| · B)',
      'Cyclotron Frequency f = (|q| · B) / (2π · m)',
    ],
    explanation:
      'A magnetic field exerts a Lorentz force perpendicular to both velocity v and field B. Because magnetic force does zero work, particle speed remains constant while the perpendicular component v⊥ executes uniform circular motion of radius R = mv⊥/(qB). Notice frequency f depends on B and q/m—not on particle speed.',
    observationGuide: [
      'Double B while holding velocity constant: cyclotron radius R shrinks to half as the particle curves tighter.',
      'Set θ = 0° or 180° (parallel to B): magnetic force vanishes (F_B = 0) and particle travels straight.',
    ],
    instructions: [
      'Adjust particle Speed v (×10⁵ m/s), Magnetic Flux Density B (Tesla), and Entry Angle θ (degrees).',
      'Inspect live circular orbit, Lorentz vector F_B, radius R, and cyclotron frequency.',
    ],
    modelNotes:
      'Non-relativistic Lorentz trajectory for an α-like test ion (q = +e, m ≈ 1.67×10⁻²⁷ kg proton mass by default) in uniform B pointing into the screen.',
    variables: [
      {id: 'velocity', label: 'Speed (×10⁵ m/s)', symbol: 'v', unit: '×10⁵ m/s', min: 0.5, max: 20, step: 0.5, defaultValue: 4, allowNegative: false, allowZero: true},
      {id: 'bField', label: 'Magnetic Field B', symbol: 'B', unit: 'T', min: 0.05, max: 5, step: 0.05, defaultValue: 0.5, allowNegative: false, allowZero: false, zeroErrorText: 'Magnetic field B cannot be 0 T for cyclotron radius R = mv/(qB).'},
      {id: 'angleDeg', label: 'Angle θ with B', symbol: 'θ', unit: '°', min: 0, max: 180, step: 5, defaultValue: 90, allowNegative: false, allowZero: true},
      {
        id: 'massProton',
        label: 'Particle Mass (proton units)',
        symbol: 'm/mₚ',
        unit: 'mₚ',
        min: 1,
        max: 4,
        step: 1,
        defaultValue: 1,
        allowNegative: false,
        allowZero: false,
        discreteOptions: [
          {value: 1, label: 'Proton (1 mₚ)'},
          {value: 2, label: 'Deuteron (2 mₚ)'},
          {value: 4, label: 'Alpha (4 mₚ, q=+e eff)'},
        ],
      },
    ],
    presets: [
      {id: 'proton-perp', label: 'Perpendicular Proton (90°)', values: {velocity: 4, bField: 0.5, angleDeg: 90, massProton: 1}},
      {id: 'helix', label: 'Helical Entry (45°)', values: {velocity: 6, bField: 0.8, angleDeg: 45, massProton: 1}},
      {id: 'parallel', label: 'Parallel Zero-Force (0°)', values: {velocity: 5, bField: 1.0, angleDeg: 0, massProton: 1}},
    ],
    guidedSteps: [
      {
        title: 'Observe Tighter Bending',
        instruction: 'Keep θ = 90°, v = 4×10⁵ m/s, and raise B from 0.5 T to 1.0 T.',
        expectedObservation: 'Radius R halves (~8.35 mm → ~4.18 mm) and cyclotron frequency doubles.',
        presetValues: {velocity: 4, bField: 1.0, angleDeg: 90, massProton: 1},
      },
    ],
    quiz: [
      {
        id: 'phy4-q1',
        prompt: 'What is the work done by a uniform magnetic force on a freely moving charge?',
        options: ['q v B', 'Zero', '½ m v²', 'q B² / m'],
        correctIndex: 1,
        explanation: 'Magnetic force F = q(v × B) is always perpendicular to velocity v, so instantaneous power F·v = 0.',
      },
      {
        id: 'phy4-q2',
        prompt: 'In a cyclotron, the frequency of revolution is independent of:',
        options: ['Charge q', 'Magnetic field B', 'Particle mass m', 'Particle speed v'],
        correctIndex: 3,
        explanation: 'Non-relativistic cyclotron frequency f = qB/(2πm) has no speed or radius term.',
      },
      {
        id: 'phy4-q3',
        prompt: 'When θ = 45° between v and uniform B, the trajectory is a:',
        options: ['Parabola', 'Helix', 'Straight line', 'Hyperbola'],
        correctIndex: 1,
        explanation: 'v∥ moves steadily along B while v⊥ drives circular motion, combining into a helix.',
      },
    ],
    relatedIds: ['phy-3-ohms-law', 'phy-5-magnetism', 'phy-6-faraday'],
    compute: (v) => {
      const m = v.massProton * 1.67262192e-27;
      const vMs = v.velocity * 1e5;
      const rad = (v.angleDeg * Math.PI) / 180;
      const vPerp = vMs * Math.sin(rad);
      const force = E_CHARGE * vMs * v.bField * Math.sin(rad);
      const radiusMm = ((m * vPerp) / (E_CHARGE * v.bField)) * 1000;
      const freqMHz = ((E_CHARGE * v.bField) / (2 * Math.PI * m)) / 1e6;

      const chartPoints: {x: number; y: number}[] = [];
      for (let b = 0.2; b <= 3.01; b += 0.2) {
        const rMm = ((m * vPerp) / (E_CHARGE * b)) * 1000;
        chartPoints.push({x: Number(b.toFixed(1)), y: Number(rMm.toFixed(2))});
      }

      return {
        metrics: [
          {label: 'Orbit Radius R', value: formatNum(radiusMm, 2), unit: 'mm', highlight: true},
          {label: 'Lorentz Force F_B', value: formatNum(force * 1e14, 3), unit: '×10⁻¹⁴ N', highlight: true},
          {label: 'Cyclotron Freq f', value: formatNum(freqMHz, 2), unit: 'MHz'},
          {label: 'Perpendicular Speed', value: formatNum(vPerp / 1e5, 2), unit: '×10⁵ m/s'},
        ],
        liveFormula: `R = (m · v·sin${v.angleDeg}°) / (q · B) = ${formatNum(radiusMm, 2)} mm`,
        observationSummary:
          Math.sin(rad) < 1e-4
            ? 'Particle moves parallel/antiparallel to B (sin θ = 0): zero magnetic deflection, straight path.'
            : `Lorentz centripetal force bends particle into radius ${formatNum(radiusMm, 2)} mm orbiting at ${formatNum(freqMHz, 2)} MHz.`,
        chartPoints,
        chartMeta: {xLabel: 'Magnetic Field B (T)', yLabel: 'Cyclotron Radius R (mm)'},
      };
    },
  },

  // Ch 5: Magnetism and Matter
  {
    id: 'phy-5-magnetism',
    slug: 'magnetic-dipole-field-simulation',
    path: '/physics/magnetism-and-matter/magnetic-dipole-field-simulation',
    subjectId: 'physics',
    chapterId: 'phy-5',
    chapterNumber: 5,
    chapterTitle: 'Magnetism and Matter',
    title: 'Bar Magnet Dipole Field, Torque & Susceptibility Lab',
    seoTitle: 'Bar Magnet Field & Magnetic Materials Simulation | Class 12 Physics — Quadra 12',
    metaDescription:
      'Interactive Class 12 Magnetism & Matter experiment. Inspect bar magnet closed N–S dipole loops, axial vs equatorial B-field, dipole torque τ = mB sinθ, and diamagnetic/paramagnetic/ferromagnetic susceptibility.',
    keywords: [
      'bar magnet magnetic field simulation',
      'magnetism and matter interactive lab',
      'magnetic susceptibility diamagnetic paramagnetic ferromagnetic',
    ],
    engine: 'physics-magnetism',
    objective:
      'Visualize closed magnetic field loops, compare axial vs equatorial dipole field strength (2:1 ratio), and examine material magnetization response M = χH.',
    formulas: [
      'B_axial = (μ₀ / 4π) · (2m / r³)   (for r ≫ l)',
      'B_equatorial = (μ₀ / 4π) · (m / r³)',
      'Torque τ = m · B_ext · sin(θ)',
    ],
    explanation:
      'Magnetic poles always exist in North–South pairs (no magnetic monopoles), so field lines form continuous closed loops from N to S externally and S to N internally. Far from a bar magnet, the axial field is double the equatorial field at identical distance. Placing a sample in magnetizing field H produces magnetization M = χH—negative for diamagnets, small positive for paramagnets, and large positive for ferromagnets.',
    observationGuide: [
      'Check B_axial vs B_equatorial at any dipole moment m and distance r: B_axial is consistently 2.00 × B_equatorial.',
      'Rotate dipole angle θ to 90° in external field B_ext to achieve maximum restoring torque.',
    ],
    instructions: [
      'Adjust Magnetic Dipole Moment m (A·m²), Observation Distance r (m), Tilt Angle θ (°), and Material Class.',
      'Inspect live closed dipole loops, field arrows, and susceptibility χ readout.',
    ],
    modelNotes:
      'Far-field magnetic dipole model valid when observation distance r is much greater than magnet half-length.',
    variables: [
      {id: 'moment', label: 'Dipole Moment m', symbol: 'm', unit: 'A·m²', min: 0.5, max: 20, step: 0.5, defaultValue: 4, allowNegative: false, allowZero: true},
      {id: 'dist', label: 'Distance r', symbol: 'r', unit: 'm', min: 0.1, max: 1.0, step: 0.05, defaultValue: 0.25, allowNegative: false, allowZero: false, zeroErrorText: 'Distance r cannot be 0 m (dipole 1/r³ singularity).'},
      {id: 'angleDeg', label: 'Orientation Angle θ', symbol: 'θ', unit: '°', min: 0, max: 180, step: 5, defaultValue: 30, allowNegative: false, allowZero: true},
      {
        id: 'materialType',
        label: 'Material (0=Dia, 1=Para, 2=Ferro)',
        symbol: 'Mat',
        unit: '',
        min: 0,
        max: 2,
        step: 1,
        defaultValue: 1,
        discreteOptions: [
          {value: 0, label: 'Diamagnetic (χ < 0)'},
          {value: 1, label: 'Paramagnetic (χ > 0)'},
          {value: 2, label: 'Ferromagnetic (χ ≫ 1)'},
        ],
      },
    ],
    presets: [
      {id: 'para', label: 'Paramagnetic Alignment', values: {moment: 4, dist: 0.25, angleDeg: 30, materialType: 1}},
      {id: 'max-torque', label: 'Max Torque (90°)', values: {moment: 8, dist: 0.25, angleDeg: 90, materialType: 2}},
    ],
    guidedSteps: [
      {
        title: 'Verify 2:1 Axial-Equatorial Ratio',
        instruction: 'Set m = 4 A·m² and r = 0.25 m.',
        expectedObservation: 'B_axial = 51.2 µT while B_equatorial = 25.6 µT (exact 2:1 ratio).',
        presetValues: {moment: 4, dist: 0.25, angleDeg: 30, materialType: 1},
      },
    ],
    quiz: [
      {
        id: 'phy5-q1',
        prompt: 'At the same large distance r from a short bar magnet, B_axial / B_equatorial equals:',
        options: ['1 : 2', '2 : 1', '1 : 1', '4 : 1'],
        correctIndex: 1,
        explanation: 'B_axial = (μ₀/4π)(2m/r³) and B_eq = (μ₀/4π)(m/r³), so the ratio is 2 : 1.',
      },
      {
        id: 'phy5-q2',
        prompt: 'Which class of material has small negative magnetic susceptibility (χ < 0)?',
        options: ['Ferromagnetic', 'Paramagnetic', 'Diamagnetic', 'Superconductor only'],
        correctIndex: 2,
        explanation: 'Diamagnetic materials weakly oppose applied magnetic fields and show small negative χ.',
      },
      {
        id: 'phy5-q3',
        prompt: 'Magnetic field lines due to a bar magnet:',
        options: ['Start on N and terminate on S without closing', 'Form continuous closed loops', 'Are always straight radial rays', 'Cross each other at poles'],
        correctIndex: 1,
        explanation: 'Gauss’s law for magnetism (∮ B·dA = 0) guarantees magnetic field lines always form continuous closed loops.',
      },
    ],
    relatedIds: ['phy-4-lorentz-force', 'phy-6-faraday', 'phy-8-em-waves'],
    compute: (v) => {
      const kMag = 1e-7; // μ0 / 4π
      const r3 = Math.pow(Math.max(0.1, v.dist), 3);
      const bAxialUt = ((kMag * 2 * v.moment) / r3) * 1e6;
      const bEqUt = ((kMag * v.moment) / r3) * 1e6;
      const bExt = 0.25; // T
      const torque = v.moment * bExt * Math.sin((v.angleDeg * Math.PI) / 180);
      const matInt = Math.round(v.materialType);
      const chiText = matInt === 0 ? '−1.6 × 10⁻⁵ (expels flux weakly)' : matInt === 1 ? '+2.3 × 10⁻⁵ (weakly attracted)' : '+5000 (strong domain alignment)';

      const chartPoints: {x: number; y: number; y2: number}[] = [];
      for (let d = 0.1; d <= 0.8; d += 0.05) {
        const d3 = d * d * d;
        chartPoints.push({
          x: Number(d.toFixed(2)),
          y: Number((((kMag * 2 * v.moment) / d3) * 1e6).toFixed(2)),
          y2: Number((((kMag * v.moment) / d3) * 1e6).toFixed(2)),
        });
      }

      return {
        metrics: [
          {label: 'B_axial', value: formatNum(bAxialUt, 2), unit: 'µT', highlight: true},
          {label: 'B_equatorial', value: formatNum(bEqUt, 2), unit: 'µT', highlight: true},
          {label: 'Torque τ (B=0.25 T)', value: formatNum(torque, 3), unit: 'N·m'},
          {label: 'Typical χ', value: chiText},
        ],
        liveFormula: `B_axial = (10⁻⁷ · 2 · ${v.moment}) / (${v.dist})³ = ${formatNum(bAxialUt, 2)} µT`,
        observationSummary: `Dipole field decays as 1/r³. At r = ${v.dist} m, axial field (${formatNum(bAxialUt, 1)} µT) is exactly double the equatorial field (${formatNum(bEqUt, 1)} µT).`,
        chartPoints,
        chartMeta: {xLabel: 'Distance r (m)', yLabel: 'B_axial (µT)', y2Label: 'B_equatorial (µT)'},
      };
    },
  },

  // Ch 6: Electromagnetic Induction
  {
    id: 'phy-6-faraday',
    slug: 'faraday-lenz-induction-simulation',
    path: '/physics/electromagnetic-induction/faraday-lenz-induction-simulation',
    subjectId: 'physics',
    chapterId: 'phy-6',
    chapterNumber: 6,
    chapterTitle: 'Electromagnetic Induction',
    title: 'Faraday’s Law, Moving Magnet & Lenz’s Law Coil Lab',
    seoTitle: 'Faraday Law & Electromagnetic Induction Simulation | Class 12 — Quadra 12',
    metaDescription:
      'Interactive Class 12 Electromagnetic Induction experiment. Move a bar magnet through a solenoid coil, change turns N, magnet speed, and coil area to measure magnetic flux ΦB, induced EMF, and Lenz polarity.',
    keywords: [
      'Faraday law moving magnet simulation',
      'electromagnetic induction virtual lab',
      'Lenz law induced EMF experiment',
    ],
    engine: 'physics-faraday',
    objective:
      'Discover how changing magnetic flux induces electromotive force proportional to N·|dΦ_B/dt|, and verify why Lenz’s law opposes the motion causing the flux change.',
    formulas: [
      'Φ_B = B · A · cos(θ)   (Webers)',
      'ε = −N · (dΦ_B / dt)   (Faraday–Lenz Law)',
      'I_induced = ε / R_coil',
    ],
    explanation:
      'A stationary magnet beside a closed coil produces constant flux and zero induced EMF. Only when the magnet moves relative to the coil (or flux varies in time) does the rate of flux change dΦ_B/dt generate an induced EMF and galvanometer deflection. Doubling coil turns N or speed doubles peak induced EMF, while reversing direction flips galvanometer polarity per Lenz’s law.',
    observationGuide: [
      'Drag the Magnet Position slider rapidly across x = 0 (coil centre) and watch induced EMF & galvanometer needle kick.',
      'Hold speed at 0 or pause motion: flux may be maximum inside the coil, yet induced EMF drops immediately to 0 V!',
    ],
    instructions: [
      'Drag Magnet Position along the axis OR press Play/Pause to oscillate the magnet through the coil continuously.',
      'Adjust Coil Turns N, Oscillation Frequency / Speed, Magnetic Strength B, and Coil Radius.',
    ],
    modelNotes:
      'Idealized dipole-through-circular-loop flux linkage Φ(x) modeled smoothly across coil plane x = 0.',
    variables: [
      {id: 'turns', label: 'Coil Turns', symbol: 'N', unit: 'turns', min: 10, max: 300, step: 10, defaultValue: 100, allowNegative: false, allowZero: false},
      {id: 'bPeak', label: 'Magnet Strength', symbol: 'B₀', unit: 'mT', min: 20, max: 500, step: 10, defaultValue: 150, allowNegative: false, allowZero: true},
      {id: 'speed', label: 'Magnet Speed / Freq', symbol: 'v', unit: 'm/s', min: 0, max: 3.0, step: 0.1, defaultValue: 1.2, allowNegative: false, allowZero: true},
      {id: 'coilRadiusCm', label: 'Coil Radius', symbol: 'r', unit: 'cm', min: 2, max: 12, step: 0.5, defaultValue: 5, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'standard', label: '100 Turns @ 1.2 m/s', values: {turns: 100, bPeak: 150, speed: 1.2, coilRadiusCm: 5}},
      {id: 'fast', label: 'High-Speed Plunge', values: {turns: 250, bPeak: 350, speed: 2.5, coilRadiusCm: 6}},
      {id: 'static', label: 'Stationary Magnet (v=0)', values: {turns: 100, bPeak: 250, speed: 0, coilRadiusCm: 5}},
    ],
    guidedSteps: [
      {
        title: 'Test Stationary Flux vs Moving Flux',
        instruction: 'Set speed v = 0 m/s with strong magnet B₀ = 250 mT.',
        expectedObservation: 'Magnetic flux linkage is non-zero, but rate of change dΦ/dt = 0 so induced EMF is 0 V.',
        presetValues: {turns: 100, bPeak: 250, speed: 0, coilRadiusCm: 5},
      },
    ],
    quiz: [
      {
        id: 'phy6-q1',
        prompt: 'What happens to induced EMF in a closed coil if magnetic flux is constant and very large?',
        options: ['EMF is very large', 'EMF equals zero', 'EMF increases with time', 'Resistance drops to zero'],
        correctIndex: 1,
        explanation: 'Faraday’s law states ε = −N(dΦ_B/dt); if flux is constant, dΦ_B/dt = 0 and EMF is zero.',
      },
      {
        id: 'phy6-q2',
        prompt: 'Lenz’s law is a direct consequence of conservation of:',
        options: ['Electric charge', 'Linear momentum', 'Energy', 'Angular momentum'],
        correctIndex: 2,
        explanation: 'Induced current opposes the magnet’s motion so mechanical work must be expended to produce electrical energy.',
      },
      {
        id: 'phy6-q3',
        prompt: 'Doubling both coil turns N and relative magnet speed doubles-times-doubles peak EMF by:',
        options: ['2 times', '3 times', '4 times', 'No change'],
        correctIndex: 2,
        explanation: 'Peak ε ∝ N · v, so 2 × 2 = 4 times.',
      },
    ],
    relatedIds: ['phy-4-lorentz-force', 'phy-5-magnetism', 'phy-7-ac-rlc'],
    compute: (v) => {
      const area = Math.PI * Math.pow(v.coilRadiusCm / 100, 2);
      const peakFluxMwb = (v.bPeak * 1e-3) * area * 1e3; // mWb
      // characteristic transition length L ≈ coilRadius + 0.04m
      const charLen = v.coilRadiusCm / 100 + 0.04;
      const peakEmf = v.turns * ((v.bPeak * 1e-3 * area * v.speed) / charLen);

      const chartPoints: {x: number; y: number; y2: number}[] = [];
      for (let x = -0.25; x <= 0.251; x += 0.025) {
        const u = x / charLen;
        const fluxProfile = peakFluxMwb / Math.pow(1 + u * u, 1.5);
        // dPhi/dx = peak * (-3 u) / (charLen * (1+u^2)^2.5)
        const emfAtX = -v.turns * (fluxProfile * 1e-3) * (-3 * u) / (charLen * (1 + u * u)) * v.speed;
        chartPoints.push({
          x: Number(x.toFixed(3)),
          y: Number(emfAtX.toFixed(3)),
          y2: Number(fluxProfile.toFixed(3)),
        });
      }

      return {
        metrics: [
          {label: 'Peak Flux Φ_max', value: formatNum(peakFluxMwb, 3), unit: 'mWb', highlight: true},
          {label: 'Peak Induced EMF', value: formatNum(peakEmf, 3), unit: 'V', highlight: true},
          {label: 'Total Linkage NΦ', value: formatNum(v.turns * peakFluxMwb, 1), unit: 'mWb·turns'},
          {label: 'Coil Area A', value: formatNum(area * 1e4, 1), unit: 'cm²'},
        ],
        liveFormula: `|ε_peak| ≈ N · (ΔΦ_B / Δt) = ${formatNum(peakEmf, 3)} V`,
        observationSummary:
          v.speed === 0
            ? 'Magnet stationary (v = 0): zero dΦ/dt produces zero induced EMF despite magnetic flux inside the loop.'
            : `Moving magnet at ${v.speed} m/s through ${v.turns} turns generates peak opposing EMF ±${formatNum(peakEmf, 3)} V.`,
        chartPoints,
        chartMeta: {xLabel: 'Magnet Offset x (m)', yLabel: 'Induced EMF (V)', y2Label: 'Flux Φ (mWb)'},
      };
    },
  },

  // Ch 7: Alternating Current
  {
    id: 'phy-7-ac-rlc',
    slug: 'ac-rlc-resonance-simulation',
    path: '/physics/alternating-current/ac-rlc-resonance-simulation',
    subjectId: 'physics',
    chapterId: 'phy-7',
    chapterNumber: 7,
    chapterTitle: 'Alternating Current',
    title: 'Series LCR AC Circuit, Phasor & Resonance Lab',
    seoTitle: 'AC LCR Series Circuit & Resonance Simulation | Class 12 Physics — Quadra 12',
    metaDescription:
      'Interactive Class 12 Alternating Current series LCR simulator. Tune frequency f, resistance R, inductance L, and capacitance C to inspect XL, XC, impedance Z, phase angle φ, power factor, and resonance curve.',
    keywords: [
      'AC LCR resonance simulation',
      'alternating current impedance phasor lab',
      'Class 12 physics resonance curve calculator',
    ],
    engine: 'physics-ac-rlc',
    objective:
      'Analyze frequency-dependent inductive reactance XL and capacitive reactance XC, phase lead/lag in an LCR phasor diagram, and sharpness of series resonance.',
    formulas: [
      'X_L = 2πfL   |   X_C = 1 / (2πfC)',
      'Z = √(R² + (X_L − X_C)²)',
      'f₀ = 1 / (2π√(LC))   (Resonance Frequency)',
      'I_rms = V_rms / Z   |   cos φ = R / Z',
    ],
    explanation:
      'In a series LCR circuit driven by sinusoidal AC voltage V_rms, inductive reactance X_L rises linearly with frequency while capacitive reactance X_C drops as 1/f. At the resonant frequency f₀ where X_L = X_C, reactive voltages cancel, impedance hits its minimum Z = R, current peaks, and phase angle φ drops to 0° with unity power factor.',
    observationGuide: [
      'Tune frequency f directly to Resonant Frequency f₀ displayed below and watch impedance Z drop equal to R while phase φ becomes 0°.',
      'Observe the frequency sweep graph showing the sharp resonance peak in current I_rms.',
    ],
    instructions: [
      'Enter AC Frequency f (Hz), Supply V_rms (V), Resistance R (Ω), Inductance L (mH), and Capacitance C (µF).',
      'Observe rotating phasor V_L − V_C vs V_R, live sine waves, and exact resonance metrics.',
    ],
    modelNotes:
      'Steady-state sinusoidal RMS AC model assuming ideal pure inductor L and lossless capacitor C.',
    variables: [
      {id: 'freq', label: 'AC Frequency f', symbol: 'f', unit: 'Hz', min: 10, max: 1000, step: 5, defaultValue: 160, allowNegative: false, allowZero: false},
      {id: 'vrms', label: 'Supply V_rms', symbol: 'V_rms', unit: 'V', min: 1, max: 240, step: 1, defaultValue: 220, allowNegative: false, allowZero: true},
      {id: 'R', label: 'Resistance R', symbol: 'R', unit: 'Ω', min: 1, max: 200, step: 1, defaultValue: 20, allowNegative: false, allowZero: false, zeroErrorText: 'Resistance R cannot be 0 Ω (resonance impedance Z = R would cause infinite current).'},
      {id: 'L_mH', label: 'Inductance L', symbol: 'L', unit: 'mH', min: 1, max: 500, step: 1, defaultValue: 100, allowNegative: false, allowZero: false},
      {id: 'C_uF', label: 'Capacitance C', symbol: 'C', unit: 'µF', min: 1, max: 200, step: 1, defaultValue: 10, allowNegative: false, allowZero: false, zeroErrorText: 'Capacitance C cannot be 0 µF (X_C = 1/2πfC divides by C).'},
    ],
    presets: [
      {id: 'at-resonance', label: 'At Resonance (f ≈ 159 Hz)', values: {freq: 159.15, vrms: 220, R: 20, L_mH: 100, C_uF: 10}},
      {id: 'mains-50hz', label: 'India AC Mains (50 Hz)', values: {freq: 50, vrms: 220, R: 20, L_mH: 100, C_uF: 10}},
      {id: 'inductive', label: 'Inductive Region (400 Hz)', values: {freq: 400, vrms: 220, R: 20, L_mH: 100, C_uF: 10}},
    ],
    guidedSteps: [
      {
        title: 'Hit Exact Resonance',
        instruction: 'Use L = 100 mH, C = 10 µF, R = 20 Ω, and tune f to ~159.15 Hz.',
        expectedObservation: 'X_L ≈ X_C ≈ 100 Ω, Z drops to 20 Ω, phase angle becomes 0°, and power factor reaches 1.00.',
        presetValues: {freq: 159.15, vrms: 220, R: 20, L_mH: 100, C_uF: 10},
      },
    ],
    quiz: [
      {
        id: 'phy7-q1',
        prompt: 'At series LCR resonance (X_L = X_C), what is the circuit power factor cos φ?',
        options: ['0', '0.5', '1', 'R / X_L'],
        correctIndex: 2,
        explanation: 'At resonance Z = R and φ = 0°, so power factor cos φ = R/Z = 1.',
      },
      {
        id: 'phy7-q2',
        prompt: 'For L = 100 mH and C = 10 µF, the resonant frequency f₀ is approximately:',
        options: ['50 Hz', '159 Hz', '500 Hz', '1000 Hz'],
        correctIndex: 1,
        explanation: 'f₀ = 1 / (2π√(0.1 × 10×10⁻⁶)) = 1 / (2π × 10⁻³) ≈ 159.15 Hz.',
      },
      {
        id: 'phy7-q3',
        prompt: 'When X_C > X_L in a series LCR circuit, the current:',
        options: ['Lags voltage', 'Leads voltage', 'Is in phase', 'Drops to zero'],
        correctIndex: 1,
        explanation: 'In a predominantly capacitive circuit (X_C > X_L), current leads applied voltage.',
      },
    ],
    relatedIds: ['phy-3-ohms-law', 'phy-6-faraday', 'phy-8-em-waves'],
    compute: (v) => {
      const L = v.L_mH * 1e-3;
      const C = v.C_uF * 1e-6;
      const w = 2 * Math.PI * v.freq;
      const xL = w * L;
      const xC = 1 / (w * C);
      const z = Math.sqrt(v.R * v.R + Math.pow(xL - xC, 2));
      const iRms = v.vrms / z;
      const phiDeg = (Math.atan2(xL - xC, v.R) * 180) / Math.PI;
      const cosPhi = v.R / z;
      const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
      const pAvg = v.vrms * iRms * cosPhi;

      const chartPoints: {x: number; y: number}[] = [];
      const maxPlotF = Math.min(1000, Math.max(400, Math.round(f0 * 2.5)));
      const stepF = Math.max(10, Math.round(maxPlotF / 30));
      for (let f = 20; f <= maxPlotF; f += stepF) {
        const wf = 2 * Math.PI * f;
        const xl = wf * L;
        const xc = 1 / (wf * C);
        const zf = Math.sqrt(v.R * v.R + Math.pow(xl - xc, 2));
        chartPoints.push({x: f, y: Number((v.vrms / zf).toFixed(3))});
      }

      return {
        metrics: [
          {label: 'Impedance Z', value: formatNum(z, 2), unit: 'Ω', highlight: true},
          {label: 'Current I_rms', value: formatNum(iRms, 3), unit: 'A', highlight: true},
          {label: 'Resonance f₀', value: formatNum(f0, 2), unit: 'Hz'},
          {label: 'X_L / X_C', value: `${formatNum(xL, 1)} / ${formatNum(xC, 1)} Ω`},
          {label: 'Phase φ / PF', value: `${formatNum(phiDeg, 1)}° / ${formatNum(cosPhi, 2)}`},
          {label: 'Average Power P', value: formatNum(pAvg, 1), unit: 'W'},
        ],
        liveFormula: `Z = √(${v.R}² + (${formatNum(xL, 1)} − ${formatNum(xC, 1)})²) = ${formatNum(z, 2)} Ω`,
        observationSummary:
          Math.abs(xL - xC) < 1.5
            ? `Circuit is at resonance (f₀ ≈ ${formatNum(f0, 1)} Hz): X_L ≈ X_C, Z minimizes to R, and current peaks.`
            : xL > xC
              ? `Inductive regime (X_L > X_C): voltage leads current by ${formatNum(phiDeg, 1)}°.`
              : `Capacitive regime (X_C > X_L): current leads voltage by ${formatNum(Math.abs(phiDeg), 1)}°.`,
        chartPoints,
        chartMeta: {xLabel: 'Frequency f (Hz)', yLabel: 'Current I_rms (A)'},
      };
    },
  },

  // Ch 8: Electromagnetic Waves
  {
    id: 'phy-8-em-waves',
    slug: 'electromagnetic-wave-spectrum-simulation',
    path: '/physics/electromagnetic-waves/electromagnetic-wave-spectrum-simulation',
    subjectId: 'physics',
    chapterId: 'phy-8',
    chapterNumber: 8,
    chapterTitle: 'Electromagnetic Waves',
    title: 'Transverse E–B Wave & Electromagnetic Spectrum Lab',
    seoTitle: 'Electromagnetic Waves & Spectrum Simulation | Class 12 Physics — Quadra 12',
    metaDescription:
      'Interactive Class 12 Electromagnetic Waves visualizer. Adjust frequency exponent, electric field amplitude E₀, explore wavelength λ = c/ν, magnetic field B₀ = E₀/c, Poynting intensity, and spectral bands.',
    keywords: [
      'electromagnetic waves simulation',
      'EM wave E and B field perpendicular animation',
      'wavelength frequency spectrum calculator Class 12',
    ],
    engine: 'physics-em-wave',
    objective:
      'Relate orthogonal oscillating electric (E) and magnetic (B) fields propagating at speed c, inspect wavelength–frequency reciprocity, and locate spectral regions.',
    formulas: [
      'c = ν · λ   (c ≈ 3.00 × 10⁸ m/s)',
      'E₀ / B₀ = c',
      'Intensity I = ½ · ε₀ · c · E₀²   (W/m²)',
    ],
    explanation:
      'Electromagnetic waves consist of mutually perpendicular sinusoidal electric (E along y) and magnetic (B along z) fields oscillating in phase and propagating along +x at speed c in vacuum. Regardless of band—from long radio waves to visible light and gamma rays—the ratio E₀/B₀ always equals c and photon energy rises with frequency.',
    observationGuide: [
      'Slide log₁₀(ν) between 14.6 and 14.9 to cross the Visible Light window (400–700 nm) and watch spectrum colour track λ.',
      'Double amplitude E₀ and verify average intensity I increases 4 times (I ∝ E₀²).',
    ],
    instructions: [
      'Set Frequency Exponent log₁₀(ν in Hz) from 6 (MHz Radio) to 20 (Gamma) and Electric Amplitude E₀ (V/m).',
      'Inspect live 3D-projected orthogonal E and B wave propagation, spectral band, B₀, and intensity.',
    ],
    modelNotes:
      'Plane sinusoidal electromagnetic wave propagating in vacuum (n = 1). Visualization slows spatial phase so oscillations remain smoothly observable.',
    variables: [
      {id: 'logFreq', label: 'log₁₀(Frequency ν)', symbol: 'log₁₀ν', unit: 'Hz exp', min: 6, max: 20, step: 0.1, defaultValue: 14.7, allowNegative: false, allowZero: false},
      {id: 'e0', label: 'Electric Field Amplitude E₀', symbol: 'E₀', unit: 'V/m', min: 10, max: 1000, step: 10, defaultValue: 300, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'visible-green', label: 'Visible Green (5.5×10¹⁴ Hz)', values: {logFreq: 14.74, e0: 300}},
      {id: 'fm-radio', label: 'FM Radio (100 MHz)', values: {logFreq: 8.0, e0: 120}},
      {id: 'xray', label: 'Diagnostic X-Ray (10¹⁸ Hz)', values: {logFreq: 18.0, e0: 600}},
    ],
    guidedSteps: [
      {
        title: 'Explore Visible Window',
        instruction: 'Set log₁₀ν = 14.74 and E₀ = 300 V/m.',
        expectedObservation: 'Wavelength λ ≈ 546 nm (Visible Light) and B₀ = 300 / 3×10⁸ = 1.00 µT.',
        presetValues: {logFreq: 14.74, e0: 300},
      },
    ],
    quiz: [
      {
        id: 'phy8-q1',
        prompt: 'If an EM wave has E₀ = 300 V/m in vacuum, what is magnetic field amplitude B₀?',
        options: ['9 × 10¹⁰ T', '10⁻⁶ T', '10⁻⁸ T', '3 × 10⁶ T'],
        correctIndex: 1,
        explanation: 'B₀ = E₀ / c = 300 / (3 × 10⁸) = 10⁻⁶ T = 1 µT.',
      },
      {
        id: 'phy8-q2',
        prompt: 'In an EM wave propagating along +x with E along +y, the magnetic field B oscillates along:',
        options: ['+x', '−y', '+z', '45° to x-y'],
        correctIndex: 2,
        explanation: 'Propagation direction aligns with E × B: (+y) × (+z) = +x.',
      },
      {
        id: 'phy8-q3',
        prompt: 'Which EM radiation has wavelength between ~400 nm and 700 nm?',
        options: ['Microwaves', 'Ultraviolet', 'Visible light', 'Infrared'],
        correctIndex: 2,
        explanation: 'Human vision responds to electromagnetic waves roughly from 400 nm (violet) to 700 nm (red).',
      },
    ],
    relatedIds: ['phy-7-ac-rlc', 'phy-10-wave-optics', 'phy-11-photoelectric'],
    compute: (v) => {
      const freq = Math.pow(10, v.logFreq);
      const lambda = C_LIGHT / freq;
      const b0 = v.e0 / C_LIGHT;
      const intensity = 0.5 * EPSILON_0 * C_LIGHT * v.e0 * v.e0;

      let band = 'Radio Waves';
      if (freq >= 3e19) band = 'Gamma Rays';
      else if (freq >= 3e16) band = 'X-Rays';
      else if (freq >= 7.5e14) band = 'Ultraviolet';
      else if (freq >= 4.2e14) band = 'Visible Light';
      else if (freq >= 3e11) band = 'Infrared';
      else if (freq >= 1e9) band = 'Microwaves';

      const lambdaDisplay =
        lambda >= 1
          ? `${formatNum(lambda, 2)} m`
          : lambda >= 1e-3
            ? `${formatNum(lambda * 1e3, 2)} mm`
            : lambda >= 1e-9
              ? `${formatNum(lambda * 1e9, 1)} nm`
              : `${formatNum(lambda * 1e12, 2)} pm`;

      const chartPoints: {x: number; y: number; y2: number}[] = [];
      for (let i = 0; i <= 24; i++) {
        const phase = (i / 24) * 2 * Math.PI;
        chartPoints.push({
          x: Number((i / 12).toFixed(2)),
          y: Number((v.e0 * Math.sin(phase)).toFixed(2)),
          y2: Number((b0 * 1e6 * Math.sin(phase)).toFixed(3)),
        });
      }

      return {
        metrics: [
          {label: 'Spectral Band', value: band, highlight: true},
          {label: 'Wavelength λ', value: lambdaDisplay, highlight: true},
          {label: 'Magnetic Field B₀', value: formatNum(b0 * 1e6, 3), unit: 'µT'},
          {label: 'Intensity I', value: formatNum(intensity, 2), unit: 'W/m²'},
        ],
        liveFormula: `λ = c / ν = ${lambdaDisplay}   |   B₀ = E₀ / c = ${formatNum(b0 * 1e6, 3)} µT`,
        observationSummary: `Frequency ${formatNum(freq, 2)} Hz belongs to ${band}. E and B oscillate perpendicular to propagation in exact phase.`,
        chartPoints,
        chartMeta: {xLabel: 'Spatial Phase (λ units)', yLabel: 'E_y (V/m)', y2Label: 'B_z (µT)'},
      };
    },
  },

  // Ch 9: Ray Optics and Optical Instruments
  {
    id: 'phy-9-ray-optics',
    slug: 'lens-mirror-ray-optics-simulation',
    path: '/physics/ray-optics-and-optical-instruments/lens-mirror-ray-optics-simulation',
    subjectId: 'physics',
    chapterId: 'phy-9',
    chapterNumber: 9,
    chapterTitle: 'Ray Optics and Optical Instruments',
    title: 'Thin Lenses, Spherical Mirrors, Microscope & Telescope Lab',
    seoTitle: 'Ray Optics Lens & Mirror Simulation | Class 12 Physics — Quadra 12',
    metaDescription:
      'Interactive Class 12 Ray Optics simulator. Move object distance u and focal length f across convex lens, concave lens, concave mirror, and convex mirror to trace principal rays, real/virtual image v, and magnification m.',
    keywords: [
      'ray optics lens mirror simulation',
      'convex concave lens ray diagram lab',
      'Class 12 compound microscope telescope magnification',
    ],
    engine: 'physics-ray-optics',
    objective:
      'Apply Cartesian sign convention in thin-lens and mirror formulas to locate real/virtual, inverted/erect images and link focal length to instrument magnifying power.',
    formulas: [
      'Lens Formula: 1/v − 1/u = 1/f   |   m = v / u',
      'Mirror Formula: 1/v + 1/u = 1/f   |   m = −v / u',
      'Power P = 1 / f(m)   (Dioptres)',
    ],
    explanation:
      'In thin lenses (1/v − 1/u = 1/f), placing an object beyond focal length f of a converging convex lens produces a real inverted image on the opposite side, whereas placing it inside f yields an upright magnified virtual image (simple magnifier). Spherical mirrors obey 1/v + 1/u = 1/f with reflected rays returning to the front side.',
    observationGuide: [
      'Set Convex Lens with f = +20 cm and u = −40 cm (2F): image forms at v = +40 cm with magnification m = −1 (same size, inverted).',
      'Bring object inside focal length (u = −12 cm, f = +20 cm) to switch from a real image to an enlarged upright virtual image.',
    ],
    instructions: [
      'Choose Optical Element (Convex Lens, Concave Lens, Concave Mirror, Convex Mirror).',
      'Set Object Distance |u| (cm, treated as −|u| on incident left), Focal Length |f| (cm), and Object Height h₀ (cm).',
    ],
    modelNotes:
      'Paraxial thin-lens and small-aperture spherical mirror Gaussian approximation using New Cartesian sign convention.',
    variables: [
      {
        id: 'elementType',
        label: 'Optical Element',
        symbol: 'Mode',
        unit: '',
        min: 0,
        max: 3,
        step: 1,
        defaultValue: 0,
        discreteOptions: [
          {value: 0, label: 'Convex Lens (+f)'},
          {value: 1, label: 'Concave Lens (−f)'},
          {value: 2, label: 'Concave Mirror (−f)'},
          {value: 3, label: 'Convex Mirror (+f)'},
        ],
      },
      {id: 'uDist', label: 'Object Distance |u|', symbol: '|u|', unit: 'cm', min: 5, max: 100, step: 1, defaultValue: 30, allowNegative: false, allowZero: false},
      {id: 'fMag', label: 'Focal Length |f|', symbol: '|f|', unit: 'cm', min: 5, max: 50, step: 1, defaultValue: 15, allowNegative: false, allowZero: false, zeroErrorText: 'Focal length |f| cannot be 0 cm.'},
      {id: 'heightCm', label: 'Object Height h₀', symbol: 'h₀', unit: 'cm', min: 1, max: 10, step: 0.5, defaultValue: 4, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: '2f-real', label: 'Convex Lens at 2F', values: {elementType: 0, uDist: 30, fMag: 15, heightCm: 4}},
      {id: 'magnifier', label: 'Simple Microscope (u < f)', values: {elementType: 0, uDist: 10, fMag: 20, heightCm: 3}},
      {id: 'concave-mirror', label: 'Concave Mirror (u = 30, f = 12)', values: {elementType: 2, uDist: 30, fMag: 12, heightCm: 4}},
    ],
    guidedSteps: [
      {
        title: 'Observe Image at 2F',
        instruction: 'Select Convex Lens with |f| = 15 cm and |u| = 30 cm.',
        expectedObservation: 'Image forms at v = +30 cm with exact magnification m = −1.00 (real, inverted, equal height).',
        presetValues: {elementType: 0, uDist: 30, fMag: 15, heightCm: 4},
      },
    ],
    quiz: [
      {
        id: 'phy9-q1',
        prompt: 'An object is placed 30 cm in front of a convex lens of focal length 15 cm. Image distance v is:',
        options: ['+15 cm', '+30 cm', '−30 cm', '+10 cm'],
        correctIndex: 1,
        explanation: '1/v = 1/15 + 1/(−30) = 1/30, so v = +30 cm (real and inverted).',
      },
      {
        id: 'phy9-q2',
        prompt: 'Which mirror/lens always forms a virtual, erect, and diminished image of a real object?',
        options: ['Convex lens', 'Concave mirror', 'Convex mirror', 'Plane glass slab'],
        correctIndex: 2,
        explanation: 'Both convex mirrors and concave lenses always produce diminished upright virtual images for real objects.',
      },
      {
        id: 'phy9-q3',
        prompt: 'What is the magnifying power M of an astronomical telescope in normal adjustment (f₀ = 100 cm, fₑ = 5 cm)?',
        options: ['20', '95', '105', '500'],
        correctIndex: 0,
        explanation: 'In normal adjustment (final image at infinity), M = f₀ / fₑ = 100 / 5 = 20.',
      },
    ],
    relatedIds: ['phy-8-em-waves', 'phy-10-wave-optics', 'phy-11-photoelectric'],
    compute: (v) => {
      const mode = Math.round(v.elementType);
      const isLens = mode === 0 || mode === 1;
      const f = mode === 0 || mode === 3 ? v.fMag : -v.fMag;
      const u = -v.uDist;
      const invV = isLens ? 1 / f + 1 / u : 1 / f - 1 / u;
      const atFocus = Math.abs(invV) < 1e-6;
      const vImg = atFocus ? Infinity : 1 / invV;
      const m = atFocus ? Infinity : isLens ? vImg / u : -vImg / u;
      const powerD = 100 / f;

      const nature = atFocus
        ? 'Rays Parallel (Image at ∞)'
        : (isLens ? vImg > 0 : vImg < 0)
          ? `Real & Inverted`
          : `Virtual & Erect`;

      const chartPoints: {x: number; y: number}[] = [];
      for (let dist = 10; dist <= 80; dist += 5) {
        const ui = -dist;
        const iv = isLens ? 1 / f + 1 / ui : 1 / f - 1 / ui;
        if (Math.abs(iv) > 0.005) {
          chartPoints.push({x: dist, y: Number(Math.max(-120, Math.min(120, 1 / iv)).toFixed(1))});
        }
      }

      return {
        metrics: [
          {label: 'Image Distance v', value: atFocus ? '∞' : formatNum(vImg, 2), unit: atFocus ? '' : 'cm', highlight: true},
          {label: 'Magnification m', value: atFocus ? '∞' : formatNum(m, 2), unit: '×', highlight: true},
          {label: 'Image Nature', value: nature},
          {label: 'Optical Power P', value: formatNum(powerD, 2), unit: 'D'},
        ],
        liveFormula: isLens
          ? `1/v = 1/(${f}) + 1/(${u}) → v = ${atFocus ? '∞' : formatNum(vImg, 2) + ' cm'}`
          : `1/v = 1/(${f}) − 1/(${u}) → v = ${atFocus ? '∞' : formatNum(vImg, 2) + ' cm'}`,
        observationSummary: atFocus
          ? `Object lies right at principal focus (|u| = |f| = ${v.fMag} cm); emerging rays travel parallel toward infinity.`
          : `${nature} image formed at v = ${formatNum(vImg, 1)} cm with height ${formatNum(Math.abs(m) * v.heightCm, 2)} cm.`,
        chartPoints,
        chartMeta: {xLabel: 'Object Distance |u| (cm)', yLabel: 'Image Position v (cm)'},
      };
    },
  },

  // Ch 10: Wave Optics
  {
    id: 'phy-10-wave-optics',
    slug: 'ydse-wave-interference-simulation',
    path: '/physics/wave-optics/ydse-wave-interference-simulation',
    subjectId: 'physics',
    chapterId: 'phy-10',
    chapterNumber: 10,
    chapterTitle: 'Wave Optics',
    title: 'Young’s Double-Slit Interference & Fringe Pattern Lab',
    seoTitle: 'Young’s Double Slit Interference Simulation | Class 12 Wave Optics — Quadra 12',
    metaDescription:
      'Interactive Class 12 Wave Optics Young’s Double-Slit (YDSE) simulation. Vary wavelength λ, slit separation d, and screen distance D to measure fringe width β, path difference, and live cos² intensity pattern.',
    keywords: [
      'Young double slit experiment simulation',
      'YDSE fringe width calculator Class 12',
      'wave optics interference pattern lab',
    ],
    engine: 'physics-wave-optics',
    objective:
      'Observe constructive and destructive superposition of coherent waves in Young’s double-slit setup and verify β = λD/d.',
    formulas: [
      'Fringe Width β = (λ · D) / d',
      'Path Difference Δx = (y · d) / D',
      'Intensity I(y) = I_max · cos²(π · y / β)',
    ],
    explanation:
      'Coherent monochromatic light passing through two narrow slits separated by distance d creates alternating bright (Δx = nλ) and dark (Δx = (n+½)λ) interference fringes on a screen at distance D. Longer wavelengths (red vs violet) and wider screen distance D stretch fringe spacing β, whereas increasing slit separation d squeezes fringes closer.',
    observationGuide: [
      'Increase wavelength λ from 450 nm (blue) to 650 nm (red): fringe spacing noticeably widens and the simulated pattern colour shifts.',
      'Double slit separation d and see fringe width β cleanly halve.',
    ],
    instructions: [
      'Adjust Wavelength λ (nm), Slit Separation d (mm), and Screen Distance D (m).',
      'Inspect live coloured interference screen bands alongside the spatial I(y) intensity curve.',
    ],
    modelNotes:
      'Two-slit Fraunhofer interference model with uniform coherent illumination (slit width a ≪ d so central diffraction envelope spans multiple fringes).',
    variables: [
      {id: 'lambdaNm', label: 'Wavelength λ', symbol: 'λ', unit: 'nm', min: 380, max: 750, step: 10, defaultValue: 550, allowNegative: false, allowZero: false},
      {id: 'slitMm', label: 'Slit Separation d', symbol: 'd', unit: 'mm', min: 0.1, max: 3.0, step: 0.05, defaultValue: 0.5, allowNegative: false, allowZero: false, zeroErrorText: 'Slit separation d cannot be 0 mm.'},
      {id: 'screenM', label: 'Screen Distance D', symbol: 'D', unit: 'm', min: 0.5, max: 4.0, step: 0.1, defaultValue: 1.5, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'green-std', label: 'Green 550 nm (d=0.5 mm)', values: {lambdaNm: 550, slitMm: 0.5, screenM: 1.5}},
      {id: 'red-wide', label: 'Red 680 nm Wide Fringes', values: {lambdaNm: 680, slitMm: 0.3, screenM: 2.5}},
      {id: 'violet-fine', label: 'Violet 400 nm Fine Fringes', values: {lambdaNm: 400, slitMm: 1.5, screenM: 1.2}},
    ],
    guidedSteps: [
      {
        title: 'Measure Green Fringe Width',
        instruction: 'Set λ = 550 nm, d = 0.50 mm, D = 1.50 m.',
        expectedObservation: 'Fringe width β = (550×10⁻⁹ × 1.5) / (0.5×10⁻³) = 1.65 mm.',
        presetValues: {lambdaNm: 550, slitMm: 0.5, screenM: 1.5},
      },
    ],
    quiz: [
      {
        id: 'phy10-q1',
        prompt: 'In YDSE, if slit separation d is doubled and screen distance D is doubled, fringe width β:',
        options: ['Doubles', 'Halves', 'Remains unchanged', 'Quadruples'],
        correctIndex: 2,
        explanation: 'β = λD/d; multiplying both D and d by 2 cancels out, keeping β constant.',
      },
      {
        id: 'phy10-q2',
        prompt: 'For destructive interference (dark fringe) in YDSE, path difference Δx must be:',
        options: ['nλ', '(n + ½)λ', '2nλ', 'λ / 4'],
        correctIndex: 1,
        explanation: 'Odd half-integer multiples of wavelength cause 180° phase opposition and complete cancellation.',
      },
      {
        id: 'phy10-q3',
        prompt: 'Using white light instead of monochromatic light in YDSE produces:',
        options: ['No fringes', 'Only black and white fringes', 'Central white fringe bordered by coloured fringes', 'Uniform red glow'],
        correctIndex: 2,
        explanation: 'At the centre Δx = 0 for all wavelengths simultaneously (white), while other positions depend on λ.',
      },
    ],
    relatedIds: ['phy-8-em-waves', 'phy-9-ray-optics', 'phy-11-photoelectric'],
    compute: (v) => {
      const lamM = v.lambdaNm * 1e-9;
      const dM = v.slitMm * 1e-3;
      const betaMm = ((lamM * v.screenM) / dM) * 1000;
      const angularDeg = (lamM / dM) * (180 / Math.PI);

      const chartPoints: {x: number; y: number}[] = [];
      const halfSpanMm = Math.max(4, betaMm * 3);
      for (let i = -24; i <= 24; i++) {
        const yMm = (i / 24) * halfSpanMm;
        const intensityNorm = Math.pow(Math.cos((Math.PI * yMm) / betaMm), 2);
        chartPoints.push({x: Number(yMm.toFixed(2)), y: Number(intensityNorm.toFixed(3))});
      }

      return {
        metrics: [
          {label: 'Fringe Width β', value: formatNum(betaMm, 3), unit: 'mm', highlight: true},
          {label: 'Angular Spacing', value: formatNum(angularDeg, 4), unit: '°', highlight: true},
          {label: '1st Dark Position', value: formatNum(betaMm / 2, 3), unit: 'mm'},
          {label: '3rd Bright Fringe', value: formatNum(betaMm * 3, 3), unit: 'mm'},
        ],
        liveFormula: `β = (λ·D)/d = (${v.lambdaNm} nm · ${v.screenM} m) / ${v.slitMm} mm = ${formatNum(betaMm, 3)} mm`,
        observationSummary: `Coherent ${v.lambdaNm} nm light produces alternating bright/dark interference fringes spaced ${formatNum(betaMm, 3)} mm apart.`,
        chartPoints,
        chartMeta: {xLabel: 'Screen Position y (mm)', yLabel: 'Relative Intensity I / I₀'},
      };
    },
  },

  // Ch 11: Dual Nature of Radiation and Matter (EXACT URL from prompt!)
  {
    id: 'phy-11-photoelectric',
    slug: 'photoelectric-effect-simulation',
    path: '/physics/dual-nature/photoelectric-effect-simulation',
    subjectId: 'physics',
    chapterId: 'phy-11',
    chapterNumber: 11,
    chapterTitle: 'Dual Nature of Radiation and Matter',
    title: 'Einstein’s Photoelectric Effect & de Broglie Wavelength Lab',
    seoTitle: 'Photoelectric Effect Simulation | Class 12 Dual Nature Lab — Quadra 12',
    metaDescription:
      'Interactive Class 12 Photoelectric Effect and de Broglie wavelength experiment. Vary photon wavelength λ, intensity, and metal work function Φ₀ (Cs, K, Zn, Cu) to see electron emission, KE_max, stopping potential V₀, and photocurrent.',
    keywords: [
      'photoelectric effect simulation',
      'Einstein photoelectric equation interactive lab',
      'stopping potential threshold frequency calculator',
    ],
    engine: 'physics-photoelectric',
    objective:
      'Verify why electron emission depends strictly on photon frequency exceeding threshold ν₀ = Φ₀/h rather than intensity, and measure stopping potential V₀ vs ν.',
    formulas: [
      'E_photon = hν = hc / λ   (eV)',
      'K_max = hν − Φ₀ = e · V₀   (Einstein’s Equation)',
      'Threshold Wavelength λ₀ = hc / Φ₀',
      'de Broglie λ_dB = h / √(2m · K_max)',
    ],
    explanation:
      'Einstein proposed that light transfers energy in discrete quanta called photons (E = hν). If hν < Φ₀ (metal work function), ZERO electrons escape regardless of light intensity. Above threshold ν₀, each photon liberates at most one electron with maximum kinetic energy K_max = hν − Φ₀, stopped by reverse voltage V₀ = K_max/e.',
    observationGuide: [
      'Set Metal = Zinc (Φ₀ = 4.30 eV) and Wavelength = 500 nm (green): hν = 2.48 eV < 4.30 eV so ZERO electrons emit even at 100% intensity.',
      'Lower Wavelength into UV (240 nm): hν = 5.17 eV > 4.30 eV, electrons eject with K_max = 0.87 eV and stopping potential 0.87 V.',
    ],
    instructions: [
      'Select Metal Work Function Φ₀ (Cesium 2.14 eV, Sodium 2.75 eV, Zinc 4.30 eV, Platinum 5.65 eV) or enter exact Φ₀.',
      'Adjust Photon Wavelength λ (nm) and Light Intensity (%) to watch live electron emission and K_max vs ν curve.',
    ],
    modelNotes:
      'Single-photon surface emission model at 0 K ideal Fermi edge without multi-photon nonlinear effects.',
    variables: [
      {id: 'lambdaNm', label: 'Photon Wavelength λ', symbol: 'λ', unit: 'nm', min: 150, max: 800, step: 5, defaultValue: 400, allowNegative: false, allowZero: false},
      {
        id: 'workFnEv',
        label: 'Work Function Φ₀',
        symbol: 'Φ₀',
        unit: 'eV',
        min: 1.5,
        max: 6.5,
        step: 0.05,
        defaultValue: 2.14,
        allowNegative: false,
        allowZero: false,
        discreteOptions: [
          {value: 2.14, label: 'Cesium (2.14 eV)'},
          {value: 2.75, label: 'Sodium (2.75 eV)'},
          {value: 4.3, label: 'Zinc (4.30 eV)'},
          {value: 5.65, label: 'Platinum (5.65 eV)'},
        ],
      },
      {id: 'intensity', label: 'Light Intensity', symbol: 'I', unit: '%', min: 10, max: 100, step: 5, defaultValue: 70, allowNegative: false, allowZero: true},
    ],
    presets: [
      {id: 'cs-violet', label: 'Cesium + Violet (400 nm)', values: {lambdaNm: 400, workFnEv: 2.14, intensity: 70}},
      {id: 'zn-below', label: 'Zinc + Green (Below Threshold)', values: {lambdaNm: 500, workFnEv: 4.3, intensity: 100}},
      {id: 'zn-uv', label: 'Zinc + UV (240 nm)', values: {lambdaNm: 240, workFnEv: 4.3, intensity: 80}},
    ],
    guidedSteps: [
      {
        title: 'Observe Below-Threshold Cutoff',
        instruction: 'Choose Zinc (Φ₀ = 4.30 eV), wavelength 500 nm, and intensity 100%.',
        expectedObservation: 'Photon energy is 2.48 eV < 4.30 eV. Zero photoelectrons are emitted despite 100% brightness.',
        presetValues: {lambdaNm: 500, workFnEv: 4.3, intensity: 100},
      },
      {
        title: 'Trigger UV Emission',
        instruction: 'Reduce wavelength to 240 nm on Zinc.',
        expectedObservation: 'Photon energy rises to 5.17 eV; electrons emit with K_max ≈ 0.87 eV and stopping potential 0.87 V.',
        presetValues: {lambdaNm: 240, workFnEv: 4.3, intensity: 80},
      },
    ],
    quiz: [
      {
        id: 'phy11-q1',
        prompt: 'Increasing the intensity of light (above threshold frequency ν > ν₀) increases:',
        options: ['Stopping potential V₀', 'Maximum KE of electrons', 'Work function Φ₀', 'Photoelectric current (rate of emission)'],
        correctIndex: 3,
        explanation: 'Higher intensity means more photons per second, liberating more electrons (higher current) without raising energy per electron.',
      },
      {
        id: 'phy11-q2',
        prompt: 'What is the slope of the Stopping Potential (V₀) vs Frequency (ν) straight line?',
        options: ['h', 'h / e', 'e / h', 'hc'],
        correctIndex: 1,
        explanation: 'From eV₀ = hν − Φ₀, we get V₀ = (h/e)ν − Φ₀/e, so the universal slope is h/e.',
      },
      {
        id: 'phy11-q3',
        prompt: 'If wavelength of a photon is 248 nm (hc ≈ 1240 eV·nm) on metal with Φ₀ = 3.0 eV, stopping potential V₀ is:',
        options: ['5.0 V', '3.0 V', '2.0 V', '0 V'],
        correctIndex: 2,
        explanation: 'E_photon = 1240/248 = 5.0 eV; K_max = 5.0 − 3.0 = 2.0 eV, so V₀ = 2.0 V.',
      },
    ],
    relatedIds: ['phy-8-em-waves', 'phy-12-bohr-atom', 'phy-10-wave-optics'],
    compute: (v) => {
      const photonEv = (H_PLANCK_EV_S * C_LIGHT) / (v.lambdaNm * 1e-9);
      const lambda0Nm = (H_PLANCK_EV_S * C_LIGHT * 1e9) / v.workFnEv;
      const keMaxEv = Math.max(0, photonEv - v.workFnEv);
      const emits = photonEv > v.workFnEv;
      const currentMa = emits ? (v.intensity * 0.08 * (1 + keMaxEv * 0.15)) : 0;
      const deBrogliePm =
        keMaxEv > 0
          ? (H_PLANCK_J_S / Math.sqrt(2 * M_ELECTRON * keMaxEv * E_CHARGE)) * 1e12
          : Infinity;

      const chartPoints: {x: number; y: number}[] = [];
      const nu014 = (v.workFnEv / H_PLANCK_EV_S) / 1e14;
      for (let nu14 = 3; nu14 <= 20; nu14 += 1) {
        const ke = Math.max(0, H_PLANCK_EV_S * nu14 * 1e14 - v.workFnEv);
        chartPoints.push({x: nu14, y: Number(ke.toFixed(2))});
      }

      return {
        metrics: [
          {label: 'Photon Energy hν', value: formatNum(photonEv, 2), unit: 'eV', highlight: true},
          {label: 'Max KE / V₀', value: emits ? `${formatNum(keMaxEv, 2)} eV (${formatNum(keMaxEv, 2)} V)` : '0 (No Emission)', highlight: true},
          {label: 'Threshold λ₀', value: formatNum(lambda0Nm, 1), unit: 'nm'},
          {label: 'Photocurrent / e⁻ λ_dB', value: emits ? `${formatNum(currentMa, 2)} mA | ${formatNum(deBrogliePm, 1)} pm` : '0 mA | —'},
        ],
        liveFormula: emits
          ? `K_max = hν − Φ₀ = ${formatNum(photonEv, 2)} − ${v.workFnEv} = ${formatNum(keMaxEv, 2)} eV`
          : `hν (${formatNum(photonEv, 2)} eV) ≤ Φ₀ (${v.workFnEv} eV) → Zero Photoemission`,
        observationSummary: emits
          ? `Above threshold (ν₀ ≈ ${formatNum(nu014, 2)}×10¹⁴ Hz): electrons escape with K_max = ${formatNum(keMaxEv, 2)} eV and photocurrent ${formatNum(currentMa, 2)} mA.`
          : `Incident ${v.lambdaNm} nm photons carry less energy than work function Φ₀ = ${v.workFnEv} eV; shorten λ below ${formatNum(lambda0Nm, 0)} nm.`,
        chartPoints,
        chartMeta: {xLabel: 'Frequency ν (×10¹⁴ Hz)', yLabel: 'K_max / eV₀ (eV)'},
      };
    },
  },

  // Ch 12: Atoms
  {
    id: 'phy-12-bohr-atom',
    slug: 'bohr-atomic-spectrum-simulation',
    path: '/physics/atoms/bohr-atomic-spectrum-simulation',
    subjectId: 'physics',
    chapterId: 'phy-12',
    chapterNumber: 12,
    chapterTitle: 'Atoms',
    title: 'Bohr Hydrogen Orbit Transition & Atomic Spectra Lab',
    seoTitle: 'Bohr Atomic Model & Hydrogen Spectrum Simulation | Class 12 — Quadra 12',
    metaDescription:
      'Interactive Class 12 Atoms Bohr model simulator. Select initial and final orbit numbers n_i and n_f (and nuclear charge Z) to observe electron jumps, photon wavelength, Balmer/Lyman series, and orbit radii.',
    keywords: [
      'Bohr atomic model simulation',
      'hydrogen emission spectrum Lyman Balmer Paschen',
      'electron transition energy level calculator Class 12',
    ],
    engine: 'physics-bohr',
    objective:
      'Calculate quantized Bohr energy levels E_n = −13.6 Z²/n² eV, orbit radii r_n = 0.529 n²/Z Å, and emitted/absorbed spectral photon wavelengths.',
    formulas: [
      'E_n = −13.6 · Z² / n²   (eV)',
      'r_n = 0.529 · n² / Z   (Å)',
      'ΔE = |E_i − E_f| = hc / λ',
    ],
    explanation:
      'In Bohr’s quantized model, an electron orbits only in stationary states of angular momentum L = nh/(2π). Transitioning from a higher orbit n_i to a lower orbit n_f emits a single sharp photon whose energy exactly equals E_i − E_f, producing the discrete Lyman (UV, n_f=1), Balmer (Visible, n_f=2), and Paschen (IR, n_f=3) spectral lines.',
    observationGuide: [
      'Set n_i = 3 → n_f = 2 (Z = 1): observe the signature Balmer H-alpha red photon at λ ≈ 656.1 nm.',
      'Set n_i = 2 → n_f = 1: jump drops into UV Lyman-α at 121.5 nm.',
    ],
    instructions: [
      'Select Upper/Initial Orbit n_i, Lower/Final Orbit n_f, and Atomic Number Z (1 = Hydrogen).',
      'Inspect concentric circular Bohr orbits, spectral series classification, ΔE, and photon wavelength.',
    ],
    modelNotes:
      'One-electron Bohr hydrogenic ion model (exact for H, He⁺, Li²⁺; assumes stationary infinite-mass nucleus).',
    variables: [
      {id: 'ni', label: 'Initial Level nᵢ', symbol: 'nᵢ', unit: '', min: 1, max: 6, step: 1, defaultValue: 3, allowNegative: false, allowZero: false},
      {id: 'nf', label: 'Final Level n_f', symbol: 'n_f', unit: '', min: 1, max: 6, step: 1, defaultValue: 2, allowNegative: false, allowZero: false},
      {id: 'Z', label: 'Atomic Number Z', symbol: 'Z', unit: '', min: 1, max: 3, step: 1, defaultValue: 1, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'h-alpha', label: 'Balmer H-α (3 → 2)', values: {ni: 3, nf: 2, Z: 1}},
      {id: 'h-beta', label: 'Balmer H-β (4 → 2)', values: {ni: 4, nf: 2, Z: 1}},
      {id: 'lyman-alpha', label: 'Lyman-α UV (2 → 1)', values: {ni: 2, nf: 1, Z: 1}},
    ],
    guidedSteps: [
      {
        title: 'Generate Balmer Red H-α Line',
        instruction: 'Choose n_i = 3, n_f = 2, Z = 1.',
        expectedObservation: 'ΔE = 1.89 eV emitting a 656 nm red photon in the visible Balmer series.',
        presetValues: {ni: 3, nf: 2, Z: 1},
      },
    ],
    quiz: [
      {
        id: 'phy12-q1',
        prompt: 'What is the energy of an electron in the n = 2 state of a Hydrogen atom?',
        options: ['−13.6 eV', '−3.4 eV', '−1.51 eV', '−0.85 eV'],
        correctIndex: 1,
        explanation: 'E₂ = −13.6 / 2² = −13.6 / 4 = −3.4 eV.',
      },
      {
        id: 'phy12-q2',
        prompt: 'Transitions ending at n_f = 2 in Hydrogen belong to which spectral series?',
        options: ['Lyman (UV)', 'Balmer (Visible)', 'Paschen (IR)', 'Brackett (IR)'],
        correctIndex: 1,
        explanation: 'Balmer series arises when electrons fall from n ≥ 3 down to n = 2.',
      },
      {
        id: 'phy12-q3',
        prompt: 'How does the radius of the nth Bohr orbit scale with principal quantum number n?',
        options: ['r_n ∝ n', 'r_n ∝ 1/n', 'r_n ∝ n²', 'r_n ∝ 1/n²'],
        correctIndex: 2,
        explanation: 'r_n = 0.529 × n² / Z Å, proportional to n².',
      },
    ],
    relatedIds: ['phy-11-photoelectric', 'phy-13-nuclei', 'chem-5-coordination'],
    compute: (v) => {
      const ni = Math.round(v.ni);
      const nf = Math.round(v.nf);
      const Z = Math.round(v.Z);
      const ei = (-13.6 * Z * Z) / (ni * ni);
      const ef = (-13.6 * Z * Z) / (nf * nf);
      const dE = Math.abs(ei - ef);
      const isEmission = ni > nf;
      const sameState = ni === nf;
      const lambdaNm = sameState ? Infinity : (1239.84 / dE);
      const rInitialA = (0.529 * ni * ni) / Z;
      const rFinalA = (0.529 * nf * nf) / Z;

      const lowN = Math.min(ni, nf);
      const series =
        sameState
          ? 'No transition (stationary state)'
          : lowN === 1
            ? 'Lyman (UV)'
            : lowN === 2
              ? 'Balmer (Visible)'
              : lowN === 3
                ? 'Paschen (IR)'
                : 'Brackett / Pfund (IR)';

      const chartPoints: {x: number; y: number}[] = [];
      for (let n = 1; n <= 6; n++) {
        chartPoints.push({x: n, y: Number(((-13.6 * Z * Z) / (n * n)).toFixed(2))});
      }

      return {
        metrics: [
          {label: 'Transition ΔE', value: formatNum(dE, 3), unit: 'eV', highlight: true},
          {label: 'Photon Wavelength λ', value: sameState ? '—' : formatNum(lambdaNm, 1), unit: sameState ? '' : 'nm', highlight: true},
          {label: 'Spectral Series', value: series},
          {label: 'Orbit Radii (rᵢ → r_f)', value: `${formatNum(rInitialA, 2)} → ${formatNum(rFinalA, 2)} Å`},
        ],
        liveFormula: sameState
          ? `nᵢ = n_f = ${ni} → Stationary orbit (no photon transition)`
          : `ΔE = |${formatNum(ei, 2)} − (${formatNum(ef, 2)})| = ${formatNum(dE, 2)} eV (${isEmission ? 'Emission' : 'Absorption'})`,
        observationSummary: sameState
          ? `Electron remains in stationary orbit n = ${ni} at E = ${formatNum(ei, 2)} eV.`
          : `${isEmission ? 'Emission' : 'Absorption'} between n=${ni} and n=${nf} (${series}) corresponds to λ = ${formatNum(lambdaNm, 1)} nm.`,
        chartPoints,
        chartMeta: {xLabel: 'Principal Quantum Number n', yLabel: 'Energy E_n (eV)'},
      };
    },
  },

  // Ch 13: Nuclei
  {
    id: 'phy-13-nuclei',
    slug: 'radioactive-decay-binding-energy-simulation',
    path: '/physics/nuclei/radioactive-decay-binding-energy-simulation',
    subjectId: 'physics',
    chapterId: 'phy-13',
    chapterNumber: 13,
    chapterTitle: 'Nuclei',
    title: 'Radioactive Decay Law, Half-Life & Binding Energy Lab',
    seoTitle: 'Radioactive Decay & Half-Life Simulation | Class 12 Nuclei Lab — Quadra 12',
    metaDescription:
      'Interactive Class 12 Nuclei radioactive decay and nuclear binding energy simulator. Adjust initial nuclei N₀, half-life T₁/₂, and elapsed time t to compute remaining nuclei N(t), activity A, mean life τ, and mass defect.',
    keywords: [
      'radioactive decay half life simulation',
      'Class 12 nuclei binding energy calculator',
      'exponential decay N0 e^-lambda t virtual lab',
    ],
    engine: 'physics-nuclear',
    objective:
      'Model stochastic exponential nuclear decay N(t) = N₀(1/2)^(t/T₁/₂), extract decay constant λ and mean life τ, and examine nuclear stability.',
    formulas: [
      'N(t) = N₀ · e^(−λt) = N₀ · (1/2)^(t / T₁/₂)',
      'λ = ln(2) / T₁/₂   |   Mean Life τ = 1 / λ',
      'Activity R(t) = λ · N(t)',
    ],
    explanation:
      'Radioactive decay is spontaneous and independent of temperature or pressure: each unstable nucleus has constant probability per unit time λ of decaying. Over every interval equal to one half-life T₁/₂, exactly half of the remaining parent nuclei transmute into daughter nuclei while total activity falls identically by half.',
    observationGuide: [
      'Set Elapsed Time t equal to 1×, 2×, and 3× Half-Life T₁/₂ and verify remaining fraction drops cleanly to 50%, 25%, and 12.5%.',
    ],
    instructions: [
      'Set Initial Parent Nuclei N₀, Half-Life T₁/₂ (hours/days/yr units), and Elapsed Time t.',
      'Observe parent vs decayed daughter nuclei grid alongside the live exponential decay curve.',
    ],
    modelNotes:
      'Continuous deterministic expectation curve N(t) paired with a deterministic visual lattice sampling of N₀ nuclei for crisp educational clarity.',
    variables: [
      {id: 'n0', label: 'Initial Nuclei N₀', symbol: 'N₀', unit: 'nuclei', min: 100, max: 10000, step: 100, defaultValue: 1000, allowNegative: false, allowZero: false},
      {id: 'halfLife', label: 'Half-Life T₁/₂', symbol: 'T₁/₂', unit: 'days', min: 1, max: 50, step: 0.5, defaultValue: 8, allowNegative: false, allowZero: false, zeroErrorText: 'Half-life T₁/₂ cannot be 0.'},
      {id: 'time', label: 'Elapsed Time t', symbol: 't', unit: 'days', min: 0, max: 100, step: 0.5, defaultValue: 16, allowNegative: false, allowZero: true},
    ],
    presets: [
      {id: 'i131-two', label: 'Iodine-131 (2 Half-Lives = 16d)', values: {n0: 1000, halfLife: 8, time: 16}},
      {id: 'three-half', label: '3 Half-Lives (12.5% left)', values: {n0: 1000, halfLife: 5, time: 15}},
    ],
    guidedSteps: [
      {
        title: 'Two Half-Lives Rule',
        instruction: 'Set N₀ = 1000, T₁/₂ = 8 days, and t = 16 days.',
        expectedObservation: 'Exactly 2 half-lives elapse: N(16) = 250 remaining nuclei (25%), and 750 decayed.',
        presetValues: {n0: 1000, halfLife: 8, time: 16},
      },
    ],
    quiz: [
      {
        id: 'phy13-q1',
        prompt: 'What fraction of a radioactive sample remains undecayed after 3 half-lives?',
        options: ['1/3', '1/6', '1/8', '7/8'],
        correctIndex: 2,
        explanation: 'N / N₀ = (1/2)³ = 1/8 = 12.5%.',
      },
      {
        id: 'phy13-q2',
        prompt: 'Which nucleus sits near the peak of the Binding Energy per Nucleon curve (~8.75 MeV)?',
        options: ['²H', '⁵⁶Fe', '²³⁵U', '⁴He'],
        correctIndex: 1,
        explanation: 'Iron-56 (A ≈ 56) sits near maximum binding energy per nucleon, making both fusion of light nuclei and fission of heavy nuclei exothermic.',
      },
      {
        id: 'phy13-q3',
        prompt: 'Mean life τ is related to half-life T₁/₂ by:',
        options: ['τ = T₁/₂ / 0.693', 'τ = 0.693 · T₁/₂', 'τ = 2 · T₁/₂', 'τ = √T₁/₂'],
        correctIndex: 0,
        explanation: 'Since λ = ln(2)/T₁/₂, mean life τ = 1/λ = T₁/₂ / 0.693 ≈ 1.44 T₁/₂.',
      },
    ],
    relatedIds: ['phy-12-bohr-atom', 'chem-3-kinetics', 'phy-11-photoelectric'],
    compute: (v) => {
      const lambda = Math.LN2 / v.halfLife;
      const tau = 1 / lambda;
      const nRem = v.n0 * Math.exp(-lambda * v.time);
      const nDecayed = v.n0 - nRem;
      const activity = lambda * nRem;

      const chartPoints: {x: number; y: number}[] = [];
      const maxT = Math.max(v.halfLife * 4, v.time * 1.2, 10);
      const stepT = maxT / 24;
      for (let t = 0; t <= maxT + 0.001; t += stepT) {
        chartPoints.push({x: Number(t.toFixed(1)), y: Number((v.n0 * Math.exp(-lambda * t)).toFixed(1))});
      }

      return {
        metrics: [
          {label: 'Remaining N(t)', value: formatNum(nRem, 1), unit: 'nuclei', highlight: true},
          {label: 'Decayed Daughter', value: formatNum(nDecayed, 1), unit: 'nuclei', highlight: true},
          {label: 'Decay Constant λ', value: formatNum(lambda, 4), unit: 'day⁻¹'},
          {label: 'Mean Life τ / Act R', value: `${formatNum(tau, 2)} d | ${formatNum(activity, 2)} /d`},
        ],
        liveFormula: `N(${v.time}) = ${v.n0} · (1/2)^(${formatNum(v.time / v.halfLife, 2)}) = ${formatNum(nRem, 1)}`,
        observationSummary: `After ${formatNum(v.time / v.halfLife, 2)} half-lives, ${formatNum((nRem / v.n0) * 100, 1)}% of original nuclei remain active.`,
        chartPoints,
        chartMeta: {xLabel: 'Time t (days)', yLabel: 'Undecayed Nuclei N(t)'},
      };
    },
  },

  // Ch 14: Semiconductor Electronics
  {
    id: 'phy-14-semiconductor',
    slug: 'pn-junction-logic-gates-simulation',
    path: '/physics/semiconductor-electronics/pn-junction-logic-gates-simulation',
    subjectId: 'physics',
    chapterId: 'phy-14',
    chapterNumber: 14,
    chapterTitle: 'Semiconductor Electronics',
    title: 'p-n Junction Diode I–V, Rectifier & Logic Gates Lab',
    seoTitle: 'PN Junction Diode & Logic Gates Simulation | Class 12 Semiconductors — Quadra 12',
    metaDescription:
      'Interactive Class 12 Semiconductor Electronics workbench. Bias a silicon/germanium p-n diode in forward or reverse bias, inspect depletion width and Shockley I–V curve, or test AND/OR/NAND/NOR/XOR logic gates.',
    keywords: [
      'PN junction diode simulation',
      'forward reverse bias depletion layer Class 12',
      'interactive logic gates truth table simulator',
    ],
    engine: 'physics-semiconductor',
    objective:
      'Compare forward-bias barrier lowering vs reverse-bias depletion widening across a p-n junction and verify Boolean truth tables for universal/basic logic gates.',
    formulas: [
      'I = I₀ · (e^(V / nV_T) − 1)   (Diode Equation, V_knee ≈ 0.7 V Si)',
      'NAND = NOT(A · B)   |   NOR = NOT(A + B)',
    ],
    explanation:
      'In a p-n junction, forward biasing opposes the built-in barrier potential (~0.7 V for Silicon), shrinking the depletion layer so majority carriers diffuse easily once V exceeds the knee voltage. Reverse biasing widens the depletion zone, leaving only tiny microampere minority leakage current. Digital gates combine switching junctions to implement Boolean logic.',
    observationGuide: [
      'Sweep Diode Voltage V_bias from −5 V (wide depletion, ~0 mA) past +0.7 V (narrow depletion, steep exponential current rise).',
      'Toggle Digital Gate Inputs A and B and select AND, OR, NAND, NOR, XOR to verify every truth-table output live.',
    ],
    instructions: [
      'Adjust Bias Voltage V_bias (−10 V to +1.2 V) and Series Limiting Resistor R_s (Ω).',
      'Select Logic Gate Type and toggle digital Inputs A and B (0 or 1) to run the live Boolean tester simultaneously.',
    ],
    modelNotes:
      'Silicon p-n junction Shockley thermal model (V_knee ≈ 0.7 V, room temperature 300 K) protected by limiting resistor R_s.',
    variables: [
      {id: 'vBias', label: 'Bias Voltage V', symbol: 'V', unit: 'V', min: -10, max: 5, step: 0.1, defaultValue: 1.5, allowNegative: true, allowZero: true},
      {id: 'rSeries', label: 'Limiting Resistor R', symbol: 'R', unit: 'Ω', min: 10, max: 1000, step: 10, defaultValue: 100, allowNegative: false, allowZero: false},
      {
        id: 'gateMode',
        label: 'Logic Gate (0=AND, 1=OR, 2=NAND, 3=NOR, 4=XOR)',
        symbol: 'Gate',
        unit: '',
        min: 0,
        max: 4,
        step: 1,
        defaultValue: 2,
        discreteOptions: [
          {value: 0, label: 'AND'},
          {value: 1, label: 'OR'},
          {value: 2, label: 'NAND'},
          {value: 3, label: 'NOR'},
          {value: 4, label: 'XOR'},
        ],
      },
      {
        id: 'inA',
        label: 'Logic Input A',
        symbol: 'A',
        unit: 'bit',
        min: 0,
        max: 1,
        step: 1,
        defaultValue: 1,
        discreteOptions: [
          {value: 0, label: 'A = 0 (LOW)'},
          {value: 1, label: 'A = 1 (HIGH)'},
        ],
      },
      {
        id: 'inB',
        label: 'Logic Input B',
        symbol: 'B',
        unit: 'bit',
        min: 0,
        max: 1,
        step: 1,
        defaultValue: 0,
        discreteOptions: [
          {value: 0, label: 'B = 0 (LOW)'},
          {value: 1, label: 'B = 1 (HIGH)'},
        ],
      },
    ],
    presets: [
      {id: 'fwd-on', label: 'Forward Conducting (+1.5 V)', values: {vBias: 1.5, rSeries: 100, gateMode: 2, inA: 1, inB: 0}},
      {id: 'rev-off', label: 'Reverse Blocked (−5 V)', values: {vBias: -5, rSeries: 100, gateMode: 2, inA: 1, inB: 1}},
      {id: 'below-knee', label: 'Below 0.7 V Knee (+0.4 V)', values: {vBias: 0.4, rSeries: 100, gateMode: 0, inA: 1, inB: 1}},
    ],
    guidedSteps: [
      {
        title: 'Observe Silicon 0.7 V Knee',
        instruction: 'Compare V = +0.4 V vs V = +2.7 V with R = 100 Ω.',
        expectedObservation: 'Below 0.7 V current is tiny; at +2.7 V circuit conducts (2.7 − 0.7)/100 = 20 mA.',
        presetValues: {vBias: 2.7, rSeries: 100, gateMode: 2, inA: 1, inB: 0},
      },
    ],
    quiz: [
      {
        id: 'phy14-q1',
        prompt: 'What happens to the depletion layer width of a p-n junction when reverse biased?',
        options: ['Shrinks to zero', 'Widens significantly', 'Disappears instantaneously', 'Emits visible light always'],
        correctIndex: 1,
        explanation: 'Reverse bias pulls majority carriers away from the junction, widening the uncovered immobile ion depletion region.',
      },
      {
        id: 'phy14-q2',
        prompt: 'Which gates are called universal logic gates because any Boolean function can be built from them?',
        options: ['AND & OR', 'NAND & NOR', 'XOR & NOT', 'OR & NOT'],
        correctIndex: 1,
        explanation: 'Both NAND and NOR individually can realize NOT, AND, OR, and any combinational circuit.',
      },
      {
        id: 'phy14-q3',
        prompt: 'In a full-wave rectifier fed with 50 Hz AC mains, what is the fundamental ripple frequency of the output?',
        options: ['25 Hz', '50 Hz', '100 Hz', '200 Hz'],
        correctIndex: 2,
        explanation: 'Both positive and negative half-cycles appear on the same side of output, doubling pulse rate to 100 Hz.',
      },
    ],
    relatedIds: ['phy-3-ohms-law', 'phy-7-ac-rlc', 'phy-11-photoelectric'],
    compute: (v) => {
      const knee = 0.7;
      let currentMa = 0;
      let depletionUm = 1.0;
      let region = 'Unbiased Equilibrium';
      if (v.vBias >= 0) {
        if (v.vBias < knee) {
          currentMa = 0.05 * (Math.exp(v.vBias * 4) - 1);
          depletionUm = Math.max(0.25, 1.0 - 0.75 * (v.vBias / knee));
          region = 'Forward Bias (Below Knee)';
        } else {
          currentMa = ((v.vBias - knee) / v.rSeries) * 1000;
          depletionUm = 0.18;
          region = 'Forward Conducting';
        }
      } else {
        currentMa = -0.002; // 2 µA reverse saturation
        depletionUm = Math.min(4.5, 1.0 + Math.abs(v.vBias) * 0.35);
        region = 'Reverse Blocking';
      }

      const a = Math.round(v.inA) ? 1 : 0;
      const b = Math.round(v.inB) ? 1 : 0;
      const gMode = Math.round(v.gateMode);
      const gateNames = ['AND', 'OR', 'NAND', 'NOR', 'XOR'];
      const outBit =
        gMode === 0
          ? a & b
          : gMode === 1
            ? a | b
            : gMode === 2
              ? 1 - (a & b)
              : gMode === 3
                ? 1 - (a | b)
                : a ^ b;

      const chartPoints: {x: number; y: number}[] = [];
      for (let volt = -5; volt <= 2.51; volt += 0.25) {
        const iPlot =
          volt < 0 ? -0.02 : volt < knee ? 0.05 * (Math.exp(volt * 4) - 1) : ((volt - knee) / v.rSeries) * 1000;
        chartPoints.push({x: Number(volt.toFixed(2)), y: Number(iPlot.toFixed(2))});
      }

      return {
        metrics: [
          {label: 'Diode Current I', value: formatNum(currentMa, 2), unit: 'mA', highlight: true},
          {label: 'Junction State', value: region},
          {label: 'Depletion Width', value: formatNum(depletionUm, 2), unit: 'µm'},
          {label: `Gate ${gateNames[gMode]}(${a},${b})`, value: `Y = ${outBit}`, highlight: true},
        ],
        liveFormula:
          v.vBias >= knee
            ? `I = (${v.vBias} − 0.7 V) / ${v.rSeries} Ω = ${formatNum(currentMa, 2)} mA  |  ${gateNames[gMode]}(${a},${b})=${outBit}`
            : `${region}: ${formatNum(currentMa, 3)} mA  |  ${gateNames[gMode]}(${a},${b})=${outBit}`,
        observationSummary: `Diode is in ${region} (depletion width ~${formatNum(depletionUm, 2)} µm). Logic gate ${gateNames[gMode]} evaluates inputs (${a}, ${b}) → ${outBit}.`,
        chartPoints,
        chartMeta: {xLabel: 'Diode Bias V (V)', yLabel: 'Current I (mA)'},
      };
    },
  },
];
