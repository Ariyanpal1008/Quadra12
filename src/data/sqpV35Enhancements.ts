import type {StepMarkSplit} from './markingSchemes/types';

export interface SqpQuestionEnhancement {
  orPrompt?: string;
  diagramId?: string;
  orDiagramId?: string;
}

export interface SqpSchemeEnhancement {
  orModelAnswer: string;
  orStepMarks: StepMarkSplit[];
  orFinalAnswerValue?: string;
  orExaminerCheckpoints: string[];
}

/**
 * Quadra 12 v3.5 — CBSE-Identical 2026–27 SQP Archive Enhancements.
 * Strict rule: internal OR choices appear ONLY on 2M, 3M, and 5M questions.
 * Zero OR choices on 1M (Section A) or 4M (Case-Study) questions.
 * Every OR pair carries complete CBSE step-marking summing strictly to q.marks.
 */
export const SQP_V35_QUESTION_ENHANCEMENTS: Record<string, SqpQuestionEnhancement> = {
  // ---------------- PHYSICS (042): 6 OR pairs (Sec B:1, Sec C:2, Sec E:3) ----------------
  'phy-2026-20': {
    diagramId: 'phy-v35-prism-tir',
  },
  'phy-2026-24': {
    orPrompt:
      'Show mathematically that the density of an atomic nucleus is independent of its mass number A. Using R₀ = 1.2 × 10⁻¹⁵ m and average nucleon mass m_u = 1.66 × 10⁻²⁷ kg, estimate the order of magnitude of nuclear density.',
  },
  'phy-2026-27': {
    orPrompt:
      'A moving-coil galvanometer of resistance G = 15 Ω shows full-scale deflection for a current I_g = 4 mA. Show with circuit principle how to convert it into: (a) an ammeter of range 0–6 A, and (b) a voltmeter of range 0–3 V.',
  },
  'phy-2026-31': {
    orPrompt:
      '(a) State Gauss’s Law in electrostatics and use it to derive the electric field intensity E due to an infinitely long straight uniformly charged wire of linear charge density λ at perpendicular distance r. (3M)\n(b) Plot the variation of E with r and calculate E at r = 2 cm when λ = 4 × 10⁻⁸ C m⁻¹. (2M)',
  },
  'phy-2026-32': {
    orPrompt:
      '(a) Explain with a neat ray-optics treatment how a Compound Microscope forms an inverted magnified virtual image at the least distance of distinct vision D, and derive its total magnifying power M ≈ (L / f_o)(1 + D / f_e). (3M)\n(b) If f_o = 2 cm, f_e = 5 cm, and tube length L = 20 cm for D = 25 cm, calculate the approximate magnifying power. (2M)',
  },
  'phy-2026-33': {
    diagramId: 'phy-v35-lcr-resonance',
    orDiagramId: 'phy-v35-transformer',
    orPrompt:
      '(a) Explain the working principle, construction, and voltage transformation relation V_s / V_p = N_s / N_p of an ideal step-down transformer, naming two major energy losses and how they are minimised. (3M)\n(b) An ideal transformer steps down 2200 V AC to 220 V AC to deliver 4.4 kW power to a resistive load. Find the turns ratio N_p : N_s and the primary current I_p. (2M)',
  },

  // ---------------- CHEMISTRY (043): 6 OR pairs (Sec B:1, Sec C:2, Sec E:3) ----------------
  'chem-2026-21': {
    orDiagramId: 'chem-v35-sn2-mechanism',
    orPrompt:
      'Illustrate the concerted single-step S_N2 reaction between chloromethane (CH₃Cl) and hydroxide ion (OH⁻). State its rate law, stereochemical outcome, and why 1° alkyl halides react faster than 3° alkyl halides.',
  },
  'chem-2026-23': {
    diagramId: 'chem-v35-arrhenius-plot',
  },
  'chem-2026-25': {
    orPrompt:
      'Using Valence Bond Theory (VBT), predict the hybridisation, molecular geometry, and magnetic behaviour (spin-only μ in BM) of: (a) [Ni(CN)₄]²⁻ (strong-field ligand CN⁻) and (b) [NiCl₄]²⁻ (weak-field ligand Cl⁻). (Ni: Z = 28)',
  },
  'chem-2026-26': {
    diagramId: 'chem-v35-kohlrausch-plot',
  },
  'chem-2026-28': {
    orPrompt:
      '(a) Write the two balanced chemical equations involved in the commercial preparation of KMnO₄ from pyrolusite ore (MnO₂). (2M)\n(b) Write the balanced ionic equation for oxidation of oxalate ions (C₂O₄²⁻) by MnO₄⁻ in acidic medium. (1M)',
  },
  'chem-2026-31': {
    orPrompt:
      'Write balanced chemical equations illustrating the reagents and major organic products for:\n(a) Aldol condensation of ethanal in dilute NaOH followed by heating. (1.5M)\n(b) Cannizzaro reaction of methanal with concentrated KOH. (1.5M)\n(c) Gabriel phthalimide synthesis of ethanamine. (1M)\n(d) Hell–Volhard–Zelinsky (HVZ) reaction of propanoic acid. (1M)',
  },
  'chem-2026-32': {
    diagramId: 'chem-v35-cft-octahedral',
    orPrompt:
      '(a) Write the IUPAC names of: (i) [Co(NH₃)₅(CO₃)]Cl and (ii) K₃[Fe(C₂O₄)₃]. (2M)\n(b) Distinguish between linkage isomerism and coordination isomerism with one suitable example of each. (2M)\n(c) Why are coordination complexes of Ti³⁺ (d¹) coloured whereas Sc³⁺ (d⁰) complexes are colourless? (1M)',
  },
  'chem-2026-33': {
    orPrompt:
      '(a) State Kohlrausch’s Law of independent migration of ions and calculate Λ°_m for CH₃COOH given Λ°_m(HCl) = 425.9, Λ°_m(NaCl) = 126.4, and Λ°_m(CH₃COONa) = 91.0 S cm² mol⁻¹. (2.5M)\n(b) A steady current of 1.5 A is passed through CuSO₄ solution for 10 minutes. Calculate the mass of copper deposited at the cathode (Atomic mass of Cu = 63.5 g mol⁻¹, 1 F = 96,500 C mol⁻¹). (2.5M)',
  },

  // ---------------- BIOLOGY (044): 6 OR pairs (Sec B:1, Sec C:2, Sec E:3) ----------------
  'bio-2026-23': {
    orDiagramId: 'bio-v35-gel-electrophoresis',
    orPrompt:
      'Explain the principle and procedure of Agarose Gel Electrophoresis for separating DNA fragments obtained after restriction digestion. Mention why DNA moves toward the anode, how Ethidium Bromide aids visualisation under UV light, and define elution.',
  },
  'bio-2026-27': {
    orPrompt:
      'Explain how recombinant Bt Cotton resists bollworm infestation. Name the soil bacterium, the specific cry genes targeting cotton bollworms (cryIAc/cryIIAb) and corn borer (cryIAb), and state why the protoxin does not harm the bacterium itself.',
  },
  'bio-2026-31': {
    orPrompt:
      'Describe the Hershey–Chase bacteriophage experiment (1952) that provided unequivocal proof that DNA is the genetic material. Detail the three sequential steps (Infection, Blending, Centrifugation) and explain why radioactive ³²P was detected inside bacterial pellets whereas ³⁵S remained in the supernatant.',
  },
  'bio-2026-32': {
    diagramId: 'bio-v35-embryo-sac',
    orPrompt:
      '(a) Compare Spermatogenesis and Oogenesis in humans across four criteria: site of initiation, timing of onset, meiotic cytoplasmic division, and number of functional gametes produced per primary gametocyte. (3M)\n(b) Explain the roles of GnRH, LH, and FSH in initiating and regulating spermatogenesis at puberty. (2M)',
  },
  'bio-2026-33': {
    orPrompt:
      '(a) Explain Alexander von Humboldt’s Species–Area Relationship with its equation S = CA^Z and logarithmic straight-line form log S = log C + Z log A. State the typical range of Z for continental vs frugivorous bird studies. (2.5M)\n(b) Outline the five key steps of Decomposition occurring in terrestrial detritus ecosystems. (2.5M)',
  },

  // ---------------- MATHEMATICS (041): 7 OR pairs (Sec B:2, Sec C:3, Sec D/5M:2) ----------------
  'math-2026-23': {
    orPrompt:
      'Find the acute angle θ between the pair of lines r = (3î + 2ĵ − 4k̂) + λ(î + 2ĵ + 2k̂) and r = (5î − 2ĵ) + μ(3î + 2ĵ + 6k̂).',
  },
  'math-2026-25': {
    orPrompt:
      'A small workshop manufactures two products A and B. Product A needs 2 h cutting and 1 h polishing; Product B needs 1 h cutting and 2 h polishing. Daily limits are 12 h cutting and 10 h polishing. Profits are ₹50 per unit of A and ₹40 per unit of B. Formulate the complete LPP mathematically (do not solve graphically).',
  },
  'math-2026-27': {
    orPrompt:
      'Find the open intervals in which the function f(x) = 2x³ − 9x² + 12x + 15 is: (a) strictly increasing, and (b) strictly decreasing.',
  },
  'math-2026-29': {
    orPrompt:
      'Find the general solution of the homogeneous differential equation: x (dy/dx) − y = √(x² + y²), for x > 0.',
  },
  'math-2026-31': {
    orDiagramId: 'math-v35-lpp-feasible-1',
    orPrompt:
      'Referring to the plotted first-quadrant bounded triangle with corners (0, 5), (4, 3), and (0, 6), solve graphically:\nMaximize Z = 6x + 4y subject to x + 2y ≥ 10,   3x + 4y ≤ 24,   x ≥ 0,   y ≥ 0.',
  },
  'math-2026-33': {
    orPrompt:
      'Using definite integral properties, evaluate: I = ∫₀^π [x tan x / (sec x + tan x)] dx.',
  },
  'math-2026-34': {
    diagramId: 'math-v35-area-parabola-line',
  },
  'math-2026-35': {
    orPrompt:
      'Two cards are drawn successively without replacement from a well-shuffled deck of 52 playing cards. Let X denote the number of kings drawn. Construct the complete probability distribution table of X and compute its Mean E(X) and Variance Var(X).',
  },
};

