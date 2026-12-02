import {SimulationSpec, formatNum} from './types';

const R_GAS_J = 8.314462618; // J/(mol·K)
const FARADAY = 96485.33212; // C/mol
const R_ATM = 0.082057366; // L·atm/(mol·K)

export const CHEMISTRY_SIMULATIONS: SimulationSpec[] = [
  // Ch 1: Solutions
  {
    id: 'chem-1-solutions',
    slug: 'raoults-law-colligative-simulation',
    path: '/chemistry/solutions/raoults-law-colligative-simulation',
    subjectId: 'chemistry',
    chapterId: 'chem-1',
    chapterNumber: 1,
    chapterTitle: 'Solutions',
    title: 'Raoult’s Law, Osmotic Pressure & Colligative Properties Lab',
    seoTitle: 'Raoult Law & Osmotic Pressure Simulation | Class 12 Solutions Lab — Quadra 12',
    metaDescription:
      'Interactive Class 12 Chemistry Solutions simulation. Adjust solute molality, van ’t Hoff factor i, temperature T, and pure vapour pressure p° to compute boiling point elevation, freezing point depression, Raoult vapour lowering, and osmotic pressure.',
    keywords: [
      'Raoults law colligative properties simulation',
      'osmotic pressure boiling point elevation Class 12',
      'solutions molarity molality virtual chemistry lab',
    ],
    engine: 'chem-solutions',
    objective:
      'Quantify how non-volatile solute concentration and van ’t Hoff dissociation factor i alter vapour pressure, boiling/freezing points, and osmotic pressure π = iMRT.',
    formulas: [
      'Δp / p°₁ = X_solute   (Raoult’s Law)',
      'ΔT_b = i · K_b · m   |   ΔT_f = i · K_f · m',
      'Osmotic Pressure Π = i · C · R · T   (atm)',
    ],
    explanation:
      'Adding a non-volatile solute lowers solvent surface escaping tendency, causing vapour pressure to drop proportionally to solute mole fraction (Raoult’s law). Consequently the solution requires a higher temperature to boil (ΔT_b = iK_b m) and a lower temperature to freeze (ΔT_f = iK_f m). Electrolytes like NaCl (i ≈ 2) or CaCl₂ (i ≈ 3) double or triple colligative shifts compared to glucose (i = 1).',
    observationGuide: [
      'Compare Glucose (i = 1) vs CaCl₂ (i = 3) at 1.0 mol/kg: ΔT_f triples from −1.86 °C to −5.58 °C.',
      'Raise Temperature T to 310 K and inspect live semipermeable membrane particle flux driving osmotic pressure Π.',
    ],
    instructions: [
      'Enter Solute Molality / Molarity (mol/kg), van ’t Hoff Factor i (1 for nonelectrolytes, 2 for NaCl, 3 for CaCl₂), Temperature T (K), and Pure Solvent Vapour Pressure p°.',
      'Observe colligative boiling point, freezing point, vapour lowering, and Π = iCRT curve.',
    ],
    modelNotes:
      'Ideal dilute aqueous solution model (K_b = 0.52 K·kg/mol, K_f = 1.86 K·kg/mol, approximate M ≈ m for dilute solutions). Illustrative educational simulation.',
    variables: [
      {id: 'molality', label: 'Solute Concentration m', symbol: 'm', unit: 'mol/kg', min: 0, max: 5, step: 0.1, defaultValue: 1.0, allowNegative: false, allowZero: true},
      {
        id: 'vantHoff',
        label: 'van ’t Hoff Factor i',
        symbol: 'i',
        unit: '',
        min: 1,
        max: 4,
        step: 0.5,
        defaultValue: 2,
        allowNegative: false,
        allowZero: false,
        discreteOptions: [
          {value: 1, label: 'Glucose (i=1)'},
          {value: 2, label: 'NaCl (i=2)'},
          {value: 3, label: 'CaCl₂ (i=3)'},
        ],
      },
      {id: 'tempK', label: 'Temperature T', symbol: 'T', unit: 'K', min: 273, max: 373, step: 1, defaultValue: 298, allowNegative: false, allowZero: false},
      {id: 'p0MmHg', label: 'Pure Solvent p°', symbol: 'p°', unit: 'mmHg', min: 10, max: 760, step: 5, defaultValue: 24, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'nacl-1m', label: '1.0 m NaCl (i=2, 298 K)', values: {molality: 1.0, vantHoff: 2, tempK: 298, p0MmHg: 24}},
      {id: 'glucose-05', label: '0.5 m Glucose (i=1)', values: {molality: 0.5, vantHoff: 1, tempK: 298, p0MmHg: 24}},
      {id: 'antifreeze', label: 'High-Conc Salt (3 m, i=3)', values: {molality: 3.0, vantHoff: 3, tempK: 298, p0MmHg: 24}},
    ],
    guidedSteps: [
      {
        title: 'Compare Electrolyte vs Nonelectrolyte',
        instruction: 'Set m = 1.0 mol/kg at 298 K and switch van ’t Hoff factor from i = 1 (Glucose) to i = 2 (NaCl).',
        expectedObservation: 'Freezing point depression doubles from 1.86 K to 3.72 K and osmotic pressure doubles (~24.45 atm → ~48.91 atm).',
        presetValues: {molality: 1.0, vantHoff: 2, tempK: 298, p0MmHg: 24},
      },
    ],
    quiz: [
      {
        id: 'chem1-q1',
        prompt: 'Which 0.1 M aqueous solution has the highest boiling point (assuming complete dissociation)?',
        options: ['Glucose (i=1)', 'Urea (i=1)', 'NaCl (i=2)', 'K₂SO₄ (i=3)'],
        correctIndex: 3,
        explanation: 'Boiling point elevation ΔT_b = iK_b m; K₂SO₄ yields 3 ions per formula unit (i = 3), highest among choices.',
      },
      {
        id: 'chem1-q2',
        prompt: 'What is the ideal van ’t Hoff factor i for completely dissociated BaCl₂ in dilute water?',
        options: ['1', '2', '3', '4'],
        correctIndex: 2,
        explanation: 'BaCl₂ → Ba²⁺ + 2 Cl⁻ yields 1 + 2 = 3 ions per formula unit.',
      },
      {
        id: 'chem1-q3',
        prompt: 'Two solutions exhibiting the exact same osmotic pressure at a given temperature are called:',
        options: ['Hypertonic', 'Hypotonic', 'Isotonic', 'Azeotropic'],
        correctIndex: 2,
        explanation: 'Isotonic solutions share identical molar effective solute concentration (iC) and zero net osmosis across a membrane.',
      },
    ],
    relatedIds: ['chem-2-galvanic-cell', 'chem-3-kinetics', 'bio-11-population'],
    compute: (v) => {
      const mEff = v.vantHoff * v.molality;
      const nWater = 1000 / 18.015; // moles per kg solvent
      const xSolute = mEff / (mEff + nWater);
      const pSoln = v.p0MmHg * (1 - xSolute);
      const dTb = 0.52 * mEff;
      const dTf = 1.86 * mEff;
      const piAtm = v.vantHoff * v.molality * R_ATM * v.tempK;

      const chartPoints: {x: number; y: number; y2: number}[] = [];
      for (let conc = 0; conc <= 5.01; conc += 0.25) {
        const eff = v.vantHoff * conc;
        chartPoints.push({
          x: Number(conc.toFixed(2)),
          y: Number((100 + 0.52 * eff).toFixed(2)),
          y2: Number((0 - 1.86 * eff).toFixed(2)),
        });
      }

      return {
        metrics: [
          {label: 'Boiling / Freezing Pt', value: `${formatNum(100 + dTb, 2)} °C / ${formatNum(0 - dTf, 2)} °C`, highlight: true},
          {label: 'Osmotic Pressure Π', value: formatNum(piAtm, 2), unit: 'atm', highlight: true},
          {label: 'Solution Vapour P', value: formatNum(pSoln, 2), unit: 'mmHg'},
          {label: 'Solute Mole Fraction', value: formatNum(xSolute, 4)},
        ],
        liveFormula: `ΔT_f = ${v.vantHoff} · 1.86 · ${v.molality} = ${formatNum(dTf, 2)} K  |  Π = ${formatNum(piAtm, 2)} atm`,
        observationSummary: `Effective particle concentration i·m = ${formatNum(mEff, 2)} mol/kg lowers vapour pressure from ${v.p0MmHg} to ${formatNum(pSoln, 2)} mmHg and depresses freezing point to ${formatNum(-dTf, 2)} °C.`,
        chartPoints,
        chartMeta: {xLabel: 'Solute Concentration m (mol/kg)', yLabel: 'Boiling Pt (°C)', y2Label: 'Freezing Pt (°C)'},
      };
    },
  },

  // Ch 2: Electrochemistry (EXACT URL from prompt!)
  {
    id: 'chem-2-galvanic-cell',
    slug: 'galvanic-cell-simulation',
    path: '/chemistry/electrochemistry/galvanic-cell-simulation',
    subjectId: 'chemistry',
    chapterId: 'chem-2',
    chapterNumber: 2,
    chapterTitle: 'Electrochemistry',
    title: 'Daniell Galvanic Cell, Salt Bridge & Nernst Equation Lab',
    seoTitle: 'Electrochemistry Galvanic Cell Simulation | Class 12 Nernst Lab — Quadra 12',
    metaDescription:
      'Interactive Class 12 Electrochemistry Daniell galvanic cell simulator. Adjust Zn²⁺ anode and Cu²⁺ cathode molar concentrations and temperature T to compute non-standard cell potential E_cell via Nernst equation and ΔG.',
    keywords: [
      'electrochemistry virtual lab',
      'galvanic cell simulation Daniell cell',
      'Nernst equation EMF calculator Class 12',
    ],
    engine: 'chem-electrochemistry',
    objective:
      'Inspect electron flow from Anode (Zn) to Cathode (Cu), KCl salt bridge ion migration, and exact Nernst dependence of E_cell on reaction quotient Q = [Zn²⁺]/[Cu²⁺].',
    formulas: [
      'E°_cell = E°_cathode(Cu²⁺/Cu) − E°_anode(Zn²⁺/Zn) = +0.34 − (−0.76) = +1.10 V',
      'E_cell = E°_cell − (RT / nF) · ln([Zn²⁺] / [Cu²⁺])   (n = 2)',
      'ΔG = −n · F · E_cell   (kJ/mol)',
    ],
    explanation:
      'In a Daniell cell (Zn(s) | Zn²⁺(aq) || Cu²⁺(aq) | Cu(s)), zinc oxidizes spontaneously at the anode releasing 2 electrons through the external wire toward the copper cathode where Cu²⁺ reduces to solid Cu. The salt bridge migrates K⁺ and Cl⁻ ions to keep half-cells electrically neutral. Raising [Cu²⁺] pushes reaction forward (raising E_cell above 1.10 V), while raising [Zn²⁺] lowers E_cell.',
    observationGuide: [
      'Set [Zn²⁺] = 1.0 M and [Cu²⁺] = 1.0 M: reaction quotient Q = 1 so ln(Q) = 0 and voltmeter reads standard E°_cell = 1.100 V.',
      'Increase [Zn²⁺] to 2.0 M and lower [Cu²⁺] to 0.02 M (Q = 100): watch Nernst voltage drop by ~0.059 V at 298 K.',
    ],
    instructions: [
      'Enter Anode [Zn²⁺] Concentration (M), Cathode [Cu²⁺] Concentration (M) — both strictly > 0 — and Temperature T (K).',
      'Inspect live electron & salt-bridge ion flow, voltmeter reading E_cell, reaction quotient Q, and ΔG.',
    ],
    modelNotes:
      'Thermodynamic Nernst activity-approximated concentration model for standard Zn/Cu Daniell cell (E° = 1.10 V, n = 2) assuming negligible liquid junction potential.',
    variables: [
      {id: 'znConc', label: 'Anode [Zn²⁺]', symbol: '[Zn²⁺]', unit: 'M', min: 0.01, max: 3.0, step: 0.05, defaultValue: 1.0, allowNegative: false, allowZero: false, zeroErrorText: '[Zn²⁺] cannot be 0 M (ln(Q) requires positive concentration).'},
      {id: 'cuConc', label: 'Cathode [Cu²⁺]', symbol: '[Cu²⁺]', unit: 'M', min: 0.01, max: 3.0, step: 0.05, defaultValue: 1.0, allowNegative: false, allowZero: false, zeroErrorText: '[Cu²⁺] cannot be 0 M (division by zero in Q = [Zn²⁺]/[Cu²⁺]).'},
      {id: 'tempK', label: 'Cell Temperature T', symbol: 'T', unit: 'K', min: 273, max: 350, step: 1, defaultValue: 298, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'standard', label: 'Standard State (1M / 1M = 1.10 V)', values: {znConc: 1.0, cuConc: 1.0, tempK: 298}},
      {id: 'high-cu', label: 'Boosted Cathode (Q = 0.01)', values: {znConc: 0.02, cuConc: 2.0, tempK: 298}},
      {id: 'depleted', label: 'Nearing Equilibrium (Q = 100)', values: {znConc: 2.0, cuConc: 0.02, tempK: 298}},
    ],
    guidedSteps: [
      {
        title: 'Standard 1 M Calibration',
        instruction: 'Set [Zn²⁺] = 1.0 M, [Cu²⁺] = 1.0 M at T = 298 K.',
        expectedObservation: 'Q = 1, ln(Q) = 0, so E_cell equals exact E°_cell = 1.100 V and ΔG° = −212.27 kJ/mol.',
        presetValues: {znConc: 1.0, cuConc: 1.0, tempK: 298},
      },
    ],
    quiz: [
      {
        id: 'chem2-q1',
        prompt: 'In the Daniell cell Zn | Zn²⁺ || Cu²⁺ | Cu, electrons flow through the external wire from:',
        options: ['Copper to Zinc', 'Zinc anode to Copper cathode', 'Salt bridge to Copper', 'Electrolyte to Voltmeter'],
        correctIndex: 1,
        explanation: 'Oxidation (Zn → Zn²⁺ + 2e⁻) supplies electrons at the Zinc anode, flowing externally toward Copper cathode.',
      },
      {
        id: 'chem2-q2',
        prompt: 'When [Zn²⁺] = 1 M and [Cu²⁺] = 0.01 M at 298 K in a Daniell cell (E° = 1.10 V), what is E_cell?',
        options: ['1.159 V', '1.100 V', '1.041 V', '0.982 V'],
        correctIndex: 2,
        explanation: 'E = 1.10 − (0.0591/2)·log₁₀(1/0.01) = 1.10 − 0.02955×2 ≈ 1.041 V.',
      },
      {
        id: 'chem2-q3',
        prompt: 'The primary function of a salt bridge in a galvanic cell is to:',
        options: ['Supply extra electrons', 'Maintain electrical neutrality and complete the internal circuit', 'Prevent temperature change', 'Catalyze reduction'],
        correctIndex: 1,
        explanation: 'Salt bridge ions migrate into the two half-cells to prevent charge buildup while completing the ionic loop.',
      },
    ],
    relatedIds: ['chem-1-solutions', 'chem-3-kinetics', 'phy-3-ohms-law'],
    compute: (v) => {
      const e0 = 1.1; // V
      const n = 2;
      const q = v.znConc / v.cuConc;
      const eCell = e0 - ((R_GAS_J * v.tempK) / (n * FARADAY)) * Math.log(q);
      const deltaGKj = -(n * FARADAY * eCell) / 1000;

      const chartPoints: {x: number; y: number}[] = [];
      for (let logQ = -3; logQ <= 3.01; logQ += 0.5) {
        const qVal = Math.pow(10, logQ);
        const eVal = e0 - ((R_GAS_J * v.tempK) / (n * FARADAY)) * Math.log(qVal);
        chartPoints.push({x: Number(logQ.toFixed(1)), y: Number(eVal.toFixed(3))});
      }

      return {
        metrics: [
          {label: 'Cell Potential E_cell', value: formatNum(eCell, 3), unit: 'V', highlight: true},
          {label: 'Reaction Quotient Q', value: formatNum(q, 3), highlight: true},
          {label: 'Gibbs Free Energy ΔG', value: formatNum(deltaGKj, 2), unit: 'kJ/mol'},
          {label: 'Spontaneity', value: eCell > 0 ? 'Spontaneous (ΔG < 0)' : 'Non-spontaneous'},
        ],
        liveFormula: `E = 1.10 − (RT / 2F) · ln(${formatNum(q, 3)}) = ${formatNum(eCell, 3)} V`,
        observationSummary: `With [Zn²⁺] = ${v.znConc} M and [Cu²⁺] = ${v.cuConc} M at ${v.tempK} K, Q = ${formatNum(q, 2)} yields ${formatNum(eCell, 3)} V.`,
        chartPoints,
        chartMeta: {xLabel: 'log₁₀(Q = [Zn²⁺]/[Cu²⁺])', yLabel: 'Cell EMF E_cell (V)'},
      };
    },
  },

  // Ch 3: Chemical Kinetics (EXACT URL from prompt!)
  {
    id: 'chem-3-kinetics',
    slug: 'reaction-rate-simulation',
    path: '/chemistry/chemical-kinetics/reaction-rate-simulation',
    subjectId: 'chemistry',
    chapterId: 'chem-3',
    chapterNumber: 3,
    chapterTitle: 'Chemical Kinetics',
    title: 'Reaction Rate, First/Zero Order Decay & Arrhenius Lab',
    seoTitle: 'Chemical Kinetics Reaction Rate Simulation | Class 12 Arrhenius Lab — Quadra 12',
    metaDescription:
      'Interactive Class 12 Chemical Kinetics simulator. Vary reactant concentration [R]₀, activation energy Ea, temperature T, and rate constant A to inspect reaction order kinetics, half-life t₁/₂, and Arrhenius rate profile.',
    keywords: [
      'chemical kinetics simulation',
      'reaction rate Arrhenius equation simulator',
      'first order half life integrated rate law Class 12',
    ],
    engine: 'chem-kinetics',
    objective:
      'Visualize how activation energy Ea and temperature T control rate constant k = A·e^(−Ea/RT), and contrast zero-order vs first-order concentration-time profiles.',
    formulas: [
      'Arrhenius: k = A · e^(−E_a / RT)',
      '1st Order: [R](t) = [R]₀ · e^(−kt)   |   t₁/₂ = 0.693 / k',
      'Zero Order: [R](t) = max(0, [R]₀ − kt)   |   t₁/₂ = [R]₀ / (2k)',
    ],
    explanation:
      'Reactions proceed faster when temperature rises or a catalyst lowers activation energy E_a, exponentially boosting the fraction of molecules surmounting the energy barrier. In a first-order reaction, half-life t₁/₂ = 0.693/k is strictly constant and independent of initial concentration [R]₀, whereas in zero-order kinetics t₁/₂ scales linearly with [R]₀.',
    observationGuide: [
      'Raise Temperature from 300 K to 310 K (~10 K rise) at E_a = 55 kJ/mol and observe rate constant k roughly double.',
      'Lower E_a from 65 kJ/mol to 45 kJ/mol (simulating a positive catalyst): speed spikes dramatically while ΔH remains unchanged.',
    ],
    instructions: [
      'Select Reaction Order (First Order n=1 or Zero Order n=0).',
      'Adjust Activation Energy E_a (kJ/mol), Temperature T (K), Initial Concentration [R]₀ (M), and Elapsed Time t (s).',
    ],
    modelNotes:
      'Arrhenius collision frequency fixed to pre-exponential factor A = 1.0 × 10⁸ s⁻¹ (1st order) / mol·L⁻¹·s⁻¹ (0th order) for clean observable classroom timescales.',
    variables: [
      {
        id: 'order',
        label: 'Reaction Order n',
        symbol: 'Order',
        unit: '',
        min: 0,
        max: 1,
        step: 1,
        defaultValue: 1,
        discreteOptions: [
          {value: 1, label: '1st Order (n=1)'},
          {value: 0, label: 'Zero Order (n=0)'},
        ],
      },
      {id: 'eaKj', label: 'Activation Energy Eₐ', symbol: 'Eₐ', unit: 'kJ/mol', min: 35, max: 90, step: 1, defaultValue: 55, allowNegative: false, allowZero: true},
      {id: 'tempK', label: 'Temperature T', symbol: 'T', unit: 'K', min: 250, max: 450, step: 5, defaultValue: 310, allowNegative: false, allowZero: false},
      {id: 'r0', label: 'Initial [R]₀', symbol: '[R]₀', unit: 'M', min: 0.2, max: 4.0, step: 0.1, defaultValue: 2.0, allowNegative: false, allowZero: false},
      {id: 'timeS', label: 'Observation Time t', symbol: 't', unit: 's', min: 0, max: 120, step: 2, defaultValue: 20, allowNegative: false, allowZero: true},
    ],
    presets: [
      {id: 'uncatalyzed', label: '1st Order (Eₐ=55 kJ, 310 K)', values: {order: 1, eaKj: 55, tempK: 310, r0: 2.0, timeS: 20}},
      {id: 'catalyzed', label: 'Catalyzed Fast (Eₐ=45 kJ)', values: {order: 1, eaKj: 45, tempK: 310, r0: 2.0, timeS: 20}},
      {id: 'zero-order', label: 'Zero Order Linear Decay', values: {order: 0, eaKj: 56, tempK: 310, r0: 2.0, timeS: 20}},
    ],
    guidedSteps: [
      {
        title: 'Observe Catalysis Effect',
        instruction: 'Lower Activation Energy Eₐ from 55 kJ/mol to 45 kJ/mol at T = 310 K.',
        expectedObservation: 'Rate constant k leaps nearly 48×, compressing half-life t₁/₂ sharply.',
        presetValues: {order: 1, eaKj: 45, tempK: 310, r0: 2.0, timeS: 20},
      },
    ],
    quiz: [
      {
        id: 'chem3-q1',
        prompt: 'For which order of reaction is the half-life t₁/₂ completely independent of initial concentration [R]₀?',
        options: ['Zero order', 'First order', 'Second order', 'All orders'],
        correctIndex: 1,
        explanation: 'First-order half-life is t₁/₂ = 0.693 / k, which contains no [R]₀ term.',
      },
      {
        id: 'chem3-q2',
        prompt: 'How does adding a catalyst increase reaction rate?',
        options: ['Increases ΔH', 'Provides an alternate pathway with lower activation energy Eₐ', 'Raises reaction temperature', 'Shifts equilibrium constant Kc'],
        correctIndex: 1,
        explanation: 'Catalysts lower activation barrier Eₐ, allowing a larger fraction of colliding molecules to react without changing enthalpy ΔH.',
      },
      {
        id: 'chem3-q3',
        prompt: 'In the Arrhenius plot ln k vs 1/T, the slope of the straight line equals:',
        options: ['+Eₐ / R', '−Eₐ / R', '−R / Eₐ', 'ln A'],
        correctIndex: 1,
        explanation: 'Taking ln of k = A e^(−Eₐ/RT) gives ln k = (−Eₐ/R)(1/T) + ln A.',
      },
    ],
    relatedIds: ['chem-1-solutions', 'chem-2-galvanic-cell', 'phy-13-nuclei'],
    compute: (v) => {
      const A = 1e8;
      const k = A * Math.exp(-(v.eaKj * 1000) / (R_GAS_J * v.tempK));
      const isFirst = Math.round(v.order) === 1;
      const concAtT = isFirst
        ? v.r0 * Math.exp(-k * v.timeS)
        : Math.max(0, v.r0 - k * v.timeS);
      const tHalf = isFirst ? Math.LN2 / k : v.r0 / (2 * k);
      const instRate = isFirst ? k * concAtT : concAtT > 0 ? k : 0;

      const chartPoints: {x: number; y: number}[] = [];
      const maxPlotT = Math.min(180, Math.max(40, v.timeS * 1.5));
      const step = maxPlotT / 24;
      for (let t = 0; t <= maxPlotT + 0.001; t += step) {
        const y = isFirst ? v.r0 * Math.exp(-k * t) : Math.max(0, v.r0 - k * t);
        chartPoints.push({x: Number(t.toFixed(1)), y: Number(y.toFixed(3))});
      }

      return {
        metrics: [
          {label: 'Rate Constant k', value: formatNum(k, 4), unit: isFirst ? 's⁻¹' : 'M·s⁻¹', highlight: true},
          {label: 'Remaining [R](t)', value: formatNum(concAtT, 3), unit: 'M', highlight: true},
          {label: 'Half-Life t₁/₂', value: formatNum(tHalf, 2), unit: 's'},
          {label: 'Instantaneous Rate', value: formatNum(instRate, 4), unit: 'M·s⁻¹'},
        ],
        liveFormula: isFirst
          ? `[R](${v.timeS}) = ${v.r0} · e^(−${formatNum(k, 4)}·${v.timeS}) = ${formatNum(concAtT, 3)} M`
          : `[R](${v.timeS}) = max(0, ${v.r0} − ${formatNum(k, 4)}·${v.timeS}) = ${formatNum(concAtT, 3)} M`,
        observationSummary: `${isFirst ? 'First-order' : 'Zero-order'} kinetics at ${v.tempK} K and Eₐ = ${v.eaKj} kJ/mol gives half-life ${formatNum(tHalf, 2)} s.`,
        chartPoints,
        chartMeta: {xLabel: 'Time t (s)', yLabel: 'Concentration [R] (M)'},
      };
    },
  },

  // Ch 4: d- and f-Block Elements
  {
    id: 'chem-4-d-f-block',
    slug: 'transition-metal-magnetic-moment-simulation',
    path: '/chemistry/d-and-f-block-elements/transition-metal-magnetic-moment-simulation',
    subjectId: 'chemistry',
    chapterId: 'chem-4',
    chapterNumber: 4,
    chapterTitle: 'The d- and f-Block Elements',
    title: '3d Transition Ion Electron Configuration & Spin Magnetic Lab',
    seoTitle: 'd & f Block Electronic Configuration & Magnetic Moment Lab — Quadra 12',
    metaDescription:
      'Interactive Class 12 d- and f-Block Elements visualizer. Select atomic number Z (21 Sc to 30 Zn) and oxidation state n+ to inspect 3d electron orbital box filling, unpaired electrons n, and spin-only magnetic moment μ = √(n(n+2)) BM.',
    keywords: [
      'd and f block elements electronic configuration simulator',
      'spin only magnetic moment calculator transition metals',
      '3d series colour unpaired electrons Class 12',
    ],
    engine: 'chem-d-f-block',
    objective:
      'Determine 3d^x electron occupancy across 3d transition cations (Sc to Zn), count unpaired electrons n, and predict colour vs spin-only magnetic moment.',
    formulas: [
      'Valence 3d count = (Z − 18) − Oxidation State',
      'Spin-Only Magnetic Moment μ = √(n · (n + 2))   (Bohr Magnetons, BM)',
    ],
    explanation:
      'First-row transition elements (Z = 21 to 30) lose 4s electrons first before 3d electrons upon ionization. Unpaired d-electrons allow d–d electronic transitions in ligand fields (producing aqueous colour) and paramagnetic attraction measured by μ = √(n(n+2)) BM. Completely empty (d⁰ like Sc³⁺, Ti⁴⁺) or full (d¹⁰ like Cu⁺, Zn²⁺) ions have n = 0 and are colourless and diamagnetic.',
    observationGuide: [
      'Select Mn²⁺ (Z = 25, ox = +2): 3d⁵ half-filled subshell yields maximum 5 unpaired electrons and μ = √35 = 5.92 BM.',
      'Select Zn²⁺ (Z = 30, ox = +2): 3d¹⁰ full subshell yields 0 unpaired electrons, μ = 0 BM (diamagnetic, colourless).',
    ],
    instructions: [
      'Pick 3d Transition Element Atomic Number Z (21 Sc through 30 Zn) and Ion Oxidation State (+1 to +4).',
      'Inspect live Hund-rule 5-box 3d orbital spins, aqueous colour hint, and magnetic moment μ.',
    ],
    modelNotes:
      'High-spin aqueous hexa-aquo Hund-rule configuration model for 3d series cations (where valid valence electrons remain ≥ 0).',
    variables: [
      {
        id: 'atomicZ',
        label: 'Atomic Number Z (Sc=21..Zn=30)',
        symbol: 'Z',
        unit: '',
        min: 21,
        max: 30,
        step: 1,
        defaultValue: 25,
        discreteOptions: [
          {value: 22, label: 'Ti (22)'},
          {value: 24, label: 'Cr (24)'},
          {value: 25, label: 'Mn (25)'},
          {value: 26, label: 'Fe (26)'},
          {value: 29, label: 'Cu (29)'},
          {value: 30, label: 'Zn (30)'},
        ],
      },
      {id: 'oxState', label: 'Oxidation State (+n)', symbol: 'Ox+', unit: '+', min: 1, max: 4, step: 1, defaultValue: 2, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'mn2', label: 'Mn²⁺ (3d⁵ Max Spin)', values: {atomicZ: 25, oxState: 2}},
      {id: 'fe3', label: 'Fe³⁺ (3d⁵ Half-Filled)', values: {atomicZ: 26, oxState: 3}},
      {id: 'cu2', label: 'Cu²⁺ (3d⁹ Blue)', values: {atomicZ: 29, oxState: 2}},
      {id: 'zn2', label: 'Zn²⁺ (3d¹⁰ Diamagnetic)', values: {atomicZ: 30, oxState: 2}},
    ],
    guidedSteps: [
      {
        title: 'Maximum Paramagnetism (Mn²⁺)',
        instruction: 'Select Z = 25 (Manganese) with Oxidation State +2.',
        expectedObservation: '3d⁵ configuration fills all five d-orbitals singly → n = 5 unpaired electrons → μ = 5.92 BM.',
        presetValues: {atomicZ: 25, oxState: 2},
      },
    ],
    quiz: [
      {
        id: 'chem4-q1',
        prompt: 'What is the spin-only magnetic moment of Fe²⁺ (Z = 26, 3d⁶)?',
        options: ['3.87 BM', '4.90 BM', '5.92 BM', '0 BM'],
        correctIndex: 1,
        explanation: 'Fe²⁺ (3d⁶) has 4 unpaired electrons, so μ = √(4 × 6) = √24 ≈ 4.90 BM.',
      },
      {
        id: 'chem4-q2',
        prompt: 'Which ion is colourless and diamagnetic in aqueous solution?',
        options: ['Ti³⁺', 'Cu²⁺', 'Zn²⁺', 'Cr³⁺'],
        correctIndex: 2,
        explanation: 'Zn²⁺ has 3d¹⁰ (zero unpaired electrons), so no d–d transition or paramagnetism occurs.',
      },
      {
        id: 'chem4-q3',
        prompt: 'Steady decrease in atomic radii across the lanthanoid series (La to Lu) is called:',
        options: ['Inductive effect', 'Lanthanoid contraction', 'Jahn-Teller effect', 'Inert pair effect'],
        correctIndex: 1,
        explanation: 'Poor shielding by 4f electrons causes increasing effective nuclear charge, steadily shrinking radii.',
      },
    ],
    relatedIds: ['chem-5-coordination', 'phy-5-magnetism', 'chem-2-galvanic-cell'],
    compute: (v) => {
      const names = ['', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn'];
      const zInt = Math.round(v.atomicZ);
      const oxInt = Math.round(v.oxState);
      const sym = names[zInt - 20] || 'M';
      const valenceTotal = zInt - 18;
      const dElectrons = Math.max(0, Math.min(10, valenceTotal - oxInt));
      const unpaired = dElectrons <= 5 ? dElectrons : 10 - dElectrons;
      const mu = Math.sqrt(unpaired * (unpaired + 2));

      const chartPoints: {x: number; y: number}[] = [];
      for (let z = 21; z <= 30; z++) {
        const d = Math.max(0, Math.min(10, z - 18 - oxInt));
        const u = d <= 5 ? d : 10 - d;
        chartPoints.push({x: z, y: Number(Math.sqrt(u * (u + 2)).toFixed(2))});
      }

      const colorStatus =
        dElectrons === 0 || dElectrons === 10
          ? 'Colourless (No d–d transition)'
          : 'Coloured (d–d visible absorption)';

      return {
        metrics: [
          {label: 'Ion Configuration', value: `${sym}${oxInt}+ : [Ar] 3d^${dElectrons}`, highlight: true},
          {label: 'Unpaired Electrons n', value: String(unpaired), highlight: true},
          {label: 'Magnetic Moment μ', value: formatNum(mu, 2), unit: 'BM'},
          {label: 'Aqueous Optical / Mag', value: `${colorStatus.split(' ')[0]} · ${unpaired > 0 ? 'Paramagnetic' : 'Diamagnetic'}`},
        ],
        liveFormula: `μ = √(${unpaired}·(${unpaired} + 2)) = √${unpaired * (unpaired + 2)} = ${formatNum(mu, 2)} BM`,
        observationSummary: `${sym}${oxInt}+ has ${dElectrons} electrons in 3d orbitals (${unpaired} unpaired), giving ${formatNum(mu, 2)} BM and ${colorStatus.toLowerCase()}.`,
        chartPoints,
        chartMeta: {xLabel: `Atomic Number Z (Ox +${oxInt})`, yLabel: 'Spin Magnetic Moment μ (BM)'},
      };
    },
  },

  // Ch 5: Coordination Compounds
  {
    id: 'chem-5-coordination',
    slug: 'crystal-field-splitting-coordination-simulation',
    path: '/chemistry/coordination-compounds/crystal-field-splitting-coordination-simulation',
    subjectId: 'chemistry',
    chapterId: 'chem-5',
    chapterNumber: 5,
    chapterTitle: 'Coordination Compounds',
    title: 'Crystal Field Splitting (Δ₀), Spectrochemical Series & CFSE Lab',
    seoTitle: 'Coordination Compounds & Crystal Field Splitting Simulation — Quadra 12',
    metaDescription:
      'Interactive Class 12 Coordination Compounds simulator. Choose central d-electron count (d¹–d⁹) and ligand strength Δ₀ vs pairing energy P to compare high-spin vs low-spin octahedral orbital filling, CFSE, and geometry.',
    keywords: [
      'coordination compounds crystal field splitting simulation',
      'CFSE high spin low spin octahedral Class 12',
      'spectrochemical series ligand simulator',
    ],
    engine: 'chem-coordination',
    objective:
      'Compare octahedral splitting into t₂g (lower −0.4Δ₀) and e_g (upper +0.6Δ₀) orbitals, high-spin vs low-spin electron pairing when Δ₀ > P, and Crystal Field Stabilization Energy.',
    formulas: [
      'CFSE = (−0.4 · n_t2g + 0.6 · n_eg) Δ₀   (+ pairing corrections)',
      'Weak Ligand (Δ₀ < P) → High Spin   |   Strong Ligand (Δ₀ > P) → Low Spin',
    ],
    explanation:
      'In an octahedral [ML₆] complex, ligand lone pairs repel the d_z² and d_x²−y² (e_g) orbitals more than t₂g (d_xy, d_yz, d_xz) orbitals, splitting energy by Δ₀. Strong-field ligands like CN⁻ or CO induce large Δ₀ (> pairing energy P), forcing d⁴–d⁷ electrons to pair inside t₂g (low-spin, fewer unpaired spins), whereas weak-field ligands like F⁻ or H₂O keep high-spin configurations.',
    observationGuide: [
      'Set d-electrons = 6 (e.g. Fe²⁺ or Co³⁺) and switch ligand from H₂O (weak, Δ₀ < P) to CN⁻ (strong, Δ₀ > P): unpaired spins drop from 4 to 0 (diamagnetic!).',
    ],
    instructions: [
      'Choose Metal d-Electron Count (d¹ to d⁹), Ligand Field Δ₀ (kJ/mol), and Pairing Energy P (kJ/mol).',
      'Inspect live t₂g / e_g electron spin boxes, high/low-spin classification, CFSE, and magnetic moment.',
    ],
    modelNotes:
      'Ideal Oh octahedral crystal field model with Δ_t ≈ (4/9)Δ₀ comparison reference.',
    variables: [
      {id: 'dCount', label: 'Metal d-Electrons', symbol: 'dⁿ', unit: 'e⁻', min: 1, max: 9, step: 1, defaultValue: 6, allowNegative: false, allowZero: false},
      {
        id: 'delta0Kj',
        label: 'Splitting Energy Δ₀',
        symbol: 'Δ₀',
        unit: 'kJ/mol',
        min: 90,
        max: 420,
        step: 10,
        defaultValue: 130,
        allowNegative: false,
        allowZero: false,
        discreteOptions: [
          {value: 110, label: 'Weak (I⁻/Cl⁻ ~110)'},
          {value: 145, label: 'Mid (H₂O ~145)'},
          {value: 270, label: 'Strong (NH₃ ~270)'},
          {value: 380, label: 'Very Strong (CN⁻ ~380)'},
        ],
      },
      {id: 'pairingKj', label: 'Pairing Energy P', symbol: 'P', unit: 'kJ/mol', min: 150, max: 300, step: 10, defaultValue: 210, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'fe-h2o', label: '[Fe(H₂O)₆]²⁺ High-Spin d⁶', values: {dCount: 6, delta0Kj: 130, pairingKj: 210}},
      {id: 'fe-cn', label: '[Fe(CN)₆]⁴⁻ Low-Spin d⁶', values: {dCount: 6, delta0Kj: 380, pairingKj: 210}},
      {id: 'cr-nh3', label: 'd³ Unambiguous (Cr³⁺)', values: {dCount: 3, delta0Kj: 240, pairingKj: 210}},
    ],
    guidedSteps: [
      {
        title: 'Observe High-Spin vs Low-Spin Flip in d⁶',
        instruction: 'Keep dⁿ = 6 and P = 210 kJ/mol, then raise Δ₀ from 130 to 380 kJ/mol.',
        expectedObservation: 't₂g⁴ e_g² (n=4 unpaired, paramagnetic) flips to t₂g⁶ e_g⁰ (n=0 unpaired, diamagnetic, −2.4 Δ₀ CFSE).',
        presetValues: {dCount: 6, delta0Kj: 380, pairingKj: 210},
      },
    ],
    quiz: [
      {
        id: 'chem5-q1',
        prompt: 'In an octahedral complex with d⁶ configuration and strong-field ligand (Δ₀ > P), the configuration is:',
        options: ['t₂g⁴ e_g²', 't₂g⁶ e_g⁰', 't₂g³ e_g³', 'e⁴ t₂²'],
        correctIndex: 1,
        explanation: 'When Δ₀ > P, all 6 electrons pair inside the lower-energy t₂g orbitals before occupying e_g.',
      },
      {
        id: 'chem5-q2',
        prompt: 'Which set orders ligands in increasing field strength (Spectrochemical Series)?',
        options: ['CN⁻ < H₂O < Cl⁻', 'Cl⁻ < H₂O < NH₃ < CN⁻', 'NH₃ < F⁻ < CO', 'H₂O < I⁻ < CO'],
        correctIndex: 1,
        explanation: 'Halide ligands are weak-field, water/ammonia are intermediate, and CN⁻/CO are strong-field π-acceptors.',
      },
      {
        id: 'chem5-q3',
        prompt: 'What is the tetrahedral crystal field splitting Δ_t relative to octahedral Δ₀ (same metal & ligands)?',
        options: ['Δ_t = 9/4 Δ₀', 'Δ_t = 4/9 Δ₀', 'Δ_t = 2 Δ₀', 'Δ_t = Δ₀'],
        correctIndex: 1,
        explanation: 'Four ligands interacting non-coaxially produce only Δ_t ≈ (4/9) Δ₀.',
      },
    ],
    relatedIds: ['chem-4-d-f-block', 'phy-12-bohr-atom', 'chem-2-galvanic-cell'],
    compute: (v) => {
      const d = Math.round(v.dCount);
      const isStrong = v.delta0Kj > v.pairingKj;
      let t2g = 0;
      let eg = 0;
      if (d <= 3) {
        t2g = d;
        eg = 0;
      } else if (d <= 7) {
        if (isStrong) {
          t2g = Math.min(6, d);
          eg = Math.max(0, d - 6);
        } else {
          eg = Math.min(2, d - 3);
          t2g = d - eg;
        }
      } else {
        t2g = 6;
        eg = d - 6;
      }
      const unpaired = (t2g <= 3 ? t2g : 6 - t2g) + (eg <= 2 ? eg : 4 - eg);
      const cfseFactor = -0.4 * t2g + 0.6 * eg;
      const cfseKj = cfseFactor * v.delta0Kj;
      const mu = Math.sqrt(unpaired * (unpaired + 2));

      const chartPoints: {x: number; y: number}[] = [];
      for (let e = 1; e <= 9; e++) {
        let t = e <= 3 ? e : e <= 7 ? (isStrong ? Math.min(6, e) : e - Math.min(2, e - 3)) : 6;
        let g = e - t;
        chartPoints.push({x: e, y: Number((Math.abs(-0.4 * t + 0.6 * g) * v.delta0Kj).toFixed(1))});
      }

      return {
        metrics: [
          {label: 'Configuration', value: `t₂g^${t2g} e_g^${eg}`, highlight: true},
          {label: 'Spin Regime', value: d >= 4 && d <= 7 ? (isStrong ? 'Low Spin (Δ₀ > P)' : 'High Spin (Δ₀ < P)') : 'Single Possible Spin', highlight: true},
          {label: 'CFSE Magnitude', value: `${formatNum(cfseFactor, 2)} Δ₀ (${formatNum(cfseKj, 1)} kJ/mol)`},
          {label: 'Unpaired / μ', value: `${unpaired} e⁻ | ${formatNum(mu, 2)} BM`},
        ],
        liveFormula: `CFSE = (−0.4·${t2g} + 0.6·${eg})·Δ₀ = ${formatNum(cfseFactor, 2)}·Δ₀`,
        observationSummary: `d^${d} complex with Δ₀=${v.delta0Kj} vs P=${v.pairingKj} kJ/mol populates t₂g^${t2g} e_g^${eg} (${unpaired} unpaired electrons, μ = ${formatNum(mu, 2)} BM).`,
        chartPoints,
        chartMeta: {xLabel: 'Metal d-Electron Count n', yLabel: '|CFSE| Stabilization (kJ/mol)'},
      };
    },
  },

  // Ch 6: Haloalkanes and Haloarenes
  {
    id: 'chem-6-sn1-sn2',
    slug: 'sn1-sn2-nucleophilic-substitution-simulation',
    path: '/chemistry/haloalkanes-and-haloarenes/sn1-sn2-nucleophilic-substitution-simulation',
    subjectId: 'chemistry',
    chapterId: 'chem-6',
    chapterNumber: 6,
    chapterTitle: 'Haloalkanes and Haloarenes',
    title: 'S_N1 vs S_N2 Mechanism, Stereochemistry & Rate Law Lab',
    seoTitle: 'SN1 vs SN2 Reaction Mechanism Simulation | Class 12 Haloalkanes — Quadra 12',
    metaDescription:
      'Interactive Class 12 Haloalkanes & Haloarenes simulator comparing SN1 (carbocation racemization) and SN2 (concerted Walden inversion). Adjust substrate degree (1°/2°/3°), [R–X], and nucleophile [Nu⁻] concentration.',
    keywords: [
      'SN1 vs SN2 mechanism simulation',
      'haloalkanes nucleophilic substitution virtual lab',
      'Walden inversion racemization Class 12 chemistry',
    ],
    engine: 'chem-sn1-sn2',
    objective:
      'Contrast one-step concerted S_N2 inversion (rate = k[RX][Nu⁻]) vs two-step S_N1 carbocation racemization (rate = k[RX]) across primary, secondary, and tertiary haloalkanes.',
    formulas: [
      'S_N2 (2nd Order): Rate = k₂ · [R–X] · [Nu⁻]   (100% Stereochemical Inversion)',
      'S_N1 (1st Order): Rate = k₁ · [R–X]   (Carbocation → Racemic Mixture)',
    ],
    explanation:
      'In S_N2 reactions (favoured by methyl/1° substrates in polar aprotic solvents), the nucleophile attacks cleanly from the backside 180° opposite the halide leaving group through a pentacoordinate transition state, inverting configuration. Tertiary (3°) substrates block backside attack sterically and instead stabilize a planar carbocation in polar protic media via two-step S_N1, yielding racemization.',
    observationGuide: [
      'Select Methyl/1° Substrate (degree=1) and double [Nu⁻]: reaction rate doubles cleanly (S_N2 bimolecular kinetics).',
      'Switch to 3° Substrate (degree=3) and change [Nu⁻]: S_N1 rate depends ONLY on [R–X] because the rate-determining ionization step excludes Nu⁻.',
    ],
    instructions: [
      'Choose Substrate Degree (1° Primary, 2° Secondary, 3° Tertiary), Solvent Polarity, Substrate [R–X] (M), and Nucleophile [Nu⁻] (M).',
      'Observe energy profile (1 peak vs 2 peaks with carbocation valley), stereochemistry outcome, and live rate.',
    ],
    modelNotes:
      'Qualitative & kinetic rate-law conceptual model illustrating reactivity ratios for bromoalkanes in nucleophilic substitution.',
    variables: [
      {
        id: 'degree',
        label: 'Substrate Substitution',
        symbol: 'Deg',
        unit: '°',
        min: 1,
        max: 3,
        step: 1,
        defaultValue: 1,
        discreteOptions: [
          {value: 1, label: '1° Primary (CH₃CH₂Br)'},
          {value: 2, label: '2° Secondary (i-PrBr)'},
          {value: 3, label: '3° Tertiary (t-BuBr)'},
        ],
      },
      {id: 'rxConc', label: 'Substrate [R–X]', symbol: '[R–X]', unit: 'M', min: 0.1, max: 3.0, step: 0.1, defaultValue: 1.0, allowNegative: false, allowZero: true},
      {id: 'nuConc', label: 'Nucleophile [Nu⁻]', symbol: '[Nu⁻]', unit: 'M', min: 0.1, max: 3.0, step: 0.1, defaultValue: 1.0, allowNegative: false, allowZero: true},
    ],
    presets: [
      {id: 'sn2-1deg', label: 'Classic S_N2 (1° Primary)', values: {degree: 1, rxConc: 1.0, nuConc: 1.5}},
      {id: 'sn1-3deg', label: 'Classic S_N1 (3° Tertiary)', values: {degree: 3, rxConc: 1.5, nuConc: 0.5}},
    ],
    guidedSteps: [
      {
        title: 'Test Bimolecular vs Unimolecular Sensitivity',
        instruction: 'Select 3° Tertiary substrate and vary [Nu⁻] from 0.5 M to 2.5 M.',
        expectedObservation: 'Because S_N1 is rate-limited by C–Br ionization alone, changing [Nu⁻] leaves the S_N1 rate constant.',
        presetValues: {degree: 3, rxConc: 1.0, nuConc: 2.5},
      },
    ],
    quiz: [
      {
        id: 'chem6-q1',
        prompt: 'Which alkyl halide undergoes S_N2 substitution fastest?',
        options: ['CH₃–Br', 'CH₃CH₂–Br', '(CH₃)₂CH–Br', '(CH₃)₃C–Br'],
        correctIndex: 0,
        explanation: 'Least steric hindrance around carbon allows fastest backside nucleophilic attack in CH₃–Br.',
      },
      {
        id: 'chem6-q2',
        prompt: 'An optically active 3° alkyl halide undergoing pure S_N1 hydrolysis produces predominantly:',
        options: ['Complete retention', 'Complete inversion', 'Racemic mixture (~50:50)', 'Meso compound'],
        correctIndex: 2,
        explanation: 'The sp² planar carbocation intermediate is attacked almost equally from either face, giving racemization.',
      },
      {
        id: 'chem6-q3',
        prompt: 'Chlorobenzene is much less reactive toward nucleophilic substitution than chloroethane mainly due to:',
        options: ['Lower boiling point', 'Partial double-bond character of C–Cl from resonance', 'Greater molar mass', 'Hydrogen bonding'],
        correctIndex: 1,
        explanation: 'Lone-pair delocalization into the benzene ring gives C–Cl partial double-bond strength and sp² carbon.',
      },
    ],
    relatedIds: ['chem-3-kinetics', 'chem-7-alcohols-phenols', 'chem-8-carbonyls'],
    compute: (v) => {
      const deg = Math.round(v.degree);
      const isSn2 = deg === 1;
      const isMixed = deg === 2;
      const sn2Rate = (deg === 1 ? 1.2 : deg === 2 ? 0.18 : 0.002) * v.rxConc * v.nuConc;
      const sn1Rate = (deg === 3 ? 1.5 : deg === 2 ? 0.12 : 0.001) * v.rxConc;
      const domMech = isSn2 ? 'S_N2 (Concerted 1-Step)' : isMixed ? 'Competing S_N2 / S_N1' : 'S_N1 (Carbocation 2-Step)';
      const stereo = isSn2 ? '100% Walden Inversion' : isMixed ? 'Mixed Inversion + Racemic' : 'Racemization (~50% d / 50% l)';

      // Potential energy coordinate plot (0..10 reaction coordinate)
      const chartPoints: {x: number; y: number}[] = [];
      for (let coord = 0; coord <= 10; coord += 0.5) {
        const u = coord / 10;
        const energy = deg <= 1
          ? 20 + 62 * Math.exp(-Math.pow((u - 0.5) / 0.18, 2)) - 12 * u // 1 peak
          : 20 + 66 * Math.exp(-Math.pow((u - 0.36) / 0.13, 2)) + 26 * Math.exp(-Math.pow((u - 0.56) / 0.11, 2)) + 36 * Math.exp(-Math.pow((u - 0.76) / 0.13, 2)) - 10 * u; // 2 peaks + intermediate dip
        chartPoints.push({x: coord, y: Number(energy.toFixed(1))});
      }

      return {
        metrics: [
          {label: 'Dominant Mechanism', value: domMech, highlight: true},
          {label: 'Effective Rate', value: formatNum(sn1Rate + sn2Rate, 3), unit: 'mol·L⁻¹·s⁻¹', highlight: true},
          {label: 'Stereochemistry', value: stereo},
          {label: 'S_N2 vs S_N1 Split', value: `${formatNum((sn2Rate / (sn1Rate + sn2Rate || 1)) * 100, 0)}% / ${formatNum((sn1Rate / (sn1Rate + sn2Rate || 1)) * 100, 0)}%`},
        ],
        liveFormula: deg === 1
          ? `Rate ≈ k₂[R–X][Nu⁻] = 1.2 · ${v.rxConc} · ${v.nuConc} = ${formatNum(sn2Rate, 3)}`
          : deg === 3
            ? `Rate ≈ k₁[R–X] = 1.5 · ${v.rxConc} = ${formatNum(sn1Rate, 3)} (indep. of [Nu⁻])`
            : `Competing S_N2 (${formatNum(sn2Rate, 3)}) & S_N1 (${formatNum(sn1Rate, 3)})`,
        observationSummary: `${deg}° substrate proceeds predominantly via ${domMech}, resulting in ${stereo.toLowerCase()}.`,
        chartPoints,
        chartMeta: {xLabel: 'Reaction Coordinate', yLabel: 'Potential Energy (kJ/mol rel.)'},
      };
    },
  },

  // Ch 7: Alcohols, Phenols and Ethers
  {
    id: 'chem-7-alcohols-phenols',
    slug: 'alcohols-phenols-acidity-reactions-simulation',
    path: '/chemistry/alcohols-phenols-and-ethers/alcohols-phenols-acidity-reactions-simulation',
    subjectId: 'chemistry',
    chapterId: 'chem-7',
    chapterNumber: 7,
    chapterTitle: 'Alcohols, Phenols and Ethers',
    title: 'Alcohol vs Phenol Acidity (pKₐ), Lucas Test & Williamson Ether Lab',
    seoTitle: 'Alcohols Phenols Acidity & Reaction Pathways Lab | Class 12 — Quadra 12',
    metaDescription:
      'Interactive Class 12 Alcohols, Phenols & Ethers simulator. Test substituent electronic effects (−NO₂ vs −CH₃) on phenol pKa, predict Lucas reagent turbidity time across 1°/2°/3° alcohols, and model Williamson ether synthesis.',
    keywords: [
      'phenols acidity substituent pKa simulator',
      'Lucas test primary secondary tertiary alcohol Class 12',
      'Williamson ether synthesis reaction simulation',
    ],
    engine: 'chem-alcohols-phenols',
    objective:
      'Understand why phenoxide resonance makes phenols ~10⁶× more acidic than alcohols, explore −I/−R nitro substituent effects on pKₐ, and classify Lucas/Williamson pathways.',
    formulas: [
      'pK_a = −log₁₀(K_a)   (Lower pK_a = Stronger Acid)',
      'K_a = [H⁺][ArO⁻] / [ArOH]',
      'Williamson Synthesis: R–O⁻Na⁺ + R′–X (1°) → R–O–R′ + NaX',
    ],
    explanation:
      'Phenols are dramatically stronger acids (pKₐ ≈ 10.0) than aliphatic ethanol (pKₐ ≈ 15.9) because the conjugate base phenoxide ion delocalizes negative charge over the ortho and para carbons of the aromatic ring. Electron-withdrawing groups (−NO₂) further stabilize phenoxide and slash pKₐ, whereas electron-donating alkyl groups (−CH₃) destabilize it and raise pKₐ.',
    observationGuide: [
      'Switch compound from Ethanol (pKₐ 15.9) → Phenol (10.0) → 4-Nitrophenol (7.15) → Picric Acid (0.38) and watch % ionization & acidity surge.',
    ],
    instructions: [
      'Select Representative Compound (Ethanol, p-Cresol, Phenol, 4-Nitrophenol, Picric Acid), Aqueous Concentration C (M), and Lucas Alcohol Degree.',
      'Observe pKₐ, conjugate base stability, H⁺ pH readout, and Lucas reagent turbidity time.',
    ],
    modelNotes:
      'Aqueous 298 K equilibrium pKₐ model using standard NCERT reference dissociation constants.',
    variables: [
      {
        id: 'compound',
        label: 'Compound Selection',
        symbol: 'Cmpd',
        unit: '',
        min: 0,
        max: 4,
        step: 1,
        defaultValue: 2,
        discreteOptions: [
          {value: 0, label: 'Ethanol (15.9)'},
          {value: 1, label: 'p-Cresol (10.26)'},
          {value: 2, label: 'Phenol (10.00)'},
          {value: 3, label: '4-Nitrophenol (7.15)'},
          {value: 4, label: '2,4,6-Trinitrophenol (0.38)'},
        ],
      },
      {id: 'concM', label: 'Solution Concentration', symbol: 'C', unit: 'M', min: 0.01, max: 1.0, step: 0.01, defaultValue: 0.1, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'phenol', label: 'Unsubstituted Phenol', values: {compound: 2, concM: 0.1}},
      {id: 'nitro', label: 'p-Nitrophenol (−M/−I)', values: {compound: 3, concM: 0.1}},
      {id: 'ethanol', label: 'Aliphatic Ethanol', values: {compound: 0, concM: 0.1}},
    ],
    guidedSteps: [
      {
        title: 'Compare Resonance vs Electron Withdrawal',
        instruction: 'Compare Ethanol (0), Phenol (2), and 4-Nitrophenol (3) at C = 0.1 M.',
        expectedObservation: 'pKₐ drops from 15.9 → 10.0 → 7.15 and solution pH drops noticeably from ~7 down toward ~4.1.',
        presetValues: {compound: 3, concM: 0.1},
      },
    ],
    quiz: [
      {
        id: 'chem7-q1',
        prompt: 'Why is phenol more acidic than ethanol?',
        options: ['Sp³ oxygen in ethanol', 'Resonance stabilization of the phenoxide ion', 'Inductive donation by phenyl ring', 'Hydrogen bonding in ethanol'],
        correctIndex: 1,
        explanation: 'Phenoxide ion delocalizes negative charge over ortho/para ring carbons, whereas ethoxide localizes charge strictly on oxygen.',
      },
      {
        id: 'chem7-q2',
        prompt: 'Which reagent distinguishes 1°, 2°, and 3° alcohols immediately at room temperature by turbidity?',
        options: ['Fehling’s solution', 'Lucas reagent (conc. HCl + anhydrous ZnCl₂)', 'Tollens reagent', 'Br₂ water'],
        correctIndex: 1,
        explanation: '3° alcohols yield immediate insoluble alkyl halide turbidity with Lucas reagent; 2° takes ~5 min; 1° shows none at room temp.',
      },
      {
        id: 'chem7-q3',
        prompt: 'To prepare tert-butyl methyl ether smoothly via Williamson synthesis, which pair is preferred?',
        options: ['CH₃ONa + (CH₃)₃CBr', '(CH₃)₃CONa + CH₃Br', '(CH₃)₃COH + CH₃OH', 'NaBr + CH₃OH'],
        correctIndex: 1,
        explanation: '3° alkyl halide with methoxide causes E2 elimination (isobutene); hence use 3° alkoxide + 1° methyl halide.',
      },
    ],
    relatedIds: ['chem-6-sn1-sn2', 'chem-8-carbonyls', 'chem-9-amines'],
    compute: (v) => {
      const data = [
        {name: 'Ethanol (CH₃CH₂OH)', pka: 15.9, lucas: 'No room-temp turbidity (1°)'},
        {name: 'p-Cresol (4-Methylphenol)', pka: 10.26, lucas: 'Reacts via aromatic OH (FeCl₃ violet)'},
        {name: 'Phenol (C₆H₅OH)', pka: 10.0, lucas: 'Forms white 2,4,6-tribromophenol with Br₂'},
        {name: '4-Nitrophenol', pka: 7.15, lucas: 'Strongly acidic (−NO₂ resonance stabilization)'},
        {name: 'Picric Acid (2,4,6-TNP)', pka: 0.38, lucas: 'Decomposes NaHCO₃ with brisk CO₂'},
      ];
      const idx = Math.min(4, Math.max(0, Math.round(v.compound)));
      const item = data[idx];
      const ka = Math.pow(10, -item.pka);
      // Quadratic H+ including water auto-ionization 1e-7 baseline clamp
      const hDisc = Math.sqrt(ka * ka + 4 * ka * v.concM);
      const hFromAcid = (-ka + hDisc) / 2;
      const hTotal = Math.max(1e-7, hFromAcid);
      const ph = -Math.log10(hTotal);

      const chartPoints = data.map((d, i) => ({x: i + 1, y: d.pka}));

      return {
        metrics: [
          {label: 'Selected Species', value: item.name, highlight: true},
          {label: 'Acid pKₐ', value: formatNum(item.pka, 2), highlight: true},
          {label: 'Dissociation Kₐ', value: formatNum(ka, 2)},
          {label: `${v.concM} M Solution pH`, value: formatNum(ph, 2)},
        ],
        liveFormula: `Kₐ = 10^(−${item.pka}) = ${formatNum(ka, 2)}   |   pH = ${formatNum(ph, 2)}`,
        observationSummary: `${item.name} has pKₐ = ${item.pka}. ${item.lucas}.`,
        chartPoints,
        chartMeta: {xLabel: 'Compound Index (1=Ethanol .. 5=Picric)', yLabel: 'pKₐ Value (Lower = Stronger)'},
      };
    },
  },

  // Ch 8: Aldehydes, Ketones and Carboxylic Acids
  {
    id: 'chem-8-carbonyls',
    slug: 'nucleophilic-addition-carbonyl-simulation',
    path: '/chemistry/aldehydes-ketones-and-carboxylic-acids/nucleophilic-addition-carbonyl-simulation',
    subjectId: 'chemistry',
    chapterId: 'chem-8',
    chapterNumber: 8,
    chapterTitle: 'Aldehydes, Ketones and Carboxylic Acids',
    title: 'Carbonyl Nucleophilic Addition, Aldol & Tollens Reactivity Lab',
    seoTitle: 'Aldehydes Ketones Reactivity & Tollens Lab | Class 12 — Quadra 12',
    metaDescription:
      'Interactive Class 12 Aldehydes, Ketones & Carboxylic Acids simulation. Compare nucleophilic addition rates of HCHO, CH₃CHO, CH₃COCH₃, and benzaldehyde, plus Tollens silver-mirror & iodoform test outcomes.',
    keywords: [
      'aldehydes ketones nucleophilic addition simulation',
      'Tollens silver mirror vs Fehling iodoform test Class 12',
      'carbonyl reactivity steric electronic effect lab',
    ],
    engine: 'chem-carbonyls',
    objective:
      'Compare electrophilic reactivity of aldehydes vs ketones due to steric crowding and +I alkyl donation, and classify Tollens, Fehling’s, Aldol, and Cannizzaro pathways.',
    formulas: [
      'Reactivity: HCHO > CH₃CHO > RCHO > CH₃COCH₃ > ArCOCH₃',
      'Aldehydes + 2[Ag(NH₃)₂]⁺ + 3OH⁻ → RCOO⁻ + 2Ag↓ (Silver Mirror)',
    ],
    explanation:
      'Nucleophiles attack the partially positive sp² carbonyl carbon cleanly to give a tetrahedral alkoxide intermediate. Aldehydes are significantly more reactive than ketones because two alkyl groups on ketones add both +I electron donation (lowering δ+ on carbon) and steric bulk blocking the nucleophile. Aldehydes carrying α-hydrogens undergo Aldol condensation, while non-α-H aldehydes like HCHO/PhCHO undergo Cannizzaro disproportionation.',
    observationGuide: [
      'Compare Formaldehyde (HCHO) vs Acetone (CH₃COCH₃): relative addition rate falls dramatically while steric crowding doubles.',
      'Check which carbonyl compounds give a positive Silver Mirror (Tollens) vs Iodoform yellow precipitate.',
    ],
    instructions: [
      'Choose Carbonyl Substrate (Formaldehyde, Acetaldehyde, Acetone, Benzaldehyde) and Reaction Temperature T (K).',
      'Inspect δ+ charge map, nucleophilic transition energy, and diagnostic lab test panel.',
    ],
    modelNotes:
      'Relative electrophilic reactivity scale normalized at 298 K alongside IUPAC functional reaction diagnostic rules.',
    variables: [
      {
        id: 'substrate',
        label: 'Carbonyl Substrate',
        symbol: 'Sub',
        unit: '',
        min: 0,
        max: 3,
        step: 1,
        defaultValue: 1,
        discreteOptions: [
          {value: 0, label: 'HCHO (Methanal)'},
          {value: 1, label: 'CH₃CHO (Ethanal)'},
          {value: 2, label: 'CH₃COCH₃ (Propanone)'},
          {value: 3, label: 'C₆H₅CHO (Benzaldehyde)'},
        ],
      },
      {id: 'tempK', label: 'Temperature T', symbol: 'T', unit: 'K', min: 273, max: 350, step: 5, defaultValue: 298, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'ethanal', label: 'Ethanal (Aldol + Iodoform +)', values: {substrate: 1, tempK: 298}},
      {id: 'acetone', label: 'Propanone (Iodoform +)', values: {substrate: 2, tempK: 298}},
      {id: 'benzaldehyde', label: 'Benzaldehyde (Cannizzaro)', values: {substrate: 3, tempK: 298}},
    ],
    guidedSteps: [
      {
        title: 'Compare Aldehyde vs Ketone Sterics',
        instruction: 'Switch substrate from Ethanal (1) to Propanone/Acetone (2).',
        expectedObservation: 'Relative nucleophilic addition rate drops sharply and Tollens/Fehling silver-mirror test turns negative.',
        presetValues: {substrate: 2, tempK: 298},
      },
    ],
    quiz: [
      {
        id: 'chem8-q1',
        prompt: 'Which compound answers BOTH Tollens’ test AND the yellow Iodoform test?',
        options: ['Formaldehyde (HCHO)', 'Acetaldehyde (CH₃CHO)', 'Acetone (CH₃COCH₃)', 'Benzaldehyde (C₆H₅CHO)'],
        correctIndex: 1,
        explanation: 'Acetaldehyde is an aldehyde (Tollens +) containing a CH₃CO− group (Iodoform +).',
      },
      {
        id: 'chem8-q2',
        prompt: 'Why is propanone less reactive than ethanal toward HCN nucleophilic addition?',
        options: ['Lower molar mass', 'Two +I CH₃ groups and steric hindrance', 'Presence of an α-H', 'Stronger O–H bond'],
        correctIndex: 1,
        explanation: 'Ketones have two electron-donating alkyl groups reducing carbonyl δ+ and blocking nucleophilic approach.',
      },
      {
        id: 'chem8-q3',
        prompt: 'Aldehydes lacking α-hydrogens (like HCHO) react with conc. NaOH via:',
        options: ['Aldol condensation', 'Cannizzaro reaction', 'Rosenmund reduction', 'Clemmensen reduction'],
        correctIndex: 1,
        explanation: 'Cannizzaro reaction disproportionates non-α-H aldehydes into an alcohol and a carboxylate salt.',
      },
    ],
    relatedIds: ['chem-6-sn1-sn2', 'chem-7-alcohols-phenols', 'chem-9-amines'],
    compute: (v) => {
      const items = [
        {name: 'Methanal (HCHO)', relRate: 100, tollens: 'Positive (Ag mirror)', fehling: 'Positive (Red Cu₂O)', aldolOrCan: 'Cannizzaro (no α-H)', iodo: 'Negative'},
        {name: 'Ethanal (CH₃CHO)', relRate: 42, tollens: 'Positive (Ag mirror)', fehling: 'Positive (Red Cu₂O)', aldolOrCan: 'Aldol Condensation (3 α-H)', iodo: 'Positive (CHI₃ yellow)'},
        {name: 'Propanone (CH₃COCH₃)', relRate: 6, tollens: 'Negative', fehling: 'Negative', aldolOrCan: 'Aldol Condensation (6 α-H)', iodo: 'Positive (CHI₃ yellow)'},
        {name: 'Benzaldehyde (PhCHO)', relRate: 14, tollens: 'Positive (Ag mirror)', fehling: 'Negative', aldolOrCan: 'Cannizzaro (no α-H)', iodo: 'Negative'},
      ];
      const idx = Math.min(3, Math.max(0, Math.round(v.substrate)));
      const cur = items[idx];
      const tempFactor = Math.exp((v.tempK - 298) * 0.035);
      const effRate = cur.relRate * tempFactor;

      const chartPoints = items.map((it, i) => ({
        x: i + 1,
        y: Number((it.relRate * tempFactor).toFixed(1)),
      }));

      return {
        metrics: [
          {label: 'Reactivity Score', value: formatNum(effRate, 1), unit: 'rel', highlight: true},
          {label: 'Tollens / Fehling', value: `${cur.tollens.split(' ')[0]} / ${cur.fehling.split(' ')[0]}`, highlight: true},
          {label: 'Base-Catalyzed Path', value: cur.aldolOrCan},
          {label: 'Iodoform (CHI₃)', value: cur.iodo},
        ],
        liveFormula: `${cur.name} → Nu⁻ attack rate ≈ ${formatNum(effRate, 1)} (normalized HCHO@298K = 100)`,
        observationSummary: `${cur.name}: Tollens ${cur.tollens.toLowerCase()}, Iodoform ${cur.iodo.toLowerCase()}, undergoes ${cur.aldolOrCan}.`,
        chartPoints,
        chartMeta: {xLabel: 'Substrate (1=HCHO, 2=MeCHO, 3=Me₂CO, 4=PhCHO)', yLabel: 'Relative Nu⁻ Addition Rate'},
      };
    },
  },

  // Ch 9: Amines
  {
    id: 'chem-9-amines',
    slug: 'amines-basicity-diazonium-simulation',
    path: '/chemistry/amines/amines-basicity-diazonium-simulation',
    subjectId: 'chemistry',
    chapterId: 'chem-9',
    chapterNumber: 9,
    chapterTitle: 'Amines',
    title: 'Amine Basicity (pK_b), Phase Order & Diazonium Coupling Lab',
    seoTitle: 'Amines Basicity pKb & Diazonium Simulation | Class 12 Chemistry — Quadra 12',
    metaDescription:
      'Interactive Class 12 Amines simulator comparing aqueous vs gas-phase basicity of 1°, 2°, 3° ethyl/methyl amines and aniline (pKb), Hinsberg differentiation, and benzene diazonium salt reactions.',
    keywords: [
      'amines basicity order aqueous vs gas phase Class 12',
      'pKb amine simulator aniline vs methylamine',
      'benzene diazonium chloride Hinsberg test lab',
    ],
    engine: 'chem-amines',
    objective:
      'Explain why secondary amines beat 1° and 3° amines in water (interplay of +I effect, solvation hydration, and steric hindrance) while gas-phase order follows 3° > 2° > 1°.',
    formulas: [
      'pK_b = −log₁₀(K_b)   (Lower pK_b = Stronger Base)',
      'Aqueous Ethyl Series: (C₂H₅)₂NH > (C₂H₅)₃N > C₂H₅NH₂ > NH₃ > C₆H₅NH₂',
      'Aqueous Methyl Series: (CH₃)₂NH > CH₃NH₂ > (CH₃)₃N > NH₃',
    ],
    explanation:
      'In the gas phase, alkyl +I electron donation alone dictates basicity (3° > 2° > 1° > NH₃). In aqueous solution, conjugate ammonium cations must also be stabilized by hydrogen-bonded hydration shells. Because bulky 3° ammonium cations hydrate poorly, secondary (2°) amines always emerge strongest in water, whereas aniline is weakest (pK_b = 9.38) as nitrogen’s lone pair delocalizes into the benzene ring.',
    observationGuide: [
      'Toggle Medium from Gas Phase to Aqueous (Water) in the Methyl/Ethyl series and notice 3° amine drop relative to 2° amine.',
    ],
    instructions: [
      'Choose Alkyl Series (Ethyl vs Methyl), Medium (Aqueous vs Gas Phase), and Amine Class (1°, 2°, 3°, NH₃, Aniline).',
      'Inspect aqueous pK_b, Hinsberg reaction result, and nitrous acid / diazonium product.',
    ],
    modelNotes:
      'NCERT standard aqueous 298 K pK_b constants paired with gas-phase relative basicity trend index.',
    variables: [
      {
        id: 'amineType',
        label: 'Amine Class',
        symbol: 'Class',
        unit: '',
        min: 0,
        max: 4,
        step: 1,
        defaultValue: 1,
        discreteOptions: [
          {value: 0, label: '1° (EtNH₂)'},
          {value: 1, label: '2° (Et₂NH)'},
          {value: 2, label: '3° (Et₃N)'},
          {value: 3, label: 'NH₃'},
          {value: 4, label: 'Aniline (PhNH₂)'},
        ],
      },
      {
        id: 'phase',
        label: 'Phase (0=Aqueous, 1=Gas)',
        symbol: 'Medium',
        unit: '',
        min: 0,
        max: 1,
        step: 1,
        defaultValue: 0,
        discreteOptions: [
          {value: 0, label: 'Aqueous (H₂O)'},
          {value: 1, label: 'Gas Phase'},
        ],
      },
    ],
    presets: [
      {id: '2deg-aq', label: 'Strongest Aqueous: 2° Et₂NH', values: {amineType: 1, phase: 0}},
      {id: 'aniline', label: 'Resonance-Weakened Aniline', values: {amineType: 4, phase: 0}},
    ],
    guidedSteps: [
      {
        title: 'Inspect Aniline vs Ethylamine',
        instruction: 'Compare 2° Diethylamine (1) with Aniline (4) in Aqueous medium.',
        expectedObservation: 'pK_b leaps from 3.00 (strong base) to 9.38 (~2 million times weaker base) due to lone-pair delocalization into benzene.',
        presetValues: {amineType: 4, phase: 0},
      },
    ],
    quiz: [
      {
        id: 'chem9-q1',
        prompt: 'Which ethylamine is the strongest base in aqueous solution?',
        options: ['C₂H₅NH₂ (1°)', '(C₂H₅)₂NH (2°)', '(C₂H₅)₃N (3°)', 'C₆H₅NH₂'],
        correctIndex: 1,
        explanation: 'Secondary diethylamine balances +I induction, minimal steric strain, and strong H-bond hydration (pK_b ≈ 3.00).',
      },
      {
        id: 'chem9-q2',
        prompt: 'Treating aniline with NaNO₂ + HCl at 273–278 K forms:',
        options: ['Nitrobenzene', 'Benzenediazonium chloride', 'Phenol instantly', 'Acetanilide'],
        correctIndex: 1,
        explanation: 'Cold diazotization of primary aromatic amines stabilizes N₂⁺Cl⁻ below 5 °C.',
      },
      {
        id: 'chem9-q3',
        prompt: 'Which amine gives a positive Carbylamine (foul isocyanide) test?',
        options: ['Only 1° aliphatic & aromatic amines', '2° amines only', '3° amines only', 'Quaternary salts'],
        correctIndex: 0,
        explanation: 'Only primary amines (R–NH₂ / Ar–NH₂) react with CHCl₃ + alc. KOH to yield R–NC isocyanides.',
      },
    ],
    relatedIds: ['chem-7-alcohols-phenols', 'chem-8-carbonyls', 'chem-10-biomolecules'],
    compute: (v) => {
      const catalog = [
        {name: '1° Ethylamine (EtNH₂)', pkbAq: 3.29, gasStrength: 70, hinsberg: 'Soluble sulphonamide in KOH', hono: 'Alcohol + N₂↑'},
        {name: '2° Diethylamine (Et₂NH)', pkbAq: 3.00, gasStrength: 86, hinsberg: 'Insoluble sulphonamide in KOH', hono: 'Yellow N-nitroso oil'},
        {name: '3° Triethylamine (Et₃N)', pkbAq: 3.25, gasStrength: 100, hinsberg: 'No reaction with PhSO₂Cl', hono: 'Soluble nitrite salt'},
        {name: 'Ammonia (NH₃)', pkbAq: 4.75, gasStrength: 45, hinsberg: 'Water-soluble sulphonamide', hono: 'NH₄NO₂ → N₂↑ on warm'},
        {name: 'Aniline (C₆H₅NH₂)', pkbAq: 9.38, gasStrength: 35, hinsberg: 'Soluble sulphonamide in KOH', hono: 'PhN₂⁺Cl⁻ at 0–5 °C'},
      ];
      const idx = Math.min(4, Math.max(0, Math.round(v.amineType)));
      const item = catalog[idx];
      const isGas = Math.round(v.phase) === 1;
      const kb = Math.pow(10, -item.pkbAq);

      const chartPoints = catalog.map((c, i) => ({
        x: i + 1,
        y: isGas ? c.gasStrength : Number((14 - c.pkbAq).toFixed(2)),
      }));

      return {
        metrics: [
          {label: 'Selected Amine', value: item.name, highlight: true},
          {label: isGas ? 'Gas Basicity Index' : 'Aqueous pK_b', value: isGas ? `${item.gasStrength}/100` : `${item.pkbAq} (K_b=${formatNum(kb, 2)})`, highlight: true},
          {label: 'Hinsberg Reagent', value: item.hinsberg},
          {label: 'NaNO₂ + HCl Product', value: item.hono},
        ],
        liveFormula: isGas
          ? `Gas Phase Order: 3° (100) > 2° (86) > 1° (70) > NH₃ (45)`
          : `pK_b = ${item.pkbAq} → Aqueous Order: 2° (3.00) > 3° (3.25) > 1° (3.29) > NH₃ > Aniline`,
        observationSummary: `${item.name} in ${isGas ? 'gas phase (+I only)' : 'water (hydration + +I + sterics)'}: ${item.hinsberg}; with HNO₂ yields ${item.hono}.`,
        chartPoints,
        chartMeta: {xLabel: 'Species (1=1°, 2=2°, 3=3°, 4=NH₃, 5=Aniline)', yLabel: isGas ? 'Relative Gas Basicity' : 'pK_a of Conjugate Acid (14 − pK_b)'},
      };
    },
  },

  // Ch 10: Biomolecules
  {
    id: 'chem-10-biomolecules',
    slug: 'biomolecules-glucose-peptide-dna-simulation',
    path: '/chemistry/biomolecules/biomolecules-glucose-peptide-dna-simulation',
    subjectId: 'chemistry',
    chapterId: 'chem-10',
    chapterNumber: 10,
    chapterTitle: 'Biomolecules',
    title: 'Glucose Anomers, Amino Acid Zwitterions & Peptide/DNA Lab',
    seoTitle: 'Biomolecules Glucose & Amino Acid Zwitterion Simulation — Quadra 12',
    metaDescription:
      'Interactive Class 12 Biomolecules simulator. Explore α/β-D-glucose mutarotation specific rotation, adjust pH to shift amino acid cationic/zwitterionic/anionic microspecies and isoelectric point pI, and inspect DNA vs RNA hydrogen bonding.',
    keywords: [
      'biomolecules glucose anomers mutarotation simulation',
      'amino acid zwitterion pH isoelectric point calculator',
      'peptide bond DNA RNA Chargaff Class 12 chemistry',
    ],
    engine: 'chem-biomolecules',
    objective:
      'Quantify zwitterion net charge across pH around isoelectric point pI = (pK₁ + pK₂)/2, model α↔β D-glucose mutarotation equilibrium (+52.5°), and compare DNA/RNA sugar-base structure.',
    formulas: [
      'Isoelectric Point pI = (pK_a1 + pK_a2) / 2   (Neutral Amino Acid)',
      'Mutarotation Equilibrium: [α]_eq = f_α(+112°) + f_β(+19°) = +52.5°',
      'DNA Base Pairing: A=T (2 H-bonds), G≡C (3 H-bonds)',
    ],
    explanation:
      'Amino acids contain both acidic (−COOH) and basic (−NH₂) groups, existing mainly as dipolar zwitterions around neutral pH where net charge is zero at the isoelectric point pI. Below pI, molecules protonate positively (+1); above pI, they deprotonate negatively (−1). Similarly, cyclic α-D-glucose (+112°) and β-D-glucose (+19°) interconvert via open-chain aldehyde mutarotation to +52.5°.',
    observationGuide: [
      'Set pH directly to pI = (2.34 + 9.60)/2 = 5.97 (Glycine) and confirm net charge hits 0.00 (no electrophoresis migration).',
      'Vary β-anomer equilibrium fraction toward 64% to see observed glucose rotation settle at +52.5°.',
    ],
    instructions: [
      'Adjust Solution pH (1.0 to 13.0) and β-D-Glucose Anomer Percentage (%) to observe amino-acid charge & mutarotation angle.',
      'Select Biomolecule Module focus (Amino Acid Zwitterion, Glucose Anomer Ring, Nucleic Acid H-Bond Pairs).',
    ],
    modelNotes:
      'Henderson–Hasselbalch microspecies fraction model using Glycine reference constants (pK_a1 = 2.34, pK_a2 = 9.60).',
    variables: [
      {id: 'ph', label: 'Solution pH', symbol: 'pH', unit: '', min: 1, max: 13, step: 0.1, defaultValue: 6.0, allowNegative: false, allowZero: false},
      {id: 'betaPct', label: 'β-D-Glucose Fraction', symbol: '%β', unit: '%', min: 0, max: 100, step: 1, defaultValue: 64, allowNegative: false, allowZero: true},
    ],
    presets: [
      {id: 'isoelectric', label: 'Isoelectric pH (pH ≈ 6.0)', values: {ph: 6.0, betaPct: 64}},
      {id: 'acidic', label: 'Gastric Acidic (pH = 1.5)', values: {ph: 1.5, betaPct: 36}},
      {id: 'alkaline', label: 'Alkaline Media (pH = 11.5)', values: {ph: 11.5, betaPct: 64}},
    ],
    guidedSteps: [
      {
        title: 'Locate Isoelectric Zwitterion',
        instruction: 'Set solution pH = 6.0 (near Glycine pI = 5.97).',
        expectedObservation: 'Nearly 100% exists as dipolar neutral zwitterion (⁺H₃N–CH₂–COO⁻) with net charge ≈ 0.00.',
        presetValues: {ph: 6.0, betaPct: 64},
      },
    ],
    quiz: [
      {
        id: 'chem10-q1',
        prompt: 'At pH equal to its isoelectric point (pI), a neutral amino acid exists predominantly as:',
        options: ['Dication', 'Zwitterion (net charge 0)', 'Anion', 'Free covalent uncharged isomer'],
        correctIndex: 1,
        explanation: 'Both −NH₃⁺ (+1) and −COO⁻ (−1) are present simultaneously, balancing to zero net charge.',
      },
      {
        id: 'chem10-q2',
        prompt: 'How many hydrogen bonds hold a Guanine–Cytosine (G≡C) base pair together in double-stranded DNA?',
        options: ['1', '2', '3', '4'],
        correctIndex: 2,
        explanation: 'G and C share 3 complementary hydrogen bonds whereas A and T share 2.',
      },
      {
        id: 'chem10-q3',
        prompt: 'α-D-(+)-glucose and β-D-(+)-glucose differ in configuration strictly at the C-1 carbon and are called:',
        options: ['Enantiomers', 'Anomers', 'Metamers', 'Structural isomers'],
        correctIndex: 1,
        explanation: 'Diastereomers differing solely at the hemiacetal carbonyl carbon (C-1 in glucose) are anomers.',
      },
    ],
    relatedIds: ['chem-7-alcohols-phenols', 'chem-9-amines', 'bio-5-molecular-dna'],
    compute: (v) => {
      const pk1 = 2.34;
      const pk2 = 9.6;
      const pI = (pk1 + pk2) / 2;
      const r1 = Math.pow(10, v.ph - pk1);
      const r2 = Math.pow(10, v.ph - pk2);
      const denom = 1 + r1 + r1 * r2;
      const fCat = 1 / denom;
      const fZwit = r1 / denom;
      const fAn = (r1 * r2) / denom;
      const netCharge = fCat * 1 + fAn * -1;

      const alphaFrac = (100 - v.betaPct) / 100;
      const betaFrac = v.betaPct / 100;
      const specRot = alphaFrac * 112.2 + betaFrac * 18.7;

      const chartPoints: {x: number; y: number; y2: number}[] = [];
      for (let p = 1; p <= 13; p += 0.5) {
        const a1 = Math.pow(10, p - pk1);
        const a2 = Math.pow(10, p - pk2);
        const d = 1 + a1 + a1 * a2;
        chartPoints.push({
          x: p,
          y: Number(((a1 / d) * 100).toFixed(1)), // % Zwitterion
          y2: Number((((1 - a1 * a2) / d)).toFixed(2)), // Net charge
        });
      }

      return {
        metrics: [
          {label: 'Zwitterion Share', value: formatNum(fZwit * 100, 1), unit: '%', highlight: true},
          {label: 'Net Charge (pI=5.97)', value: `${netCharge >= 0 ? '+' : ''}${formatNum(netCharge, 2)}`, highlight: true},
          {label: 'D-Glucose Rotation', value: `+${formatNum(specRot, 1)}°`, unit: `(${Math.round(alphaFrac * 100)}%α / ${v.betaPct}%β)`},
          {label: 'Dominant Species', value: fZwit >= 0.5 ? 'Zwitterion' : fCat > fAn ? 'Cationic (+1)' : 'Anionic (−1)'},
        ],
        liveFormula: `Net Charge(pH ${v.ph}) = ${formatNum(netCharge, 2)}  |  [α]_D = ${formatNum(specRot, 1)}°`,
        observationSummary: `At pH ${v.ph}, amino acid is ${formatNum(fZwit * 100, 0)}% zwitterionic; equilibrium glucose (${100 - v.betaPct}% α / ${v.betaPct}% β) rotates polarized light +${formatNum(specRot, 1)}°.`,
        chartPoints,
        chartMeta: {xLabel: 'Solution pH', yLabel: 'Zwitterion Fraction (%)'},
      };
    },
  },
];
