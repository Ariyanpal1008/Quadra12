import type {DiagramMetadata} from '../v3Diagrams';

/**
 * Quadra 12 v3.5 — Additional high-contrast, print-safe inline SVG diagrams & graphs
 * for the 2026–27 CBSE-identical SQP Archive, 720-Q Practice Mode, and Timed OMR.
 */
export const V35_EXTRA_DIAGRAMS: Record<string, DiagramMetadata> = {
  // ======================= PHYSICS (042) =======================
  'phy-v35-prism-tir': {
    id: 'phy-v35-prism-tir',
    subjectId: 'physics',
    title: '180° Total Internal Reflection in a 45°–90°–45° Prism',
    caption: 'Normal entry at hypotenuse; double TIR at both 45° legs (i = 45° > i_c ≈ 41.8° for n = 1.5).',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="45-90-45 degree glass prism showing 180 degree total internal reflection">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <polygon points="120,195 320,195 220,95" fill="#EFF6FF" stroke="#1E293B" stroke-width="2.2"/>
  <text x="142" y="187" font-family="sans-serif" font-size="10.5" font-weight="600" fill="#1E293B">45°</text>
  <text x="278" y="187" font-family="sans-serif" font-size="10.5" font-weight="600" fill="#1E293B">45°</text>
  <text x="211" y="118" font-family="sans-serif" font-size="10.5" font-weight="600" fill="#1E293B">90°</text>
  <line x1="170" y1="230" x2="170" y2="145" stroke="#DC2626" stroke-width="2.2"/>
  <polygon points="170,175 165,185 175,185" fill="#DC2626"/>
  <line x1="170" y1="145" x2="270" y2="145" stroke="#DC2626" stroke-width="2.2"/>
  <polygon points="225,145 215,140 215,150" fill="#DC2626"/>
  <line x1="270" y1="145" x2="270" y2="230" stroke="#DC2626" stroke-width="2.2"/>
  <polygon points="270,198 265,188 275,188" fill="#DC2626"/>
  <line x1="145" y1="120" x2="195" y2="170" stroke="#64748B" stroke-width="1" stroke-dasharray="4,3"/>
  <line x1="295" y1="120" x2="245" y2="170" stroke="#64748B" stroke-width="1" stroke-dasharray="4,3"/>
  <text x="16" y="34" font-family="sans-serif" font-size="12" font-weight="700" fill="#1E293B">Porro Prism (180° Deviation)</text>
  <text x="16" y="54" font-family="monospace" font-size="10.5" fill="#A64B33">n = 1.5  ⇒  sin i_c = 1/1.5 = 0.667</text>
  <text x="16" y="72" font-family="monospace" font-size="10.5" fill="#3D6B4F">i_c = 41.8°  &lt;  i = 45°  (TIR occurs)</text>
  <text x="115" y="228" font-family="sans-serif" font-size="10" font-weight="600" fill="#DC2626">Incident Ray</text>
  <text x="278" y="228" font-family="sans-serif" font-size="10" font-weight="600" fill="#DC2626">Emergent Ray</text>
</svg>`,
  },
  'phy-v35-cell-vi-graph': {
    id: 'phy-v35-cell-vi-graph',
    subjectId: 'physics',
    title: 'Terminal Potential Difference (V) vs Current (I) Graph',
    caption: 'Linear relation V = E − I r: y-intercept gives EMF E = 2.4 V; x-intercept gives I_sc = 4.0 A (r = 0.6 Ω).',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Graph of terminal voltage V versus current I for a primary cell">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <line x1="70" y1="190" x2="390" y2="190" stroke="#1E293B" stroke-width="1.9"/>
  <line x1="70" y1="28" x2="70" y2="190" stroke="#1E293B" stroke-width="1.9"/>
  <line x1="70" y1="62" x2="330" y2="190" stroke="#1D4ED8" stroke-width="2.6"/>
  <circle cx="70" cy="62" r="4.5" fill="#A64B33"/>
  <circle cx="330" cy="190" r="4.5" fill="#A64B33"/>
  <text x="80" y="66" font-family="monospace" font-size="11" font-weight="700" fill="#A64B33">E = 2.4 V (y-intercept)</text>
  <text x="292" y="210" font-family="monospace" font-size="11" font-weight="700" fill="#A64B33">4.0 A (I_sc)</text>
  <text x="16" y="42" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">V (V)</text>
  <text x="355" y="210" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">I (A)</text>
  <text x="195" y="108" font-family="monospace" font-size="11" fill="#1D4ED8">Slope = −r = −0.6 Ω</text>
  <text x="165" y="228" font-family="monospace" font-size="10.5" fill="#334155">V = E − I r</text>
</svg>`,
  },
  'phy-v35-lcr-resonance': {
    id: 'phy-v35-lcr-resonance',
    subjectId: 'physics',
    title: 'Series LCR Circuit Resonance Curve (I vs ω)',
    caption: 'Current peaks sharply at ω₀ = 1/√(LC) where X_L = X_C and Z_min = R.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Series LCR current versus angular frequency resonance curve">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <line x1="60" y1="192" x2="405" y2="192" stroke="#1E293B" stroke-width="1.8"/>
  <line x1="60" y1="26" x2="60" y2="192" stroke="#1E293B" stroke-width="1.8"/>
  <path d="M 70 186 Q 170 180 205 112 T 230 42 T 255 112 Q 290 180 390 186" fill="none" stroke="#1D4ED8" stroke-width="2.5"/>
  <path d="M 70 188 Q 160 184 195 148 T 230 98 T 265 148 Q 300 184 390 188" fill="none" stroke="#A64B33" stroke-width="2" stroke-dasharray="5,4"/>
  <line x1="230" y1="42" x2="230" y2="192" stroke="#3D6B4F" stroke-width="1.4" stroke-dasharray="4,3"/>
  <line x1="196" y1="108" x2="264" y2="108" stroke="#3D6B4F" stroke-width="1.5"/>
  <text x="230" y="210" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="#3D6B4F">ω₀ = 1/√(LC)</text>
  <text x="272" y="111" font-family="monospace" font-size="10" fill="#3D6B4F">Bandwidth 2Δω</text>
  <text x="274" y="56" font-family="sans-serif" font-size="10.5" font-weight="600" fill="#1D4ED8">Small R (sharp, high Q)</text>
  <text x="274" y="90" font-family="sans-serif" font-size="10.5" font-weight="600" fill="#A64B33">Large R (broad)</text>
  <text x="16" y="42" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">I_rms</text>
  <text x="372" y="210" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">ω</text>
</svg>`,
  },
  'phy-v35-rc-phasor': {
    id: 'phy-v35-rc-phasor',
    subjectId: 'physics',
    title: 'Series R–C AC Circuit Phasor Diagram',
    caption: 'Current leads source voltage by phase angle φ where tan φ = X_C / R and power factor cos φ = R / Z.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Phasor diagram for series RC AC circuit">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <line x1="80" y1="70" x2="310" y2="70" stroke="#1E293B" stroke-width="2.2"/>
  <polygon points="310,70 298,64 298,76" fill="#1E293B"/>
  <text x="318" y="74" font-family="sans-serif" font-size="11.5" font-weight="700" fill="#1E293B">V_R = I R,  I</text>
  <line x1="80" y1="70" x2="80" y2="195" stroke="#1D4ED8" stroke-width="2.2"/>
  <polygon points="80,195 74,183 86,183" fill="#1D4ED8"/>
  <text x="16" y="142" font-family="sans-serif" font-size="11" font-weight="700" fill="#1D4ED8">V_C</text>
  <text x="16" y="158" font-family="monospace" font-size="9.5" fill="#1D4ED8">−90°</text>
  <line x1="80" y1="70" x2="260" y2="195" stroke="#A64B33" stroke-width="2.6"/>
  <polygon points="260,195 247,192 254,182" fill="#A64B33"/>
  <line x1="260" y1="70" x2="260" y2="195" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="4,3"/>
  <line x1="80" y1="195" x2="260" y2="195" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="4,3"/>
  <path d="M 135 70 A 55 55 0 0 1 124 102" fill="none" stroke="#3D6B4F" stroke-width="2"/>
  <text x="142" y="96" font-family="monospace" font-size="12" font-weight="700" fill="#3D6B4F">φ</text>
  <text x="195" y="142" font-family="monospace" font-size="11" font-weight="700" fill="#A64B33">V = √(V_R² + V_C²)</text>
  <text x="80" y="224" font-family="monospace" font-size="10.5" fill="#334155">tan φ = X_C / R  ·  P_avg = V_rms I_rms cos φ</text>
</svg>`,
  },
  'phy-v35-photoelectric-iv': {
    id: 'phy-v35-photoelectric-iv',
    subjectId: 'physics',
    title: 'Photocurrent vs Collector Plate Potential (V)',
    caption: 'Higher light intensity increases saturation current without altering stopping potential V₀.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Photocurrent versus collector plate potential graph for two intensities">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <line x1="40" y1="186" x2="405" y2="186" stroke="#1E293B" stroke-width="1.8"/>
  <line x1="175" y1="26" x2="175" y2="210" stroke="#1E293B" stroke-width="1.8"/>
  <path d="M 92 186 Q 130 178 175 112 Q 230 62 390 60" fill="none" stroke="#1D4ED8" stroke-width="2.4"/>
  <path d="M 92 186 Q 138 182 175 144 Q 235 116 390 115" fill="none" stroke="#A64B33" stroke-width="2.2"/>
  <circle cx="92" cy="186" r="4" fill="#3D6B4F"/>
  <text x="64" y="206" font-family="monospace" font-size="10.5" font-weight="700" fill="#3D6B4F">−V₀</text>
  <text x="272" y="52" font-family="sans-serif" font-size="10.5" font-weight="700" fill="#1D4ED8">Intensity I₂ &gt; I₁</text>
  <text x="292" y="108" font-family="sans-serif" font-size="10.5" font-weight="700" fill="#A64B33">Intensity I₁</text>
  <text x="182" y="38" font-family="sans-serif" font-size="10.5" font-weight="700" fill="#1E293B">Photocurrent</text>
  <text x="320" y="206" font-family="sans-serif" font-size="10.5" font-weight="700" fill="#1E293B">Collector Potential (+V)</text>
  <text x="175" y="226" font-family="monospace" font-size="10" fill="#334155">Retarding potential stops fastest photoelectrons at K_max = e V₀</text>
</svg>`,
  },
  'phy-v35-gauss-hemisphere': {
    id: 'phy-v35-gauss-hemisphere',
    subjectId: 'physics',
    title: 'Gaussian Flux Through a Hollow Hemisphere',
    caption: 'Point charge +q placed at the flat-face centre; symmetry yields curved-surface flux Φ = q / (2ε₀).',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Hollow hemisphere with point charge +q at centre of flat circular base">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <path d="M 110 155 A 110 110 0 0 1 330 155" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="2.4"/>
  <path d="M 110 155 A 110 110 0 0 0 330 155" fill="none" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="5,4"/>
  <ellipse cx="220" cy="155" rx="110" ry="20" fill="#DBEAFE" fill-opacity="0.55" stroke="#1E293B" stroke-width="1.8"/>
  <circle cx="220" cy="155" r="9" fill="#DC2626"/>
  <text x="220" y="159" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFFFFF">+q</text>
  <line x1="220" y1="146" x2="220" y2="62" stroke="#A64B33" stroke-width="1.8"/>
  <polygon points="220,54 215,66 225,66" fill="#A64B33"/>
  <line x1="228" y1="148" x2="288" y2="92" stroke="#A64B33" stroke-width="1.8"/>
  <line x1="212" y1="148" x2="152" y2="92" stroke="#A64B33" stroke-width="1.8"/>
  <text x="220" y="28" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="#1D4ED8">Φ_hemisphere = q / (2ε₀)</text>
  <text x="220" y="218" text-anchor="middle" font-family="sans-serif" font-size="10.5" fill="#475569">Complete sphere (dashed) encloses +q → Total flux q/ε₀</text>
</svg>`,
  },
  'phy-v35-transformer': {
    id: 'phy-v35-transformer',
    subjectId: 'physics',
    title: 'Laminated Soft-Iron Core Transformer',
    caption: 'Ideal transformer ratio: V_s / V_p = N_s / N_p = I_p / I_s (conservation of power P_s = P_p).',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Step-up laminated core transformer schematic">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <rect x="135" y="45" width="170" height="145" rx="8" fill="#E2E8F0" stroke="#1E293B" stroke-width="2.2"/>
  <rect x="172" y="80" width="96" height="75" rx="4" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.8"/>
  <path d="M 92 75 L 135 75 C 148 75 148 92 135 92 C 148 92 148 109 135 109 C 148 109 148 126 135 126 C 148 126 148 143 135 143 L 92 143" fill="none" stroke="#1D4ED8" stroke-width="2.4"/>
  <path d="M 348 68 L 305 68 C 292 68 292 80 305 80 C 292 80 292 92 305 92 C 292 92 292 104 305 104 C 292 104 292 116 305 116 C 292 116 292 128 305 128 C 292 128 292 140 305 140 C 292 140 292 152 305 152 L 348 152" fill="none" stroke="#A64B33" stroke-width="2.4"/>
  <text x="58" y="104" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#1D4ED8">AC Input</text>
  <text x="58" y="120" font-family="monospace" font-size="10.5" fill="#1D4ED8">V_p, N_p</text>
  <text x="382" y="104" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#A64B33">Load</text>
  <text x="382" y="120" text-anchor="middle" font-family="monospace" font-size="10.5" fill="#A64B33">V_s, N_s</text>
  <text x="220" y="122" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="600" fill="#334155">Soft-Iron Core</text>
  <text x="220" y="218" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="#3D6B4F">V_s / V_p = N_s / N_p = I_p / I_s</text>
</svg>`,
  },

  // ======================= CHEMISTRY (043) =======================
  'chem-v35-kohlrausch-plot': {
    id: 'chem-v35-kohlrausch-plot',
    subjectId: 'chemistry',
    title: 'Molar Conductivity (Λ_m) vs √c Plot',
    caption: 'Strong electrolyte (KCl) obeys Debye-Hückel-Onsager linearity; weak electrolyte (CH₃COOH) rises steeply near c → 0.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Molar conductivity versus square root of concentration graph">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <line x1="65" y1="190" x2="400" y2="190" stroke="#1E293B" stroke-width="1.9"/>
  <line x1="65" y1="28" x2="65" y2="190" stroke="#1E293B" stroke-width="1.9"/>
  <line x1="65" y1="62" x2="365" y2="122" stroke="#1D4ED8" stroke-width="2.5"/>
  <path d="M 80 42 Q 95 148 150 164 Q 240 176 365 180" fill="none" stroke="#A64B33" stroke-width="2.4"/>
  <text x="225" y="84" font-family="sans-serif" font-size="10.5" font-weight="700" fill="#1D4ED8">Strong: KCl (slope = −A)</text>
  <text x="155" y="154" font-family="sans-serif" font-size="10.5" font-weight="700" fill="#A64B33">Weak: CH₃COOH</text>
  <text x="20" y="52" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">Λ_m</text>
  <text x="72" y="56" font-family="monospace" font-size="10" font-weight="700" fill="#3D6B4F">Λ_m°</text>
  <text x="330" y="210" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">√c (M¹/²)</text>
  <text x="120" y="228" font-family="monospace" font-size="10.5" fill="#334155">Λ_m = Λ_m° − A√c  (Kohlrausch’s Law)</text>
</svg>`,
  },
  'chem-v35-first-order-plot': {
    id: 'chem-v35-first-order-plot',
    subjectId: 'chemistry',
    title: 'First-Order Kinetics: log[R] vs Time (t)',
    caption: 'Straight line with negative slope −k / 2.303 and y-intercept log[R]₀.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="First-order reaction graph of log R versus time t">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <line x1="70" y1="190" x2="395" y2="190" stroke="#1E293B" stroke-width="1.9"/>
  <line x1="70" y1="28" x2="70" y2="190" stroke="#1E293B" stroke-width="1.9"/>
  <line x1="70" y1="54" x2="355" y2="176" stroke="#3D6B4F" stroke-width="2.6"/>
  <circle cx="70" cy="54" r="4" fill="#A64B33"/>
  <text x="80" y="56" font-family="monospace" font-size="11" font-weight="700" fill="#A64B33">log[R]₀</text>
  <text x="195" y="102" font-family="monospace" font-size="11.5" font-weight="700" fill="#3D6B4F">Slope = −k / 2.303</text>
  <text x="16" y="42" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">log[R]</text>
  <text x="348" y="210" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">Time (t)</text>
  <text x="115" y="228" font-family="monospace" font-size="10.5" fill="#334155">log[R] = log[R]₀ − (k / 2.303)·t  ·  t₁/₂ = 0.693 / k</text>
</svg>`,
  },
  'chem-v35-arrhenius-plot': {
    id: 'chem-v35-arrhenius-plot',
    subjectId: 'chemistry',
    title: 'Arrhenius Plot: ln k vs 1/T',
    caption: 'Slope = −E_a / R and y-intercept = ln A determine activation energy E_a.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Arrhenius plot of ln k versus reciprocal temperature">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <line x1="70" y1="190" x2="395" y2="190" stroke="#1E293B" stroke-width="1.9"/>
  <line x1="70" y1="28" x2="70" y2="190" stroke="#1E293B" stroke-width="1.9"/>
  <line x1="70" y1="50" x2="365" y2="178" stroke="#A64B33" stroke-width="2.6"/>
  <text x="80" y="54" font-family="monospace" font-size="11" font-weight="700" fill="#1E293B">ln A</text>
  <text x="200" y="102" font-family="monospace" font-size="11.5" font-weight="700" fill="#A64B33">Slope = −E_a / R</text>
  <text x="20" y="42" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">ln k</text>
  <text x="342" y="210" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">1 / T (K⁻¹)</text>
  <text x="120" y="228" font-family="monospace" font-size="10.5" fill="#334155">k = A e^(−E_a / RT)  ⇒  ln(k₂/k₁) = (E_a/R)(1/T₁ − 1/T₂)</text>
</svg>`,
  },
  'chem-v35-cft-octahedral': {
    id: 'chem-v35-cft-octahedral',
    subjectId: 'chemistry',
    title: 'Octahedral Crystal Field Splitting (t₂g & e_g)',
    caption: 'Five degenerate d-orbitals split into lower triplet t₂g (−0.4 Δ₀) and upper doublet e_g (+0.6 Δ₀).',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Octahedral crystal field splitting energy diagram showing t2g and eg orbitals">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <line x1="40" y1="126" x2="155" y2="126" stroke="#1E293B" stroke-width="2.2"/>
  <text x="97" y="146" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="600" fill="#334155">Free Ion (5 degenerate d)</text>
  <line x1="155" y1="126" x2="210" y2="126" stroke="#94A3B8" stroke-width="1.3" stroke-dasharray="4,3"/>
  <line x1="210" y1="126" x2="390" y2="126" stroke="#94A3B8" stroke-width="1.3" stroke-dasharray="4,3"/>
  <line x1="245" y1="68" x2="300" y2="68" stroke="#A64B33" stroke-width="3"/>
  <line x1="312" y1="68" x2="367" y2="68" stroke="#A64B33" stroke-width="3"/>
  <text x="306" y="54" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#A64B33">e_g (+0.6 Δ₀ = +3/5 Δ₀)</text>
  <line x1="230" y1="176" x2="275" y2="176" stroke="#1D4ED8" stroke-width="3"/>
  <line x1="284" y1="176" x2="329" y2="176" stroke="#1D4ED8" stroke-width="3"/>
  <line x1="338" y1="176" x2="383" y2="176" stroke="#1D4ED8" stroke-width="3"/>
  <text x="306" y="198" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#1D4ED8">t₂g (−0.4 Δ₀ = −2/5 Δ₀)</text>
  <line x1="205" y1="68" x2="205" y2="176" stroke="#3D6B4F" stroke-width="1.8"/>
  <text x="197" y="114" text-anchor="end" font-family="monospace" font-size="10.5" font-weight="700" fill="#3D6B4F">Δ₀</text>
  <text x="220" y="226" text-anchor="middle" font-family="monospace" font-size="10" fill="#334155">Barycentre = 0  ·  Δ₀ &gt; P (Low spin) vs Δ₀ &lt; P (High spin)</text>
</svg>`,
  },
  'chem-v35-sn2-mechanism': {
    id: 'chem-v35-sn2-mechanism',
    subjectId: 'chemistry',
    title: 'SN2 Concerted Backside Attack & Walden Inversion',
    caption: 'Single-step bimolecular mechanism via pentacoordinate transition state: Rate = k[R-X][Nu⁻].',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="SN2 nucleophilic substitution transition state and inversion of configuration">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <text x="48" y="122" font-family="monospace" font-size="12" font-weight="700" fill="#1D4ED8">HO⁻</text>
  <path d="M 78 118 L 118 118" stroke="#1D4ED8" stroke-width="2" stroke-dasharray="4,2"/>
  <polygon points="122,118 112,113 112,123" fill="#1D4ED8"/>
  <text x="132" y="122" font-family="sans-serif" font-size="13" font-weight="700" fill="#1E293B">C—Cl</text>
  <line x1="178" y1="118" x2="205" y2="118" stroke="#334155" stroke-width="1.8"/>
  <polygon points="209,118 200,113 200,123" fill="#334155"/>
  <rect x="218" y="68" width="102" height="100" rx="8" fill="#FDF8F6" stroke="#A64B33" stroke-width="1.6" stroke-dasharray="5,3"/>
  <text x="269" y="122" text-anchor="middle" font-family="monospace" font-size="11.5" font-weight="700" fill="#A64B33">HO···C···Cl</text>
  <text x="269" y="88" text-anchor="middle" font-family="sans-serif" font-size="9.5" fill="#A64B33">[TS]‡  (δ−  δ−)</text>
  <text x="269" y="152" text-anchor="middle" font-family="sans-serif" font-size="9.5" fill="#334155">Planar CH₃</text>
  <line x1="326" y1="118" x2="352" y2="118" stroke="#334155" stroke-width="1.8"/>
  <polygon points="356,118 347,113 347,123" fill="#334155"/>
  <text x="364" y="114" font-family="sans-serif" font-size="11.5" font-weight="700" fill="#3D6B4F">HO—C</text>
  <text x="364" y="132" font-family="monospace" font-size="10.5" fill="#64748B">+ Cl⁻</text>
  <text x="220" y="206" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="600" fill="#1E293B">Reactivity: 1° &gt; 2° &gt; 3° alkyl halides</text>
  <text x="220" y="226" text-anchor="middle" font-family="monospace" font-size="10" fill="#334155">Complete stereochemical inversion (umbrella flip)</text>
</svg>`,
  },

  // ======================= BIOLOGY (044) =======================
  'bio-v35-gel-electrophoresis': {
    id: 'bio-v35-gel-electrophoresis',
    subjectId: 'biology',
    title: 'Agarose Gel Electrophoresis Separation of DNA',
    caption: 'Negatively charged DNA migrates toward the positive anode (+); smallest fragments travel farthest.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Agarose gel electrophoresis tray showing DNA bands migrating toward anode">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <rect x="65" y="45" width="310" height="145" rx="8" fill="#EFF6FF" stroke="#1E293B" stroke-width="2"/>
  <rect x="85" y="65" width="14" height="22" fill="#1E293B"/>
  <rect x="85" y="106" width="14" height="22" fill="#1E293B"/>
  <rect x="85" y="147" width="14" height="22" fill="#1E293B"/>
  <text x="48" y="122" text-anchor="middle" font-family="monospace" font-size="16" font-weight="700" fill="#1D4ED8">−</text>
  <text x="394" y="122" text-anchor="middle" font-family="monospace" font-size="16" font-weight="700" fill="#DC2626">+</text>
  <rect x="135" y="69" width="8" height="16" fill="#A64B33"/>
  <rect x="200" y="69" width="7" height="16" fill="#A64B33"/>
  <rect x="275" y="69" width="6" height="16" fill="#A64B33"/>
  <rect x="330" y="69" width="5" height="16" fill="#A64B33"/>
  <rect x="150" y="110" width="8" height="16" fill="#3D6B4F"/>
  <rect x="242" y="110" width="6" height="16" fill="#3D6B4F"/>
  <rect x="315" y="110" width="5" height="16" fill="#3D6B4F"/>
  <rect x="168" y="151" width="8" height="16" fill="#1D4ED8"/>
  <rect x="288" y="151" width="6" height="16" fill="#1D4ED8"/>
  <line x1="120" y1="30" x2="345" y2="30" stroke="#1E293B" stroke-width="1.6"/>
  <polygon points="350,30 340,25 340,35" fill="#1E293B"/>
  <text x="232" y="23" text-anchor="middle" font-family="sans-serif" font-size="10.5" font-weight="700" fill="#1E293B">DNA Migration (Largest → Smallest)</text>
  <text x="128" y="212" font-family="sans-serif" font-size="10" fill="#475569">Largest bands near wells</text>
  <text x="272" y="212" font-family="sans-serif" font-size="10" fill="#475569">Smallest bands farthest</text>
  <text x="220" y="229" text-anchor="middle" font-family="monospace" font-size="9.5" fill="#334155">Stained with Ethidium Bromide (EtBr) → Orange bands under UV</text>
</svg>`,
  },
  'bio-v35-age-pyramids': {
    id: 'bio-v35-age-pyramids',
    subjectId: 'biology',
    title: 'Human Population Age Pyramids',
    caption: 'Expanding (broad pre-reproductive base), Stable (bell shape), and Declining (narrow urn base).',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Three population age pyramids: Expanding, Stable, and Declining">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <!-- Expanding -->
  <rect x="30" y="135" width="90" height="24" fill="#3D6B4F" rx="2"/>
  <rect x="48" y="108" width="54" height="24" fill="#65A30D" rx="2"/>
  <rect x="62" y="81" width="26" height="24" fill="#A3E635" rx="2"/>
  <text x="75" y="182" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">Expanding</text>
  <!-- Stable -->
  <rect x="178" y="135" width="76" height="24" fill="#1D4ED8" rx="2"/>
  <rect x="179" y="108" width="74" height="24" fill="#3B82F6" rx="2"/>
  <rect x="196" y="81" width="40" height="24" fill="#93C5FD" rx="2"/>
  <text x="216" y="182" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">Stable</text>
  <!-- Declining -->
  <rect x="332" y="135" width="48" height="24" fill="#A64B33" rx="2"/>
  <rect x="318" y="108" width="76" height="24" fill="#D97706" rx="2"/>
  <rect x="332" y="81" width="48" height="24" fill="#FCD34D" rx="2"/>
  <text x="356" y="182" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">Declining</text>
  <text x="220" y="34" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#1E293B">Age Distribution Pyramids (NCERT Ch 11)</text>
  <text x="220" y="218" text-anchor="middle" font-family="monospace" font-size="10" fill="#475569">Bottom: Pre-reproductive · Middle: Reproductive · Top: Post-reproductive</text>
</svg>`,
  },
  'bio-v35-dna-probe': {
    id: 'bio-v35-dna-probe',
    subjectId: 'biology',
    title: 'Radioactive ssDNA Probe Hybridization & Autoradiography',
    caption: 'Complementary base pairing locates normal vs mutated gene sequences (mutated clones fail to glow on X-ray film).',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="ssDNA radioactive probe binding to target gene vs missing mutated allele">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <rect x="30" y="55" width="175" height="125" rx="8" fill="#ECFDF5" stroke="#3D6B4F" stroke-width="1.8"/>
  <text x="117" y="76" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#3D6B4F">Normal Gene Clone</text>
  <text x="117" y="106" text-anchor="middle" font-family="monospace" font-size="10.5" fill="#1E293B">Target: 3′-T A C G G A-5′</text>
  <text x="117" y="128" text-anchor="middle" font-family="monospace" font-size="10.5" font-weight="700" fill="#1D4ED8">Probe*: 5′-A T G C C T-3′</text>
  <text x="117" y="158" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="600" fill="#3D6B4F">✓ Hybridizes → Dark Spot</text>
  <rect x="235" y="55" width="175" height="125" rx="8" fill="#FEF2F2" stroke="#A64B33" stroke-width="1.8"/>
  <text x="322" y="76" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#A64B33">Mutated Gene Clone</text>
  <text x="322" y="106" text-anchor="middle" font-family="monospace" font-size="10.5" fill="#1E293B">Target: 3′-T A C [×] A-5′</text>
  <text x="322" y="128" text-anchor="middle" font-family="monospace" font-size="10.5" font-weight="700" fill="#64748B">Probe*: 5′-A T G C C T-3′</text>
  <text x="322" y="158" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="600" fill="#A64B33">✗ No Binding → Blank Film</text>
  <text x="220" y="214" text-anchor="middle" font-family="monospace" font-size="10" fill="#334155">Detected via Autoradiography on photographic film</text>
</svg>`,
  },
  'bio-v35-embryo-sac': {
    id: 'bio-v35-embryo-sac',
    subjectId: 'biology',
    title: 'Mature Angiosperm Embryo Sac (7-Celled, 8-Nucleate)',
    caption: 'Chalazal pole holds 3 antipodals; central cell holds 2 polar nuclei; micropylar pole holds egg + 2 synergids.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Diagram of 7-celled 8-nucleate mature angiosperm embryo sac">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <ellipse cx="220" cy="120" rx="68" ry="96" fill="#F0FDF4" stroke="#1E293B" stroke-width="2.2"/>
  <circle cx="198" cy="56" r="10" fill="#BBF7D0" stroke="#3D6B4F" stroke-width="1.4"/>
  <circle cx="220" cy="48" r="10" fill="#BBF7D0" stroke="#3D6B4F" stroke-width="1.4"/>
  <circle cx="242" cy="56" r="10" fill="#BBF7D0" stroke="#3D6B4F" stroke-width="1.4"/>
  <circle cx="210" cy="116" r="9" fill="#BFDBFE" stroke="#1D4ED8" stroke-width="1.5"/>
  <circle cx="230" cy="116" r="9" fill="#BFDBFE" stroke="#1D4ED8" stroke-width="1.5"/>
  <circle cx="220" cy="166" r="11" fill="#FECACA" stroke="#DC2626" stroke-width="1.6"/>
  <circle cx="194" cy="182" r="9" fill="#FDE68A" stroke="#B45309" stroke-width="1.4"/>
  <circle cx="246" cy="182" r="9" fill="#FDE68A" stroke="#B45309" stroke-width="1.4"/>
  <text x="302" y="54" font-family="sans-serif" font-size="10.5" font-weight="700" fill="#3D6B4F">3 Antipodals (Chalazal)</text>
  <text x="302" y="120" font-family="sans-serif" font-size="10.5" font-weight="700" fill="#1D4ED8">2 Polar Nuclei (Central Cell)</text>
  <text x="302" y="168" font-family="sans-serif" font-size="10.5" font-weight="700" fill="#DC2626">Egg Cell (n)</text>
  <text x="302" y="190" font-family="sans-serif" font-size="10.5" font-weight="700" fill="#B45309">2 Synergids (Filiform)</text>
  <text x="20" y="122" font-family="monospace" font-size="10" fill="#475569">Micropylar end ↓</text>
</svg>`,
  },

  // ======================= MATHEMATICS (041) =======================
  'math-v35-circle-family': {
    id: 'math-v35-circle-family',
    subjectId: 'maths',
    title: 'Family of Concentric Circles (dy/dx = −x/y)',
    caption: 'Separating variables gives x dx + y dy = 0 ⇒ x² + y² = C, concentric circles centred at (0,0).',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Concentric circles family centered at the origin">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <line x1="80" y1="120" x2="360" y2="120" stroke="#1E293B" stroke-width="1.6"/>
  <line x1="220" y1="22" x2="220" y2="218" stroke="#1E293B" stroke-width="1.6"/>
  <circle cx="220" cy="120" r="30" fill="none" stroke="#1D4ED8" stroke-width="1.8"/>
  <circle cx="220" cy="120" r="56" fill="none" stroke="#3D6B4F" stroke-width="1.8"/>
  <circle cx="220" cy="120" r="82" fill="none" stroke="#A64B33" stroke-width="2"/>
  <line x1="220" y1="120" x2="278" y2="62" stroke="#475569" stroke-width="1.2" stroke-dasharray="4,3"/>
  <text x="292" y="58" font-family="monospace" font-size="10.5" font-weight="700" fill="#A64B33">x² + y² = C</text>
  <text x="366" y="124" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">x</text>
  <text x="226" y="30" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">y</text>
  <text x="16" y="218" font-family="monospace" font-size="10" fill="#334155">dy/dx = −x/y  ⇒  x² + y² = 2c</text>
</svg>`,
  },
  'math-v35-lpp-feasible-1': {
    id: 'math-v35-lpp-feasible-1',
    subjectId: 'maths',
    title: 'LPP Feasible Region (x + 2y ≥ 10, 3x + 4y ≤ 24)',
    caption: 'Shaded triangle bounded by corners (0,5), (4,3), and (0,6) in the first quadrant.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Feasible region triangle with corner points (0,5), (4,3), and (0,6)">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <line x1="70" y1="196" x2="395" y2="196" stroke="#1E293B" stroke-width="1.8"/>
  <line x1="70" y1="24" x2="70" y2="196" stroke="#1E293B" stroke-width="1.8"/>
  <polygon points="70,86 70,64 190,130" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2"/>
  <line x1="70" y1="86" x2="370" y2="196" stroke="#3D6B4F" stroke-width="1.8" stroke-dasharray="5,3"/>
  <line x1="70" y1="64" x2="310" y2="196" stroke="#A64B33" stroke-width="1.8"/>
  <circle cx="70" cy="64" r="4" fill="#A64B33"/>
  <circle cx="70" cy="86" r="4" fill="#3D6B4F"/>
  <circle cx="190" cy="130" r="4.5" fill="#1D4ED8"/>
  <text x="80" y="64" font-family="monospace" font-size="10.5" font-weight="700" fill="#A64B33">(0, 6)</text>
  <text x="80" y="92" font-family="monospace" font-size="10.5" font-weight="700" fill="#3D6B4F">(0, 5)</text>
  <text x="198" y="128" font-family="monospace" font-size="10.5" font-weight="700" fill="#1D4ED8">(4, 3)</text>
  <text x="275" y="188" font-family="monospace" font-size="9.5" fill="#A64B33">3x + 4y = 24</text>
  <text x="285" y="162" font-family="monospace" font-size="9.5" fill="#3D6B4F">x + 2y = 10</text>
  <text x="380" y="212" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">x</text>
  <text x="54" y="34" font-family="sans-serif" font-size="11" font-weight="700" fill="#1E293B">y</text>
</svg>`,
  },
  'math-v35-lpp-feasible-2': {
    id: 'math-v35-lpp-feasible-2',
    subjectId: 'maths',
    title: 'LPP Feasible Region (x + 3y ≤ 60, x + y ≥ 10, x ≤ y)',
    caption: 'Convex quadrilateral bounded by corners (0,10), (5,5), (15,15), and (0,20).',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Feasible quadrilateral for LPP constraints x+3y<=60, x+y>=10, x<=y">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <line x1="70" y1="196" x2="395" y2="196" stroke="#1E293B" stroke-width="1.8"/>
  <line x1="70" y1="24" x2="70" y2="196" stroke="#1E293B" stroke-width="1.8"/>
  <polygon points="70,136 100,166 160,106 70,76" fill="#DCFCE7" stroke="#3D6B4F" stroke-width="2.2"/>
  <line x1="70" y1="196" x2="220" y2="46" stroke="#1D4ED8" stroke-width="1.5" stroke-dasharray="4,3"/>
  <circle cx="70" cy="76" r="4" fill="#A64B33"/>
  <circle cx="70" cy="136" r="4" fill="#1D4ED8"/>
  <circle cx="100" cy="166" r="4" fill="#1D4ED8"/>
  <circle cx="160" cy="106" r="4" fill="#A64B33"/>
  <text x="80" y="72" font-family="monospace" font-size="10" font-weight="700" fill="#A64B33">(0, 20)</text>
  <text x="168" y="106" font-family="monospace" font-size="10" font-weight="700" fill="#A64B33">(15, 15)</text>
  <text x="108" y="174" font-family="monospace" font-size="10" font-weight="700" fill="#1D4ED8">(5, 5)</text>
  <text x="76" y="146" font-family="monospace" font-size="10" font-weight="700" fill="#1D4ED8">(0, 10)</text>
  <text x="230" y="54" font-family="monospace" font-size="10" fill="#1D4ED8">x = y</text>
  <text x="220" y="220" text-anchor="middle" font-family="monospace" font-size="10" fill="#334155">4 Corner Points: (0,10), (5,5), (15,15), (0,20)</text>
</svg>`,
  },
  'math-v35-area-parabola-line': {
    id: 'math-v35-area-parabola-line',
    subjectId: 'maths',
    title: 'Area Bounded by Parabola y² = 4x and Line 2x − y = 4',
    caption: 'Intersection points (1, −2) and (4, 4); shaded area evaluated via ∫(x_line − x_parabola) dy.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 240" width="440" height="240" role="img" aria-label="Area enclosed between parabola y squared equals 4x and line 2x minus y equals 4">
  <rect width="440" height="240" fill="#FFFFFF" rx="8"/>
  <line x1="60" y1="130" x2="395" y2="130" stroke="#1E293B" stroke-width="1.6"/>
  <line x1="110" y1="22" x2="110" y2="218" stroke="#1E293B" stroke-width="1.6"/>
  <path d="M 110 130 Q 145 50 320 34" fill="none" stroke="#1D4ED8" stroke-width="2.4"/>
  <path d="M 110 130 Q 145 210 320 226" fill="none" stroke="#1D4ED8" stroke-width="2.4"/>
  <line x1="145" y1="212" x2="295" y2="28" stroke="#A64B33" stroke-width="2.2"/>
  <circle cx="158" cy="186" r="4" fill="#3D6B4F"/>
  <circle cx="272" cy="46" r="4" fill="#3D6B4F"/>
  <text x="166" y="198" font-family="monospace" font-size="10.5" font-weight="700" fill="#3D6B4F">(1, −2)</text>
  <text x="280" y="50" font-family="monospace" font-size="10.5" font-weight="700" fill="#3D6B4F">(4, 4)</text>
  <text x="322" y="38" font-family="monospace" font-size="10" font-weight="700" fill="#1D4ED8">y² = 4x</text>
  <text x="315" y="122" font-family="monospace" font-size="10" fill="#A64B33">2x − y = 4</text>
</svg>`,
  },
};