export const SQP_V35_SCHEME_ENHANCEMENTS: Record<string, SqpSchemeEnhancement> = {
  // ---------------- PHYSICS ----------------
  'phy-2026-21': {
    orModelAnswer:
      'Silicon p–n junction diode V–I characteristic: In forward bias (p at higher potential than n), negligible current flows until the barrier potential is overcome at knee voltage V_k ≈ 0.7 V, after which current rises exponentially in mA. In reverse bias, a tiny temperature-dependent reverse saturation current (μA) flows until the breakdown voltage V_br is reached, where current rises abruptly.',
    orStepMarks: [
      {label: 'Forward-bias curve in I quadrant with exponential rise', marks: 0.5},
      {label: 'Marking knee voltage (~0.7 V for Si) and mA scale', marks: 0.5},
      {label: 'Reverse-bias curve in III quadrant with μA saturation current', marks: 0.5},
      {label: 'Marking reverse breakdown voltage V_br', marks: 0.5},
    ],
    orFinalAnswerValue: 'Si knee voltage ≈ 0.7 V (mA); reverse saturation (μA) to V_br',
    orExaminerCheckpoints: ['Differentiate mA forward scale vs μA reverse scale clearly.'],
  },
  'phy-2026-24': {
    orModelAnswer:
      'Nuclear radius obeys R = R₀ A^(1/3). Volume V = (4/3)πR³ = (4/3)πR₀³A. Mass M ≈ A·m_u. Therefore nuclear density ρ = M / V = m_u / ((4/3)πR₀³), which is completely independent of A. Substituting R₀ = 1.2 × 10⁻¹⁵ m and m_u = 1.66 × 10⁻²⁷ kg gives ρ ≈ 2.29 × 10¹⁷ kg m⁻³.',
    orStepMarks: [
      {label: 'Nuclear volume relation V = (4/3)πR₀³A', marks: 1},
      {label: 'Cancelling A to prove ρ = 3m_u / (4πR₀³) independent of A', marks: 1},
      {label: 'Correct substitution and numerical order ≈ 2.3 × 10¹⁷ kg m⁻³', marks: 1},
    ],
    orFinalAnswerValue: 'ρ ≈ 2.3 × 10¹⁷ kg m⁻³ (independent of A)',
    orExaminerCheckpoints: ['Award full credit for order of magnitude 10¹⁷ kg m⁻³ with SI units.'],
  },
  'phy-2026-27': {
    orModelAnswer:
      '(a) Ammeter conversion: connect low shunt resistance S in parallel with G. S = (I_g G) / (I − I_g) = (0.004 × 15) / (6 − 0.004) = 0.06 / 5.996 ≈ 0.01 Ω.\n(b) Voltmeter conversion: connect high multiplier resistance R in series with G. R = (V / I_g) − G = (3 / 0.004) − 15 = 750 − 15 = 735 Ω.',
    orStepMarks: [
      {label: 'Shunt formula S = I_gG/(I − I_g) in parallel', marks: 0.5},
      {label: 'Accurate shunt value S ≈ 0.01 Ω', marks: 1},
      {label: 'Series multiplier formula R = (V/I_g) − G', marks: 0.5},
      {label: 'Accurate series resistance R = 735 Ω', marks: 1},
    ],
    orFinalAnswerValue: 'S ≈ 0.01 Ω (parallel); R = 735 Ω (series)',
    orExaminerCheckpoints: ['Mention parallel connection for ammeter and series for voltmeter.'],
  },
  'phy-2026-31': {
    orModelAnswer:
      '(a) Gauss’s Law: ∮ E·dA = q_enc / ε₀. Take a coaxial cylindrical Gaussian surface of radius r and length l around the wire. Curved area = 2πrl; flux through circular flat ends is zero (E ⟂ dA). Hence E(2πrl) = λl / ε₀ ⇒ E = λ / (2πε₀r).\n(b) E ∝ 1/r (rectangular hyperbola decaying with distance). Substituting λ = 4 × 10⁻⁸ C m⁻¹, r = 0.02 m, and 1/(4πε₀) = 9 × 10⁹: E = (2 × 9 × 10⁹ × 4 × 10⁻⁸) / 0.02 = 3.6 × 10⁴ N C⁻¹.',
    orStepMarks: [
      {label: 'Statement of Gauss’s Law and coaxial cylinder symmetry', marks: 1},
      {label: 'Evaluating flux through curved face (end-caps = 0)', marks: 1},
      {label: 'Final formula E = λ / (2πε₀r)', marks: 1},
      {label: 'Correct E vs r hyperbolic trend description/sketch', marks: 1},
      {label: 'Numerical value E = 3.6 × 10⁴ N C⁻¹', marks: 1},
    ],
    orFinalAnswerValue: 'E = λ/(2πε₀r); 3.6 × 10⁴ N C⁻¹',
    orExaminerCheckpoints: ['Accept equivalent form E = 2kλ/r with correct unit N C⁻¹ or V m⁻¹.'],
  },
  'phy-2026-32': {
    orModelAnswer:
      '(a) Objective (short f_o) forms a real, inverted, magnified image A′B′ just inside the focal point of the eyepiece (short f_e). Eyepiece acts as a simple magnifier forming final virtual inverted image A″B″ at D = 25 cm. Angular magnification M = m_o × m_e = (v_o / u_o)(1 + D / f_e) ≈ (L / f_o)(1 + D / f_e) (with negative sign denoting inverted image).\n(b) M = −(20 / 2)(1 + 25 / 5) = −10 × 6 = −60 (magnitude 60).',
    orStepMarks: [
      {label: 'Image formation stages by objective and eyepiece', marks: 1},
      {label: 'Derivation of m_o ≈ −L/f_o and m_e = 1 + D/f_e', marks: 1},
      {label: 'Final formula M = −(L/f_o)(1 + D/f_e)', marks: 1},
      {label: 'Correct substitution for L, f_o, f_e, D', marks: 1},
      {label: 'Final magnification M = −60', marks: 1},
    ],
    orFinalAnswerValue: 'M = −60 (magnitude 60)',
    orExaminerCheckpoints: ['Negative sign denotes inverted final image relative to the object.'],
  },
  'phy-2026-33': {
    orModelAnswer:
      '(a) Principle: Mutual induction between primary and secondary coils wound on a laminated soft-iron core. By Faraday’s Law, V_p = −N_p(dΦ/dt) and V_s = −N_s(dΦ/dt), yielding V_s / V_p = N_s / N_p. Losses: (i) Eddy current loss (minimised by laminated core sheets), (ii) Copper/Joule loss (thick copper windings), (iii) Hysteresis loss (soft iron core).\n(b) Turns ratio N_p / N_s = V_p / V_s = 2200 / 220 = 10 : 1. Ideal power P_p = P_s = 4400 W ⇒ I_p = P_p / V_p = 4400 / 2200 = 2 A.',
    orStepMarks: [
      {label: 'Mutual induction principle & Faraday derivation of V_s/V_p = N_s/N_p', marks: 1.5},
      {label: 'Two energy losses and their mitigation methods', marks: 1.5},
      {label: 'Turns ratio N_p : N_s = 10 : 1', marks: 1},
      {label: 'Primary current I_p = 2 A using P_p = P_s', marks: 1},
    ],
    orFinalAnswerValue: 'N_p : N_s = 10 : 1; I_p = 2 A',
    orExaminerCheckpoints: ['Verify step-down ratio N_p > N_s and note transformer works only on AC.'],
  },

  // ---------------- CHEMISTRY ----------------
  'chem-2026-21': {
    orModelAnswer:
      'S_N2 (Bimolecular Nucleophilic Substitution) proceeds in one concerted step via a pentacoordinate transition state [HO···CH₃···Cl]⁻ where C–O bond formation and C–Cl bond cleavage happen simultaneously from the backside (180° opposite to Cl). Rate = k[CH₃Cl][OH⁻] (2nd order). It produces complete Walden inversion. Reactivity: 1° > 2° > 3° due to minimal steric hindrance around α-carbon.',
    orStepMarks: [
      {label: 'Concerted backside attack & transition state description', marks: 0.5},
      {label: 'Rate law = k[CH₃Cl][OH⁻]', marks: 0.5},
      {label: 'Walden inversion stereochemical outcome', marks: 0.5},
      {label: 'Steric hindrance reason for 1° > 2° > 3°', marks: 0.5},
    ],
    orFinalAnswerValue: 'Rate = k[R-X][Nu⁻]; complete inversion; 1° > 2° > 3°',
    orExaminerCheckpoints: ['Highlight absence of carbocation intermediate.'],
  },
  'chem-2026-25': {
    orModelAnswer:
      'Ni²⁺ has 3d⁸ configuration (two unpaired electrons in free ion).\n(a) [Ni(CN)₄]²⁻: Strong-field CN⁻ forces pairing of the two 3d electrons, leaving one empty 3d orbital → dsp² hybridisation, Square Planar geometry, zero unpaired e⁻ → Diamagnetic (μ = 0 BM).\n(b) [NiCl₄]²⁻: Weak-field Cl⁻ does not pair electrons → sp³ hybridisation, Tetrahedral geometry, 2 unpaired e⁻ → Paramagnetic (μ = √(2×4) = √8 ≈ 2.83 BM).',
    orStepMarks: [
      {label: 'Ni²⁺ 3d⁸ electronic configuration', marks: 0.5},
      {label: '[Ni(CN)₄]²⁻: dsp², square planar, diamagnetic (0 BM)', marks: 1.25},
      {label: '[NiCl₄]²⁻: sp³, tetrahedral, paramagnetic (2.83 BM)', marks: 1.25},
    ],
    orFinalAnswerValue: '[Ni(CN)₄]²⁻: dsp², 0 BM; [NiCl₄]²⁻: sp³, 2.83 BM',
    orExaminerCheckpoints: ['Award credit for √8 BM or 2.83 BM.'],
  },
  'chem-2026-28': {
    orModelAnswer:
      '(a) Preparation of KMnO₄:\nStep 1 (Fusion in alkaline medium): 2 MnO₂ + 4 KOH + O₂ → 2 K₂MnO₄ + 2 H₂O (dark green manganate).\nStep 2 (Disproportionation in neutral/acidic medium): 3 MnO₄²⁻ + 4 H⁺ → 2 MnO₄⁻ + MnO₂ + 2 H₂O (purple permanganate).\n(b) Oxidation of oxalate in acidic medium: 2 MnO₄⁻ + 5 C₂O₄²⁻ + 16 H⁺ → 2 Mn²⁺ + 10 CO₂ + 8 H₂O.',
    orStepMarks: [
      {label: 'Step 1 balanced fusion equation to K₂MnO₄', marks: 1},
      {label: 'Step 2 disproportionation equation to KMnO₄', marks: 1},
      {label: 'Balanced ionic oxidation of C₂O₄²⁻ to CO₂', marks: 1},
    ],
    orFinalAnswerValue: '2 MnO₄⁻ + 5 C₂O₄²⁻ + 16 H⁺ → 2 Mn²⁺ + 10 CO₂ + 8 H₂O',
    orExaminerCheckpoints: ['Check stoichiometric balance of atoms and charges on both sides.'],
  },
  'chem-2026-31': {
    orModelAnswer:
      '(a) Aldol condensation: 2 CH₃CHO —(dil. NaOH)→ CH₃CH(OH)CH₂CHO —(Δ, −H₂O)→ CH₃CH=CHCHO (but-2-enal).\n(b) Cannizzaro reaction: 2 HCHO + conc. KOH → CH₃OH + HCOOK (disproportionation of aldehyde lacking α-H).\n(c) Gabriel phthalimide: Phthalimide + KOH → Potassium phthalimide + C₂H₅Br → N-ethylphthalimide —(aq. NaOH)→ CH₃CH₂NH₂ + Sodium phthalate.\n(d) HVZ reaction: CH₃CH₂COOH —(X₂/Red P, H₂O)→ CH₃CH(X)COOH (α-halopropanoic acid).',
    orStepMarks: [
      {label: 'Aldol condensation & dehydration to but-2-enal', marks: 1.5},
      {label: 'Cannizzaro disproportionation products', marks: 1.5},
      {label: 'Gabriel phthalimide synthesis of ethanamine', marks: 1},
      {label: 'HVZ α-halogenation equation', marks: 1},
    ],
    orFinalAnswerValue: 'But-2-enal; CH₃OH + HCOOK; CH₃CH₂NH₂; CH₃CH(X)COOH',
    orExaminerCheckpoints: ['Verify correct reagent conditions for every named reaction.'],
  },
  'chem-2026-32': {
    orModelAnswer:
      '(a) (i) [Co(NH₃)₅(CO₃)]Cl: Pentaamminecarbonatocobalt(III) chloride. (ii) K₃[Fe(C₂O₄)₃]: Potassium trioxalatoferrate(III).\n(b) Linkage isomerism arises from ambidentate ligands coordinating via different donor atoms (e.g., [Co(NH₃)₅(NO₂)]²⁺ vs [Co(NH₃)₅(ONO)]²⁺). Coordination isomerism arises from ligand exchange between cationic and anionic complex ions (e.g., [Co(NH₃)₆][Cr(CN)₆] vs [Cr(NH₃)₆][Co(CN)₆]).\n(c) Ti³⁺ (3d¹) absorbs visible light for d–d transition (purple colour); Sc³⁺ (3d⁰) lacks d-electrons, so no d–d transition is possible (colourless).',
    orStepMarks: [
      {label: 'Correct IUPAC names for both complexes', marks: 2},
      {label: 'Definitions and valid examples of both isomerisms', marks: 2},
      {label: 'd–d transition explanation for Ti³⁺ vs Sc³⁺', marks: 1},
    ],
    orFinalAnswerValue: 'Pentaamminecarbonatocobalt(III) chloride; Potassium trioxalatoferrate(III)',
    orExaminerCheckpoints: ['Verify Roman numeral oxidation states (III) in both IUPAC names.'],
  },
  'chem-2026-33': {
    orModelAnswer:
      '(a) Kohlrausch’s Law: Limiting molar conductivity of an electrolyte equals the sum of limiting ionic conductivities of its cations and anions (Λ°_m = ν_+λ°_+ + ν_-λ°_-).\nΛ°_m(CH₃COOH) = Λ°_m(CH₃COONa) + Λ°_m(HCl) − Λ°_m(NaCl) = 91.0 + 425.9 − 126.4 = 390.5 S cm² mol⁻¹.\n(b) Charge Q = I × t = 1.5 × (10 × 60) = 900 C. Reaction: Cu²⁺ + 2e⁻ → Cu (2 F deposits 63.5 g). Mass deposited m = (63.5 × 900) / (2 × 96500) = 0.296 g.',
    orStepMarks: [
      {label: 'Kohlrausch’s Law statement', marks: 1},
      {label: 'Calculation Λ°_m(CH₃COOH) = 390.5 S cm² mol⁻¹', marks: 1.5},
      {label: 'Total charge Q = I·t = 900 C', marks: 1},
      {label: 'Stoichiometry (2 F / mol Cu) and mass = 0.296 g', marks: 1.5},
    ],
    orFinalAnswerValue: '390.5 S cm² mol⁻¹; 0.296 g Cu',
    orExaminerCheckpoints: ['Deduct ½ mark if minutes are not converted to seconds (600 s).'],
  },

  // ---------------- BIOLOGY ----------------
  'bio-2026-17': {
    orModelAnswer:
      'Geitonogamy is the transfer of pollen grains from the anther to the stigma of another flower belonging to the same plant. Functionally, it resembles cross-pollination because it requires an external pollinating agent (wind, water, or insects). Genetically, it is identical to autogamy (self-pollination) because both pollen and ovule come from the exact same parent plant.',
    orStepMarks: [
      {label: 'Definition & functional similarity to cross-pollination (agent needed)', marks: 1},
      {label: 'Genetic equivalence to autogamy (same parent genotype)', marks: 1},
    ],
    orFinalAnswerValue: 'Functionally cross-pollination; genetically autogamy (same plant)',
    orExaminerCheckpoints: ['Mention both external pollinating agent and identical genetic source.'],
  },
  'bio-2026-23': {
    orModelAnswer:
      'Agarose gel electrophoresis resolves DNA fragments by size across a porous agarose matrix under an electric field. Being negatively charged (phosphate backbone), DNA moves toward the positive anode (+); smaller fragments travel farther through gel pores. Stained with Ethidium Bromide (EtBr), fragments fluoresce bright orange under UV light. Elution is the extraction/cutting out of desired separated DNA bands from the agarose gel.',
    orStepMarks: [
      {label: 'Size-based migration of negative DNA toward anode (+)', marks: 1},
      {label: 'EtBr staining and bright-orange UV visualisation', marks: 1},
      {label: 'Definition of elution (band excision & extraction)', marks: 1},
    ],
    orFinalAnswerValue: 'Smaller fragments move farthest toward (+); EtBr + UV → orange bands',
    orExaminerCheckpoints: ['Explicitly mention anode polarity and sieving effect of agarose.'],
  },
  'bio-2026-27': {
    orModelAnswer:
      'Bt Cotton incorporates genes from Bacillus thuringiensis coding for inactive insecticidal protoxin crystals (cryIAc and cryIIAb control cotton bollworms; cryIAb controls corn borer). Inside the bacterium, the protein remains in an inactive crystalline protoxin form. Once ingested by the insect, the alkaline gut pH solubilises the crystals and converts protoxin into active toxin, creating pores in midgut epithelial cells causing swelling, lysis, and pest death.',
    orStepMarks: [
      {label: 'Bacterium name & specific cry genes (IAc/IIAb vs IAb)', marks: 1},
      {label: 'Inactive protoxin state inside bacterium', marks: 1},
      {label: 'Alkaline midgut activation causing cell lysis & death', marks: 1},
    ],
    orFinalAnswerValue: 'Bacillus thuringiensis; cryIAc/cryIIAb (bollworm), cryIAb (corn borer)',
    orExaminerCheckpoints: ['Require alkaline gut pH activation explanation.'],
  },
  'bio-2026-31': {
    orModelAnswer:
      'Hershey and Chase grew two batches of T2 bacteriophages: one with radioactive ³²P (labels DNA, absent in protein) and another with radioactive ³⁵S (labels protein coat, absent in DNA).\n1. Infection: Both phage batches infected E. coli cells.\n2. Blending: Vigorous agitation detached empty phage protein coats from bacterial walls.\n3. Centrifugation: Heavier infected bacteria settled in the pellet; lighter phage coats stayed in the supernatant.\nResult: ³²P was found inside bacterial pellets while ³⁵S stayed in the supernatant — proving DNA alone enters the host and acts as genetic material.',
    orStepMarks: [
      {label: 'Dual labelling rationale (³²P → DNA, ³⁵S → protein)', marks: 1.5},
      {label: 'Three procedural steps: Infection, Blending, Centrifugation', marks: 2},
      {label: 'Interpretation: ³²P in pellet proves DNA is genetic material', marks: 1.5},
    ],
    orFinalAnswerValue: '³²P inside bacterial pellet confirms DNA is the genetic material',
    orExaminerCheckpoints: ['Check exact assignment of ³²P vs ³⁵S isotopes.'],
  },
  'bio-2026-32': {
    orModelAnswer:
      '(a) Spermatogenesis vs Oogenesis:\n• Site: Seminiferous tubules vs Ovaries.\n• Onset: Puberty vs Embryonic fetal life.\n• Cytokinesis: Equal division vs Unequal division (polar bodies).\n• Output per primary gametocyte: 4 functional haploid spermatozoa vs 1 functional ovum (+ polar bodies).\n(b) At puberty, hypothalamic GnRH rises, stimulating anterior pituitary to release LH (acts on Leydig cells → androgens/testosterone triggering spermatogenesis) and FSH (acts on Sertoli cells → factors assisting spermiogenesis).',
    orStepMarks: [
      {label: 'Four accurate comparison points between spermatogenesis & oogenesis', marks: 3},
      {label: 'GnRH → LH (Leydig/androgens) & FSH (Sertoli/spermiogenesis)', marks: 2},
    ],
    orFinalAnswerValue: '4 sperms vs 1 ovum; GnRH drives LH (Leydig) and FSH (Sertoli)',
    orExaminerCheckpoints: ['Verify correct pairing of LH→Leydig and FSH→Sertoli.'],
  },
  'bio-2026-33': {
    orModelAnswer:
      '(a) Species–Area Relationship: S = CA^Z; log S = log C + Z log A (linear log-log graph). Slope Z typically ranges 0.1–0.2 regardless of taxonomic group/region; for very large continental areas it rises to 0.6–1.2 (e.g., 1.15 for frugivorous birds & mammals in tropical forests).\n(b) Five Decomposition Steps: Fragmentation (detritivores break detritus), Leaching (soluble inorganic nutrients seep into soil), Catabolism (bacterial/fungal enzymes degrade detritus), Humification (dark amorphous humus), Mineralisation (release of inorganic nutrients).',
    orStepMarks: [
      {label: 'Equations S = CA^Z and log S = log C + Z log A', marks: 1.5},
      {label: 'Typical Z ranges (0.1–0.2 vs 0.6–1.2 / 1.15)', marks: 1},
      {label: 'Five named decomposition steps with brief action', marks: 2.5},
    ],
    orFinalAnswerValue: 'log S = log C + Z log A; Fragmentation→Leaching→Catabolism→Humification→Mineralisation',
    orExaminerCheckpoints: ['Require exact sequence of all five decomposition steps.'],
  },

  // ---------------- MATHEMATICS ----------------
  'math-2026-23': {
    orModelAnswer:
      'Direction vectors: b₁ = î + 2ĵ + 2k̂ (|b₁| = √(1+4+4) = 3) and b₂ = 3î + 2ĵ + 6k̂ (|b₂| = √(9+4+36) = 7). Dot product b₁·b₂ = 3 + 4 + 12 = 19. Hence cos θ = 19 / (3 × 7) = 19/21 ⇒ θ = cos⁻¹(19/21).',
    orStepMarks: [
      {label: 'Extracting b₁, b₂ and computing magnitudes 3 and 7', marks: 1},
      {label: 'Evaluating dot product 19 and final θ = cos⁻¹(19/21)', marks: 1},
    ],
    orFinalAnswerValue: 'θ = cos⁻¹(19 / 21)',
    orExaminerCheckpoints: ['Take absolute value in numerator for acute angle.'],
  },
  'math-2026-25': {
    orModelAnswer:
      'Let x = units of Product A, y = units of Product B.\nMaximize Profit Z = 50x + 40y\nSubject to constraints:\n• Cutting: 2x + y ≤ 12\n• Polishing: x + 2y ≤ 10\n• Non-negativity: x ≥ 0, y ≥ 0.',
    orStepMarks: [
      {label: 'Defining variables & objective Z = 50x + 40y', marks: 0.5},
      {label: 'Resource inequalities 2x + y ≤ 12 and x + 2y ≤ 10', marks: 1},
      {label: 'Non-negativity constraints x ≥ 0, y ≥ 0', marks: 0.5},
    ],
    orFinalAnswerValue: 'Max Z = 50x + 40y; 2x + y ≤ 12, x + 2y ≤ 10, x, y ≥ 0',
    orExaminerCheckpoints: ['Deduct ½ mark if non-negativity constraints are omitted.'],
  },
  'math-2026-27': {
    orModelAnswer:
      'f′(x) = 6x² − 18x + 12 = 6(x − 1)(x − 2). Critical points: x = 1, 2.\nSign chart:\n• (−∞, 1): f′(x) > 0 (strictly increasing)\n• (1, 2): f′(x) < 0 (strictly decreasing)\n• (2, ∞): f′(x) > 0 (strictly increasing).\nHence strictly increasing on (−∞, 1) ∪ (2, ∞) and strictly decreasing on (1, 2).',
    orStepMarks: [
      {label: 'Differentiating and factoring f′(x) = 6(x − 1)(x − 2)', marks: 1},
      {label: 'Finding critical points x = 1, 2 & sign chart', marks: 1},
      {label: 'Stating correct open intervals for inc/dec', marks: 1},
    ],
    orFinalAnswerValue: 'Inc: (−∞, 1) ∪ (2, ∞); Dec: (1, 2)',
    orExaminerCheckpoints: ['Accept closed or open intervals per CBSE convention if sign analysis is sound.'],
  },
  'math-2026-29': {
    orModelAnswer:
      'Rewrite dy/dx = (y/x) + √(1 + (y/x)²). Put y = vx ⇒ v + x(dv/dx) = v + √(1 + v²) ⇒ dv / √(1 + v²) = dx / x. Integrating both sides: ln|v + √(1 + v²)| = ln|x| + ln C ⇒ v + √(1 + v²) = Cx. Substituting v = y/x yields y + √(x² + y²) = Cx².',
    orStepMarks: [
      {label: 'Substituting y = vx and reducing to separable form', marks: 1},
      {label: 'Integrating dv/√(1+v²) = dx/x cleanly', marks: 1},
      {label: 'Back-substituting v = y/x → y + √(x² + y²) = Cx²', marks: 1},
    ],
    orFinalAnswerValue: 'y + √(x² + y²) = Cx²',
    orExaminerCheckpoints: ['Don’t omit constant of integration C.'],
  },
  'math-2026-31': {
    orModelAnswer:
      'Feasible triangle bounded by corner points A(0, 5), B(4, 3), and C(0, 6):\n• At A(0, 5): Z = 6(0) + 4(5) = 20\n• At B(4, 3): Z = 6(4) + 4(3) = 36 (Maximum)\n• At C(0, 6): Z = 6(0) + 4(6) = 24.\nSince the feasible region is bounded, Z attains its maximum value of 36 at (4, 3).',
    orStepMarks: [
      {label: 'Identifying feasible region & intersection B(4, 3)', marks: 1},
      {label: 'Evaluating Z at all three corner points', marks: 1.5},
      {label: 'Concluding Max Z = 36 at (4, 3)', marks: 0.5},
    ],
    orFinalAnswerValue: 'Max Z = 36 at (4, 3)',
    orExaminerCheckpoints: ['Check corner-point table clearly shows all 3 vertices.'],
  },
  'math-2026-33': {
    orModelAnswer:
      'Let I = ∫₀^π [x tan x / (sec x + tan x)] dx. Using ∫₀^a f(x)dx = ∫₀^a f(a − x)dx:\nI = ∫₀^π [(π − x) tan x / (sec x + tan x)] dx.\nAdding both: 2I = π ∫₀^π [tan x / (sec x + tan x)] dx = π ∫₀^π [sin x / (1 + sin x)] dx = π ∫₀^π [1 − 1/(1 + sin x)] dx.\nUsing 1 + sin x = 1 + cos(π/2 − x) = 2 cos²(π/4 − x/2), we get ∫₀^π [1/(1 + sin x)] dx = [−tan(π/4 − x/2)]₀^π = −tan(−π/4) + tan(π/4) = 1 + 1 = 2.\nThus 2I = π(π − 2) ⇒ I = (π/2)(π − 2).',
    orStepMarks: [
      {label: 'Applying King’s property and adding to get 2I', marks: 1.5},
      {label: 'Simplifying integrand to 1 − 1/(1 + sin x)', marks: 1},
      {label: 'Evaluating ∫₀^π dx/(1+sin x) = 2 via half-angle form', marks: 1.5},
      {label: 'Final exact result I = (π/2)(π − 2)', marks: 1},
    ],
    orFinalAnswerValue: 'I = (π/2)(π − 2)',
    orExaminerCheckpoints: ['Accept any rigorous equivalent trig substitution yielding π(π − 2)/2.'],
  },
  'math-2026-35': {
    orModelAnswer:
      'Total outcomes for 2 cards without replacement: 52 × 51. X ∈ {0, 1, 2}:\n• P(X = 0) = (48/52)(47/51) = 188/221\n• P(X = 1) = 2 × (4/52)(48/51) = 32/221\n• P(X = 2) = (4/52)(3/51) = 1/221.\nCheck sum: (188 + 32 + 1)/221 = 1.\nMean E(X) = 0 + 32/221 + 2/221 = 34/221 = 2/13.\nE(X²) = 0 + 32/221 + 4/221 = 36/221.\nVar(X) = 36/221 − (2/13)² = (36 − 5.23...): exact = (36×13 − 4×17)/(221×13) = (468 − 68)/2873 = 400/2873.',
    orStepMarks: [
      {label: 'Correct P(X=0), P(X=1), P(X=2) with sum = 1', marks: 2},
      {label: 'Computing Mean E(X) = 2/13', marks: 1.5},
      {label: 'Computing Variance Var(X) = 400/2873', marks: 1.5},
    ],
    orFinalAnswerValue: 'Mean = 2/13; Var = 400/2873',
    orExaminerCheckpoints: ['Ensure fractions are reduced cleanly (188/221, 32/221, 1/221).'],
  },
};
