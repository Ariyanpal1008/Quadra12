import {SimulationSpec, formatNum} from './types';

export const BIOLOGY_SIMULATIONS: SimulationSpec[] = [
  // Ch 1: Sexual Reproduction in Flowering Plants
  {
    id: 'bio-1-flower-repro',
    slug: 'angiosperm-double-fertilisation-simulation',
    path: '/biology/sexual-reproduction-in-flowering-plants/angiosperm-double-fertilisation-simulation',
    subjectId: 'biology',
    chapterId: 'bio-1',
    chapterNumber: 1,
    chapterTitle: 'Sexual Reproduction in Flowering Plants',
    title: 'Flower Pollination, Pollen Tube Growth & Double Fertilisation Lab',
    seoTitle: 'Double Fertilisation & Flower Pollination Simulation | Class 12 Biology — Quadra 12',
    metaDescription:
      'Interactive Class 12 Biology angiosperm reproduction simulator. Adjust pollen viability, stigma sucrose stimulation %, ploidy of male/female parents (2n), and observe pollen tube entry, syngamy (2n zygote), and triple fusion (3n PEN endosperm).',
    keywords: [
      'double fertilisation simulation Class 12 biology',
      'flower anatomy pollination pollen tube germination',
      'triple fusion endosperm ploidy calculator',
    ],
    engine: 'bio-flower',
    objective:
      'Trace pollen grain germination on compatible stigma down the style into the synergid filiform apparatus, and compute exact ploidy of zygote (2n) vs Primary Endosperm Nucleus (3n) in double fertilisation.',
    formulas: [
      'Syngamy: Male Gamete (n) + Egg Cell (n) → Zygote (2n)',
      'Triple Fusion: Male Gamete (n) + 2 Polar Nuclei (n + n) → PEN Endosperm (3n)',
      'Pollen Germination Rate ∝ Stigma Compatibility × Temperature Factor',
    ],
    explanation:
      'Unique to angiosperms, a germinated pollen tube delivers two haploid male gametes (n) into one synergid of the embryo sac. One male gamete fuses with the haploid egg cell (syngamy) to build the diploid embryo (2n), while the second fuses with the two central polar nuclei (triple fusion) to form the triploid Primary Endosperm Nucleus (3n) supplying nutrition to the developing seed.',
    observationGuide: [
      'Advance Pollen Tube Progress from 0% (Landing on Stigma) through Style Elongation to 100% (Porogamy into Embryo Sac) to observe double fertilisation trigger.',
      'Change Female Plant Ploidy (2x vs 4x) and Male Plant Ploidy (2x vs 6x) in experimental crosses to observe asymmetric Endosperm ploidy!',
    ],
    instructions: [
      'Set Pollen Tube Progress (0–100%), Female Sporophyte Ploidy (2n, e.g. 2, 4, 6), Male Sporophyte Ploidy (2n), and Sucrose Germination Medium (%).',
      'Watch live labelled Flower L.S. + Embryo Sac fertilization states update.',
    ],
    modelNotes:
      'Polygonum-type 7-celled, 8-nucleate monosporic embryo sac model for inter-ploidy & normal diploid angiosperm crosses.',
    variables: [
      {id: 'tubePct', label: 'Pollen Tube Progress', symbol: 'Stage', unit: '%', min: 0, max: 100, step: 5, defaultValue: 75, allowNegative: false, allowZero: true},
      {id: 'femalePloidy', label: 'Female Sporophyte Ploidy', symbol: '♀ 2n', unit: 'x', min: 2, max: 6, step: 2, defaultValue: 2, allowNegative: false, allowZero: false},
      {id: 'malePloidy', label: 'Male Sporophyte Ploidy', symbol: '♂ 2n', unit: 'x', min: 2, max: 6, step: 2, defaultValue: 2, allowNegative: false, allowZero: false},
      {id: 'sucrosePct', label: 'Boric–Sucrose Medium', symbol: 'Suc', unit: '%', min: 2, max: 25, step: 1, defaultValue: 10, allowNegative: false, allowZero: true},
    ],
    presets: [
      {id: 'diploid-std', label: 'Normal Diploid Cross (2x × 2x)', values: {tubePct: 100, femalePloidy: 2, malePloidy: 2, sucrosePct: 10}},
      {id: 'poly-cross', label: 'Tetraploid ♀ (4x) × Diploid ♂ (2x)', values: {tubePct: 100, femalePloidy: 4, malePloidy: 2, sucrosePct: 10}},
    ],
    guidedSteps: [
      {
        title: 'Observe Triple Fusion Ploidy Balance',
        instruction: 'Compare 2x ♀ × 2x ♂ against 4x ♀ × 2x ♂ at 100% pollen tube entry.',
        expectedObservation: 'Standard cross gives 2x Zygote + 3x Endosperm; 4x ♀ × 2x ♂ gives 3x Zygote + 5x Endosperm (2n_f + n_m).',
        presetValues: {tubePct: 100, femalePloidy: 4, malePloidy: 2, sucrosePct: 10},
      },
    ],
    quiz: [
      {
        id: 'bio1-q1',
        prompt: 'A tetraploid female plant (4x) is crossed with a diploid male plant (2x). What is the ploidy of the endosperm?',
        options: ['3x', '4x', '5x', '6x'],
        correctIndex: 2,
        explanation: 'Female polar nuclei contribute two 2x nuclei (4x total) + male gamete (1x) = 5x endosperm.',
      },
      {
        id: 'bio1-q2',
        prompt: 'What is the function of the filiform apparatus inside the synergids?',
        options: ['Photosynthesis', 'Guides entry of the pollen tube into the synergid', 'Produces pollen exine', 'Digests seed coat'],
        correctIndex: 1,
        explanation: 'Cellular thickenings at the micropylar tip of synergids chemically guide pollen tube entry.',
      },
      {
        id: 'bio1-q3',
        prompt: 'Which cell structure in a mature typical angiosperm embryo sac is 7-celled yet 8-nucleate?',
        options: ['Nucellus', 'Central cell sharing 2 polar nuclei + 3 antipodals + egg apparatus', 'Tapetum', 'Microsporangium'],
        correctIndex: 1,
        explanation: '3 antipodals (3 cells) + egg + 2 synergids (3 cells) + large central cell with 2 nuclei = 7 cells, 8 nuclei.',
      },
    ],
    relatedIds: ['bio-4-punnett-square', 'bio-2-human-repro', 'bio-5-molecular-dna'],
    compute: (v) => {
      const nFem = v.femalePloidy / 2;
      const nMale = v.malePloidy / 2;
      const zygotePloidy = nFem + nMale;
      const penPloidy = 2 * nFem + nMale;
      const optSuc = Math.exp(-Math.pow((v.sucrosePct - 10) / 8, 2));
      const germSpeedUmMin = 4.2 * optSuc;

      const stageName =
        v.tubePct < 20
          ? 'Pollination & Stigma Adhesion'
          : v.tubePct < 75
            ? 'Pollen Tube Elongation down Style'
            : v.tubePct < 98
              ? 'Micropylar Entry (Porogamy)'
              : 'Double Fertilisation Complete!';

      const chartPoints: {x: number; y: number}[] = [];
      for (let suc = 2; suc <= 25; suc += 2) {
        chartPoints.push({x: suc, y: Number((4.2 * Math.exp(-Math.pow((suc - 10) / 8, 2))).toFixed(2))});
      }

      return {
        metrics: [
          {label: 'Current Stage', value: stageName, highlight: true},
          {label: 'Zygote / Endosperm Ploidy', value: `${zygotePloidy}x / ${penPloidy}x`, highlight: true},
          {label: 'Gamete Ploidies (♀ / ♂)', value: `${nFem}x / ${nMale}x`},
          {label: 'Pollen Tube Rate', value: formatNum(germSpeedUmMin, 2), unit: 'µm/min'},
        ],
        liveFormula: `Zygote = ${nFem}x + ${nMale}x = ${zygotePloidy}x  |  PEN Endosperm = 2(${nFem}x) + ${nMale}x = ${penPloidy}x`,
        observationSummary: `${stageName} (${v.tubePct}%). Optimal pollen germination occurs near ~10% sucrose + boric acid medium.`,
        chartPoints,
        chartMeta: {xLabel: 'Sucrose Medium (%)', yLabel: 'Pollen Tube Growth (µm/min)'},
      };
    },
  },

  // Ch 2: Human Reproduction
  {
    id: 'bio-2-human-repro',
    slug: 'menstrual-cycle-hormones-simulation',
    path: '/biology/human-reproduction/menstrual-cycle-hormones-simulation',
    subjectId: 'biology',
    chapterId: 'bio-2',
    chapterNumber: 2,
    chapterTitle: 'Human Reproduction',
    title: 'Menstrual Cycle Hormones, Ovarian Follicle & Endometrium Lab',
    seoTitle: 'Menstrual Cycle Hormone Graph Simulation | Class 12 Human Reproduction — Quadra 12',
    metaDescription:
      'Interactive Class 12 Biology Human Reproduction simulator. Scrub Day 1–28 across the menstrual, follicular, ovulatory (LH surge), and luteal phases to inspect FSH, LH, Estrogen, Progesterone, and endometrial wall thickness.',
    keywords: [
      'menstrual cycle hormones graph simulation Class 12',
      'LH surge ovulation progesterone luteal phase lab',
      'human reproduction gametogenesis interactive model',
    ],
    engine: 'bio-menstrual',
    objective:
      'Correlate pituitary gonadotropins (LH & FSH) with ovarian hormones (Estrogen & Progesterone) across the 28-day cycle and pinpoint the Day 14 LH surge driving ovulation.',
    formulas: [
      'Follicular Phase (Days 6–13): Rising Estrogen → Endometrial Proliferation',
      'Ovulation (~Day 14): Sharp LH Surge ruptures Graafian Follicle → Secondary Oocyte',
      'Luteal Phase (Days 15–28): Corpus Luteum secretes Progesterone → Maintains Endometrium',
    ],
    explanation:
      'During the follicular phase, rising FSH stimulates ovarian follicles to secrete estrogen, regenerating the uterine endometrium. Peak estrogen exerts positive feedback on the anterior pituitary around Day 13–14, causing the sharp LH surge that triggers ovulation. Afterward, the empty Graafian follicle transforms into the corpus luteum, secreting progesterone to prepare the secretory endometrium for potential implantation.',
    observationGuide: [
      'Slide Day from 10 to 14: watch Estrogen peak cleanly precede the dramatic Day 14 LH Surge triggering Graafian follicle rupture.',
      'Move into Days 18–23 (Luteal Phase): Progesterone rises strongly while LH/FSH are suppressed by negative feedback.',
    ],
    instructions: [
      'Select Cycle Day (1 to 28) and Cycle Length Reference (default 28 days) using slider or manual entry.',
      'Inspect pituitary (LH, FSH) and ovarian (Estrogen, Progesterone) traces alongside ovarian follicle state.',
    ],
    modelNotes:
      'Normalized physiological hormone profile model scaled around an idealized 28-day ovulatory cycle.',
    variables: [
      {id: 'day', label: 'Cycle Day', symbol: 'Day', unit: 'd', min: 1, max: 28, step: 1, defaultValue: 14, allowNegative: false, allowZero: false},
      {id: 'cycleLen', label: 'Total Cycle Length', symbol: 'Len', unit: 'days', min: 24, max: 35, step: 1, defaultValue: 28, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'ovulation', label: 'Ovulatory Peak (Day 14)', values: {day: 14, cycleLen: 28}},
      {id: 'luteal', label: 'Mid-Luteal Secretory (Day 21)', values: {day: 21, cycleLen: 28}},
      {id: 'menstrual', label: 'Menstrual Phase (Day 3)', values: {day: 3, cycleLen: 28}},
    ],
    guidedSteps: [
      {
        title: 'Pinpoint Ovulation Timing',
        instruction: 'Set Cycle Length = 32 days and locate luteal phase offset (Ovulation ≈ CycleLength − 14).',
        expectedObservation: 'Because the luteal phase stays consistently ~14 days, a 32-day cycle ovulates near Day 18.',
        presetValues: {day: 18, cycleLen: 32},
      },
    ],
    quiz: [
      {
        id: 'bio2-q1',
        prompt: 'Rapid secretion of which pituitary hormone around Day 14 induces rupture of the Graafian follicle (ovulation)?',
        options: ['Progesterone', 'FSH only', 'Luteinizing Hormone (LH Surge)', 'Oxytocin'],
        correctIndex: 2,
        explanation: 'Maximum LH levels (LH surge) in mid-cycle trigger release of the secondary oocyte from the mature Graafian follicle.',
      },
      {
        id: 'bio2-q2',
        prompt: 'Which hormone is secreted predominantly by the corpus luteum to maintain the secretory endometrium?',
        options: ['Testosterone', 'Progesterone', 'Relaxin only', 'hCG'],
        correctIndex: 1,
        explanation: 'Progesterone is essential for sustaining endometrial vascularity and receptivity during the luteal phase.',
      },
      {
        id: 'bio2-q3',
        prompt: 'At the end of primary spermatogenesis, one diploid primary spermatocyte produces:',
        options: ['1 haploid spermatid', '2 haploid spermatozoa', '4 haploid spermatozoa', '1 ovum and 3 polar bodies'],
        correctIndex: 2,
        explanation: 'One primary spermatocyte undergoes Meiosis I & II cleanly to form 4 equal haploid spermatids → spermatozoa.',
      },
    ],
    relatedIds: ['bio-1-flower-repro', 'bio-3-repro-health', 'bio-4-punnett-square'],
    compute: (v) => {
      const ovDay = Math.max(10, v.cycleLen - 14);
      const evalDay = (d: number) => {
        const lh = 10 + 75 * Math.exp(-Math.pow((d - ovDay) / 1.1, 2));
        const fsh = 12 + 28 * Math.exp(-Math.pow((d - ovDay) / 1.5, 2)) + 10 * Math.exp(-Math.pow((d - 4) / 3, 2));
        const est = 18 + 65 * Math.exp(-Math.pow((d - (ovDay - 1.5)) / 2.6, 2)) + 28 * Math.exp(-Math.pow((d - (ovDay + 7)) / 3.5, 2));
        const prog = d > ovDay ? 5 + 68 * Math.exp(-Math.pow((d - (ovDay + 7)) / 3.8, 2)) : 5;
        return {lh, fsh, est, prog};
      };
      const cur = evalDay(v.day);
      const phase =
        v.day <= 5
          ? 'Menstrual Phase (Endometrial Shedding)'
          : v.day < ovDay - 1
            ? 'Follicular / Proliferative Phase'
            : Math.abs(v.day - ovDay) <= 1
              ? 'Ovulatory Phase (LH Surge)'
              : 'Luteal / Secretory Phase';
      const thicknessMm =
        v.day <= 5 ? 2.5 - (v.day / 5) * 1.0 : v.day <= ovDay ? 2 + ((v.day - 5) / (ovDay - 5)) * 6 : 8 + Math.sin(((v.day - ovDay) / 14) * Math.PI) * 4;

      const chartPoints: {x: number; y: number; y2: number}[] = [];
      for (let d = 1; d <= v.cycleLen; d++) {
        const val = evalDay(d);
        chartPoints.push({x: d, y: Number(val.lh.toFixed(1)), y2: Number(val.prog.toFixed(1))});
      }

      return {
        metrics: [
          {label: 'Active Phase', value: phase, highlight: true},
          {label: 'Estimated Ovulation Day', value: `Day ${ovDay}`, highlight: true},
          {label: 'LH / FSH (rel. IU/L)', value: `${formatNum(cur.lh, 1)} / ${formatNum(cur.fsh, 1)}`},
          {label: 'Estrogen / Progesterone', value: `${formatNum(cur.est, 1)} / ${formatNum(cur.prog, 1)} (Wall ${formatNum(thicknessMm, 1)} mm)`},
        ],
        liveFormula: `Ovulation ≈ Cycle Length (${v.cycleLen} d) − 14 d = Day ${ovDay}`,
        observationSummary: `Day ${v.day} lies in the ${phase}. ${Math.abs(v.day - ovDay) <= 1 ? 'Peak LH triggers Graafian follicle rupture!' : cur.prog > 35 ? 'High progesterone from corpus luteum thickens uterine glands.' : 'Follicular estrogen rebuilds endometrial lining.'}`,
        chartPoints,
        chartMeta: {xLabel: 'Cycle Day (d)', yLabel: 'LH Level (rel.)', y2Label: 'Progesterone (rel.)'},
      };
    },
  },

  // Ch 3: Reproductive Health
  {
    id: 'bio-3-repro-health',
    slug: 'contraception-mechanism-population-simulation',
    path: '/biology/reproductive-health/contraception-mechanism-population-simulation',
    subjectId: 'biology',
    chapterId: 'bio-3',
    chapterNumber: 3,
    chapterTitle: 'Reproductive Health',
    title: 'Contraceptive Mechanisms, Efficacy & Demographic Planning Lab',
    seoTitle: 'Reproductive Health & Contraception Mechanism Simulation | Class 12 — Quadra 12',
    metaDescription:
      'Interactive Class 12 Reproductive Health explorer comparing barrier, Cu-T IUD, hormonal oral pill, and surgical sterilization mechanisms alongside textbook Pearl failure rates and demographic age-pyramid concepts.',
    keywords: [
      'reproductive health contraception mechanism simulation',
      'IUD copper T oral pills barrier method efficacy Class 12',
      'ART IVF ZIFT GIFT reproductive health interactive guide',
    ],
    engine: 'bio-reproductive-health',
    objective:
      'Compare biological mechanisms of action, reversibility, STI protection, and typical vs theoretical efficacy across major NCERT contraceptive classes and ART procedures.',
    formulas: [
      'Pearl Index Failure Rate = (Unplanned Pregnancies × 1200) / (Total Woman-Months)',
      '1-Year Cumulative Prevention Probability = (1 − Annual Failure Rate)^Years',
    ],
    explanation:
      'Different family-planning methods intervene at distinct physiological checkpoints: physical barriers block gamete union (and uniquely reduce STI transmission); Copper-releasing IUDs (CuT, Cu7) suppress sperm motility and fertilizing capacity; progestogen-estrogen pills inhibit ovulation and thicken cervical mucus; while vasectomy/tubectomy permanently block gamete transport.',
    observationGuide: [
      'Compare Barrier (Condom) vs Copper-T IUD vs Combined Oral Pill across physiological target site and STI protection.',
    ],
    instructions: [
      'Choose Contraceptive Class (Natural Periodic, Barrier, Copper IUD, Oral Hormonal Pill, Surgical) and Evaluation Horizon (years).',
      'Review biological blocking mechanism, reversibility, STI barrier check, and Pearl efficacy profile.',
    ],
    modelNotes:
      'Educational health literacy comparison using standard clinical WHO/NCERT Pearl effectiveness reference ranges.',
    variables: [
      {
        id: 'methodIdx',
        label: 'Contraceptive Method',
        symbol: 'Method',
        unit: '',
        min: 0,
        max: 4,
        step: 1,
        defaultValue: 2,
        discreteOptions: [
          {value: 0, label: 'Periodic Abstinence'},
          {value: 1, label: 'Barrier (Condom)'},
          {value: 2, label: 'Copper IUD (Cu-T)'},
          {value: 3, label: 'Oral Pill (Est-Prog)'},
          {value: 4, label: 'Vasectomy / Tubectomy'},
        ],
      },
      {id: 'years', label: 'Horizon Duration', symbol: 'Yrs', unit: 'yr', min: 1, max: 10, step: 1, defaultValue: 3, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'iud', label: 'Copper IUD (Long Reversible)', values: {methodIdx: 2, years: 3}},
      {id: 'barrier', label: 'Barrier + STI Protection', values: {methodIdx: 1, years: 2}},
    ],
    guidedSteps: [
      {
        title: 'Compare STI Protection vs Reversibility',
        instruction: 'Compare Barrier (1), Copper IUD (2), and Surgical (4) over 3 years.',
        expectedObservation: 'Only physical barrier condoms simultaneously prevent STIs; IUDs/Pills are high-efficacy reversible; Surgical is near-permanent.',
        presetValues: {methodIdx: 1, years: 3},
      },
    ],
    quiz: [
      {
        id: 'bio3-q1',
        prompt: 'How do Copper-releasing IUDs (such as CuT and Multiload 375) primarily prevent pregnancy?',
        options: ['Inhibit FSH secretion', 'Cu²⁺ ions suppress sperm motility and fertilizing capacity', 'Dissolve uterine muscles', 'Prevent corpus luteum formation'],
        correctIndex: 1,
        explanation: 'Released Cu ions impair sperm motility/fertilization inside the uterus while increasing phagocytosis of sperms.',
      },
      {
        id: 'bio3-q2',
        prompt: 'Which assisted reproductive technology transfers an embryo with more than 8 blastomeres directly into the uterus?',
        options: ['ZIFT', 'GIFT', 'IUT (Intra Uterine Transfer)', 'ICSI'],
        correctIndex: 2,
        explanation: 'Zygotes/embryos up to 8 blastomeres go via ZIFT into fallopian tube; >8 blastomeres go via IUT into the uterus.',
      },
      {
        id: 'bio3-q3',
        prompt: 'Which contraceptive method also protects against sexually transmitted infections (STIs)?',
        options: ['Copper-T', 'Saheli oral pill', 'Barrier latex condoms', 'Tubectomy'],
        correctIndex: 2,
        explanation: 'Condoms provide an intact physical barrier blocking fluid exchange and pathogens alongside sperm.',
      },
    ],
    relatedIds: ['bio-2-human-repro', 'bio-7-immunity', 'bio-11-population'],
    compute: (v) => {
      const methods = [
        {name: 'Natural / Periodic Abstinence', failPerYr: 0.2, mech: 'Avoid coitus during fertile window (Days 10–17)', rev: 'Immediate', sti: 'No STI protection'},
        {name: 'Barrier Method (Condom)', failPerYr: 0.02, mech: 'Physically blocks semen & cervical entry', rev: 'Immediate', sti: 'High STI Protection'},
        {name: 'Copper IUD (Cu-T / Cu-7)', failPerYr: 0.008, mech: 'Cu²⁺ suppresses sperm motility & fertilization', rev: 'Reversible on removal', sti: 'No STI protection'},
        {name: 'Combined Oral Pill', failPerYr: 0.005, mech: 'Inhibits ovulation & thickens cervical mucus', rev: 'Reversible', sti: 'No STI protection'},
        {name: 'Surgical (Vasectomy / Tubectomy)', failPerYr: 0.0015, mech: 'Blocks gamete transport along vas/fallopian tube', rev: 'Poorly reversible (Permanent)', sti: 'No STI protection'},
      ];
      const idx = Math.min(4, Math.max(0, Math.round(v.methodIdx)));
      const m = methods[idx];
      const singleYrEff = (1 - m.failPerYr) * 100;
      const multiYrSuccess = Math.pow(1 - m.failPerYr, v.years) * 100;

      const chartPoints = methods.map((it, i) => ({
        x: i + 1,
        y: Number(((1 - it.failPerYr) * 100).toFixed(2)),
      }));

      return {
        metrics: [
          {label: 'Selected Method', value: m.name, highlight: true},
          {label: `${v.years}-Yr Theoretical Effectiveness`, value: formatNum(multiYrSuccess, 2), unit: '%', highlight: true},
          {label: 'Primary Biological Site', value: m.mech},
          {label: 'Reversibility / STI Status', value: `${m.rev} · ${m.sti}`},
        ],
        liveFormula: `Success(${v.years} yr) = (${formatNum(singleYrEff, 2)}%)^${v.years} = ${formatNum(multiYrSuccess, 2)}%`,
        observationSummary: `${m.name}: ${m.mech}. (${m.sti}; ${m.rev}).`,
        chartPoints,
        chartMeta: {xLabel: 'Method (1=Periodic..5=Surgical)', yLabel: '1-Year Theoretical Efficacy (%)'},
      };
    },
  },

  // Ch 4: Principles of Inheritance and Variation (EXACT URL from prompt!)
  {
    id: 'bio-4-punnett-square',
    slug: 'punnett-square-simulation',
    path: '/biology/principles-of-inheritance/punnett-square-simulation',
    subjectId: 'biology',
    chapterId: 'bio-4',
    chapterNumber: 4,
    chapterTitle: 'Principles of Inheritance and Variation',
    title: 'Mendelian Monohybrid, Incomplete Dominance & Dihybrid Punnett Lab',
    seoTitle: 'Punnett Square Simulator | Class 12 Mendelian Genetics Lab — Quadra 12',
    metaDescription:
      'Interactive Class 12 Biology Punnett square and inheritance simulator. Cross parental genotypes (TT, Tt, tt or RrYy × RrYy), toggle Complete vs Incomplete Dominance, and compute exact genotype and phenotype probability ratios.',
    keywords: [
      'Punnett square simulator',
      'Class 12 Mendelian inheritance monohybrid dihybrid calculator',
      'incomplete dominance snapdragon genetic ratio lab',
    ],
    engine: 'bio-punnett',
    objective:
      'Predict offspring allele combinations and genotypic/phenotypic ratios across Mendelian monohybrid crosses (3:1, 1:1 test cross), incomplete dominance (1:2:1), and 16-cell dihybrid independent assortment (9:3:3:1).',
    formulas: [
      'Monohybrid F₂ Cross (Tt × Tt): Genotypes 1 TT : 2 Tt : 1 tt   |   Phenotypes 3 Tall : 1 Dwarf',
      'Incomplete Dominance (Rr × Rr): Phenotypes 1 Red : 2 Pink : 1 White',
      'Dihybrid F₂ Cross (RrYy × RrYy): 9 Round Yellow : 3 Round Green : 3 Wrinkled Yellow : 1 Wrinkled Green',
    ],
    explanation:
      'During gamete formation, paired alleles segregate randomly into separate gametes (Law of Segregation). Two distinct genes on non-homologous chromosomes assort independently (Law of Independent Assortment), creating 4×4 = 16 equally likely zygotic combinations in an RrYy × RrYy dihybrid cross. When neither allele is completely dominant (Mirabilis jalapa), heterozygotes express an intermediate phenotype (1:2:1).',
    observationGuide: [
      'Cross Tt × Tt in Complete Dominance (3:1 ratio), then toggle Incomplete Dominance to watch heterozygotes turn Pink (1:2:1 ratio).',
      'Switch to Dihybrid Mode (RrYy × RrYy) to inspect the complete 16-box checkerboard summing cleanly to 9:3:3:1.',
    ],
    instructions: [
      'Choose Mode: Monohybrid Complete, Monohybrid Incomplete Dominance (Snapdragon), or Dihybrid (RrYy × RrYy).',
      'Select Parent 1 & Parent 2 Genotypes (0 = tt homozygous recessive, 1 = Tt heterozygous, 2 = TT homozygous dominant) and Sample Progeny Count N.',
    ],
    modelNotes:
      'Mendelian binomial probability model assuming equal gamete viability and independent assortment without linkage.',
    variables: [
      {
        id: 'crossMode',
        label: 'Cross Mode',
        symbol: 'Mode',
        unit: '',
        min: 0,
        max: 2,
        step: 1,
        defaultValue: 0,
        discreteOptions: [
          {value: 0, label: 'Monohybrid (Complete)'},
          {value: 1, label: 'Incomplete Dominance'},
          {value: 2, label: 'Dihybrid (RrYy × RrYy)'},
        ],
      },
      {
        id: 'p1',
        label: 'Parent 1 Genotype (0=tt, 1=Tt, 2=TT)',
        symbol: 'P₁',
        unit: '',
        min: 0,
        max: 2,
        step: 1,
        defaultValue: 1,
        discreteOptions: [
          {value: 2, label: 'TT / RR (2 dom)'},
          {value: 1, label: 'Tt / Rr (Het)'},
          {value: 0, label: 'tt / rr (Rec)'},
        ],
      },
      {
        id: 'p2',
        label: 'Parent 2 Genotype (0=tt, 1=Tt, 2=TT)',
        symbol: 'P₂',
        unit: '',
        min: 0,
        max: 2,
        step: 1,
        defaultValue: 1,
        discreteOptions: [
          {value: 2, label: 'TT / RR (2 dom)'},
          {value: 1, label: 'Tt / Rr (Het)'},
          {value: 0, label: 'tt / rr (Rec)'},
        ],
      },
      {id: 'progenyN', label: 'Expected Progeny Sample N', symbol: 'N', unit: 'offspring', min: 16, max: 1600, step: 16, defaultValue: 160, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'f2-mono', label: 'F₂ Monohybrid (Tt × Tt → 3:1)', values: {crossMode: 0, p1: 1, p2: 1, progenyN: 160}},
      {id: 'test-cross', label: 'Test Cross (Tt × tt → 1:1)', values: {crossMode: 0, p1: 1, p2: 0, progenyN: 160}},
      {id: 'incomplete', label: 'Snapdragon F₂ (1:2:1)', values: {crossMode: 1, p1: 1, p2: 1, progenyN: 160}},
      {id: 'dihybrid', label: 'Dihybrid F₂ (9:3:3:1)', values: {crossMode: 2, p1: 1, p2: 1, progenyN: 160}},
    ],
    guidedSteps: [
      {
        title: 'Run a Mendelian Test Cross',
        instruction: 'Select Monohybrid Complete mode with Parent 1 = Tt (1) and Parent 2 = tt (0).',
        expectedObservation: 'Genotypes and phenotypes both split symmetrically 50% Tt (Tall) : 50% tt (Dwarf) → 1:1 ratio.',
        presetValues: {crossMode: 0, p1: 1, p2: 0, progenyN: 160},
      },
    ],
    quiz: [
      {
        id: 'bio4-q1',
        prompt: 'Crossing a heterozygous tall pea plant (Tt) with a homozygous dwarf plant (tt) is called a Test Cross and gives phenotype ratio:',
        options: ['3 : 1', '1 : 1', '1 : 2 : 1', '9 : 3 : 3 : 1'],
        correctIndex: 1,
        explanation: 'Tt produces 50% T and 50% t gametes while tt produces 100% t, giving 1 Tt (Tall) : 1 tt (Dwarf).',
      },
      {
        id: 'bio4-q2',
        prompt: 'In Mirabilis jalapa (Snapdragon), crossing two pink flowers (Rr × Rr) produces F₂ phenotypes in the ratio:',
        options: ['3 Red : 1 White', '1 Red : 2 Pink : 1 White', '2 Red : 1 White', 'All Pink'],
        correctIndex: 1,
        explanation: 'Due to incomplete dominance, genotypic ratio 1 RR : 2 Rr : 1 rr matches the 1:2:1 phenotypic ratio.',
      },
      {
        id: 'bio4-q3',
        prompt: 'In a standard dihybrid F₂ cross (RrYy × RrYy) out of 1600 seeds, approximately how many are Wrinkled Yellow (rrY_)?',
        options: ['900', '300', '100', '600'],
        correctIndex: 1,
        explanation: 'Fraction is 3/16 of 1600 = 300.',
      },
    ],
    relatedIds: ['bio-5-molecular-dna', 'bio-6-hardy-weinberg', 'bio-1-flower-repro'],
    compute: (v) => {
      const mode = Math.round(v.crossMode);
      if (mode === 2) {
        const c9 = (9 / 16) * v.progenyN;
        const c3a = (3 / 16) * v.progenyN;
        const c1 = (1 / 16) * v.progenyN;
        return {
          metrics: [
            {label: 'Phenotypic Ratio', value: '9 : 3 : 3 : 1 (Dihybrid)', highlight: true},
            {label: 'Round Yellow / Green', value: `${formatNum(c9, 0)} / ${formatNum(c3a, 0)}`, highlight: true},
            {label: 'Wrinkled Yellow / Green', value: `${formatNum(c3a, 0)} / ${formatNum(c1, 0)}`},
            {label: 'Punnett Grid Cells', value: '16 combinations (9 genotypes)'},
          ],
          liveFormula: `Out of N = ${v.progenyN}: 9/16 (${formatNum(c9, 0)}), 3/16 (${formatNum(c3a, 0)}), 3/16 (${formatNum(c3a, 0)}), 1/16 (${formatNum(c1, 0)})`,
          observationSummary: 'RrYy × RrYy generates 4 unique gamete types (RY, Ry, rY, ry) per parent, assembling 16 Punnett squares.',
          chartPoints: [
            {x: 1, y: 56.25},
            {x: 2, y: 18.75},
            {x: 3, y: 18.75},
            {x: 4, y: 6.25},
          ],
          chartMeta: {xLabel: 'Dihybrid Phenotype Class (1=R_Y_, 2=R_yy, 3=rrY_, 4=rryy)', yLabel: 'Expected Share (%)'},
        };
      }

      const g1 = Math.round(v.p1) === 2 ? ['T', 'T'] : Math.round(v.p1) === 1 ? ['T', 't'] : ['t', 't'];
      const g2 = Math.round(v.p2) === 2 ? ['T', 'T'] : Math.round(v.p2) === 1 ? ['T', 't'] : ['t', 't'];
      let ttDom = 0;
      let het = 0;
      let rec = 0;
      for (const a of g1) {
        for (const b of g2) {
          if (a === 'T' && b === 'T') ttDom++;
          else if (a === 't' && b === 't') rec++;
          else het++;
        }
      }
      const pDom = (ttDom / 4) * 100;
      const pHet = (het / 4) * 100;
      const pRec = (rec / 4) * 100;
      const ratioStr =
        mode === 1
          ? `${ttDom} Red : ${het} Pink : ${rec} White`
          : `${ttDom + het} Dominant : ${rec} Recessive`;

      return {
        metrics: [
          {label: 'Cross Ratio', value: ratioStr, highlight: true},
          {label: 'Genotypes (TT : Tt : tt)', value: `${pDom}% : ${pHet}% : ${pRec}%`, highlight: true},
          {label: 'Expected Counts', value: `${Math.round((ttDom / 4) * v.progenyN)} : ${Math.round((het / 4) * v.progenyN)} : ${Math.round((rec / 4) * v.progenyN)}`},
          {label: 'Dominance Pattern', value: mode === 1 ? 'Incomplete Dominance' : 'Complete Dominance'},
        ],
        liveFormula: `${g1.join('')} × ${g2.join('')} → TT=${pDom}%, Tt=${pHet}%, tt=${pRec}%`,
        observationSummary: `Crossing ${g1.join('')} × ${g2.join('')} yields ${ratioStr} out of ${v.progenyN} offspring.`,
        chartPoints: [
          {x: 1, y: pDom},
          {x: 2, y: pHet},
          {x: 3, y: pRec},
        ],
        chartMeta: {xLabel: 'Genotype (1=TT, 2=Tt, 3=tt)', yLabel: 'Probability (%)'},
      };
    },
  },

  // Ch 5: Molecular Basis of Inheritance (EXACT URL from prompt!)
  {
    id: 'bio-5-molecular-dna',
    slug: 'dna-replication-simulation',
    path: '/biology/molecular-basis-of-inheritance/dna-replication-simulation',
    subjectId: 'biology',
    chapterId: 'bio-5',
    chapterNumber: 5,
    chapterTitle: 'Molecular Basis of Inheritance',
    title: 'Semi-Conservative DNA Replication, Transcription & Genetic Code Lab',
    seoTitle: 'DNA Replication Simulation | Class 12 Molecular Genetics Lab — Quadra 12',
    metaDescription:
      'Interactive Class 12 DNA replication, transcription, and genetic code translator simulator. Control Adenine/Guanine composition, Meselson–Stahl replication cycles, and strand length to inspect leading/lagging strands, mRNA, amino acids, and melting temperature Tm.',
    keywords: [
      'DNA replication interactive model',
      'transcription translation genetic code simulator Class 12',
      'Meselson Stahl semi conservative DNA replication lab',
    ],
    engine: 'bio-molecular',
    objective:
      'Simulate semi-conservative DNA replication (leading 5′→3′ continuous vs Okazaki lagging fragments), Meselson–Stahl 15N/14N density generations, mRNA transcription, and codon translation.',
    formulas: [
      'Chargaff’s Rules: [A] = [T]  and  [G] = [C]  →  %A + %G = 50%',
      'mRNA Complementary Rule: DNA 3′→5′ Template (A→U, T→A, G→C, C→G)',
      'Heavy-Hybrid Light Ratio after n 14N generations: Hybrid = 2/(2ⁿ), Light = (2ⁿ−2)/(2ⁿ)',
    ],
    explanation:
      'DNA polymerase synthesizes DNA exclusively in the 5′→3′ direction. On the 3′→5′ template strand this proceeds continuously (Leading Strand), whereas the antiparallel 5′→3′ template must be copied discontinuously in short Okazaki fragments (Lagging Strand) joined by DNA ligase. Each round in light ¹⁴N medium halves the fraction of ¹⁵N/¹⁴N hybrid duplexes cleanly, proving Meselson–Stahl semi-conservative replication.',
    observationGuide: [
      'Increase ¹⁴N Replication Generations from 1 → 2 → 3 and verify Heavy (¹⁵N/¹⁵N) vanishes immediately after Gen 1 while Hybrid stays strictly 2 molecules.',
      'Adjust % Guanine+Cytosine (%GC) from 30% to 70% and watch thermal DNA melting temperature Tm climb (because G≡C pairs carry 3 H-bonds).',
    ],
    instructions: [
      'Set % Guanine+Cytosine Content (%GC), Semi-Conservative Replication Generations (n), Fork Progression (%), and mRNA Triplet Codon Index.',
      'Inspect live base-paired Replication Fork, Meselson–Stahl band distribution, mRNA codon, and decoded Amino Acid.',
    ],
    modelNotes:
      'Wallace/Marmur-style thermal stability estimation Tm ≈ 64.9 + 0.41(%GC) and universal genetic code table.',
    variables: [
      {id: 'gcPct', label: 'GC Base Content', symbol: '%GC', unit: '%', min: 20, max: 80, step: 2, defaultValue: 50, allowNegative: false, allowZero: false},
      {id: 'generations', label: 'Replication Rounds (¹⁴N)', symbol: 'Gen', unit: 'gen', min: 1, max: 5, step: 1, defaultValue: 2, allowNegative: false, allowZero: false},
      {
        id: 'codonIdx',
        label: 'Codon Selector',
        symbol: 'Codon',
        unit: '',
        min: 0,
        max: 4,
        step: 1,
        defaultValue: 0,
        discreteOptions: [
          {value: 0, label: 'AUG (Met / Start)'},
          {value: 1, label: 'UUU (Phe)'},
          {value: 2, label: 'GGU (Gly)'},
          {value: 3, label: 'GAG (Glu)'},
          {value: 4, label: 'UAA (Stop)'},
        ],
      },
      {id: 'forkPct', label: 'Fork Unwinding', symbol: 'Fork', unit: '%', min: 10, max: 100, step: 5, defaultValue: 65, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'meselson-g2', label: 'Meselson–Stahl Gen 2 (50% Hybrid)', values: {gcPct: 50, generations: 2, codonIdx: 0, forkPct: 65}},
      {id: 'high-gc', label: 'GC-Rich Thermophile (74% GC)', values: {gcPct: 74, generations: 3, codonIdx: 2, forkPct: 80}},
    ],
    guidedSteps: [
      {
        title: 'Replicate Meselson–Stahl Gen 1 & Gen 2',
        instruction: 'Compare Replication Rounds Gen = 1 vs Gen = 2.',
        expectedObservation: 'At Gen 1, 100% of duplexes are ¹⁵N/¹⁴N hybrid. At Gen 2, 50% are hybrid and 50% are pure light (¹⁴N/¹⁴N).',
        presetValues: {gcPct: 50, generations: 2, codonIdx: 0, forkPct: 65},
      },
    ],
    quiz: [
      {
        id: 'bio5-q1',
        prompt: 'In a double-stranded DNA sample containing 22% Cytosine, what percentage is Adenine?',
        options: ['22%', '28%', '44%', '56%'],
        correctIndex: 1,
        explanation: 'By Chargaff’s rule, %C = %G = 22% (44% total), leaving 56% split equally: %A = %T = 28%.',
      },
      {
        id: 'bio5-q2',
        prompt: 'After 3 rounds of semi-conservative replication of ¹⁵N DNA in ¹⁴N medium, what percentage of DNA molecules remain ¹⁵N/¹⁴N hybrid?',
        options: ['50%', '25%', '12.5%', '0%'],
        correctIndex: 1,
        explanation: 'Out of 2³ = 8 DNA duplexes, 2 retain an original ¹⁵N parental strand: 2/8 = 25%.',
      },
      {
        id: 'bio5-q3',
        prompt: 'Which enzyme joins adjacent Okazaki fragments on the lagging strand?',
        options: ['RNA Primase', 'DNA Ligase', 'Helicase', 'Topoisomerase'],
        correctIndex: 1,
        explanation: 'DNA ligase seals phosphodiester nicks between adjacent synthesized Okazaki segments.',
      },
    ],
    relatedIds: ['bio-4-punnett-square', 'bio-9-biotech-pcr', 'chem-10-biomolecules'],
    compute: (v) => {
      const pctC = v.gcPct / 2;
      const pctA = (100 - v.gcPct) / 2;
      const gen = Math.round(v.generations);
      const totalMol = Math.pow(2, gen);
      const hybridPct = (2 / totalMol) * 100;
      const lightPct = 100 - hybridPct;
      const tmC = 64.9 + 0.41 * v.gcPct;

      const codons = [
        {dnaTemp: '3′-TAC-5′', mrna: '5′-AUG-3′', aa: 'Methionine (Start)'},
        {dnaTemp: '3′-AAA-5′', mrna: '5′-UUU-3′', aa: 'Phenylalanine'},
        {dnaTemp: '3′-CCA-5′', mrna: '5′-GGU-3′', aa: 'Glycine'},
        {dnaTemp: '3′-CTC-5′', mrna: '5′-GAG-3′', aa: 'Glutamic Acid'},
        {dnaTemp: '3′-ATT-5′', mrna: '5′-UAA-3′', aa: 'STOP Codon (Release Factor)'},
      ];
      const cod = codons[Math.min(4, Math.max(0, Math.round(v.codonIdx)))];

      const chartPoints: {x: number; y: number; y2: number}[] = [];
      for (let g = 1; g <= 5; g++) {
        const hyb = (2 / Math.pow(2, g)) * 100;
        chartPoints.push({x: g, y: Number(hyb.toFixed(1)), y2: Number((100 - hyb).toFixed(1))});
      }

      return {
        metrics: [
          {label: 'Base Composition', value: `A=${pctA}%, T=${pctA}%, G=${pctC}%, C=${pctC}%`, highlight: true},
          {label: `Gen ${gen} Hybrid / Light`, value: `${formatNum(hybridPct, 1)}% ¹⁵N¹⁴N | ${formatNum(lightPct, 1)}% ¹⁴N¹⁴N`, highlight: true},
          {label: 'Thermal Tm', value: formatNum(tmC, 1), unit: '°C'},
          {label: 'Central Dogma Readout', value: `${cod.dnaTemp} → ${cod.mrna} → ${cod.aa}`},
        ],
        liveFormula: `Hybrid(${gen}) = 2 / 2^${gen} = ${formatNum(hybridPct, 1)}%  |  T_m ≈ 64.9 + 0.41(%GC) = ${formatNum(tmC, 1)} °C`,
        observationSummary: `Semi-conservative fork (${v.forkPct}% unwound) copies Leading continuously (5′→3′) and Lagging via Okazaki segments; ${cod.mrna} translates to ${cod.aa}.`,
        chartPoints,
        chartMeta: {xLabel: 'Generation n in ¹⁴N Medium', yLabel: 'Hybrid ¹⁵N/¹⁴N (%)', y2Label: 'Light ¹⁴N/¹⁴N (%)'},
      };
    },
  },

  // Ch 6: Evolution
  {
    id: 'bio-6-hardy-weinberg',
    slug: 'hardy-weinberg-evolution-simulation',
    path: '/biology/evolution/hardy-weinberg-evolution-simulation',
    subjectId: 'biology',
    chapterId: 'bio-6',
    chapterNumber: 6,
    chapterTitle: 'Evolution',
    title: 'Hardy–Weinberg Allele Equilibrium & Natural Selection Lab',
    seoTitle: 'Hardy Weinberg Equilibrium Simulation | Class 12 Evolution Lab — Quadra 12',
    metaDescription:
      'Interactive Class 12 Biology Evolution simulator. Adjust dominant allele frequency p, recessive allele q = 1 − p, and recessive fitness penalty s to inspect p² + 2pq + q² = 1 equilibrium vs directional natural selection.',
    keywords: [
      'Hardy Weinberg equilibrium simulation',
      'allele frequency p2 2pq q2 calculator Class 12',
      'natural selection evolutionary genetics lab',
    ],
    engine: 'bio-hardy-weinberg',
    objective:
      'Verify allelic stability p + q = 1 and genotypic equilibrium p² + 2pq + q² = 1 when no evolutionary forces act, and observe how selection s against homozygous recessives shifts allele frequencies across generations.',
    formulas: [
      'p + q = 1   (Allele Frequencies)',
      'p² + 2pq + q² = 1   (Genotype Frequencies: AA, Aa, aa)',
      'With Recessive Selection s: Δq = (−s · p · q²) / (1 − s · q²)',
    ],
    explanation:
      'Under Hardy–Weinberg equilibrium (no mutation, random mating, large population, no gene flow, no natural selection), allele frequencies stay constant from generation to generation. Introducing selection pressure s against homozygous recessive (aa) steadily eliminates q, though recessive alleles survive shielded inside heterozygote carriers (2pq).',
    observationGuide: [
      'Set Selection Penalty s = 0 (Ideal Equilibrium): genotype curve p²/2pq/q² remains completely flat across 20 generations.',
      'Raise Selection s = 0.8 (strong selection against aa): observe recessive frequency q decline sharply then slow down as q hides inside Aa carriers.',
    ],
    instructions: [
      'Adjust Initial Dominant Allele Frequency p (0.05 to 0.95), Selection Against aa (s), and Population Size N.',
      'Observe live 20-generation genotype trajectory alongside exact equilibrium breakdown.',
    ],
    modelNotes:
      'Deterministic diploid Hardy–Weinberg selection simulator assuming random mating in a large population.',
    variables: [
      {id: 'pFreq', label: 'Initial Allele Frequency p', symbol: 'p', unit: '', min: 0.05, max: 0.95, step: 0.05, defaultValue: 0.6, allowNegative: false, allowZero: false},
      {id: 'selS', label: 'Selection Against aa (s)', symbol: 's', unit: '', min: 0, max: 1.0, step: 0.05, defaultValue: 0, allowNegative: false, allowZero: true},
      {id: 'popN', label: 'Population Size N', symbol: 'N', unit: 'indiv', min: 100, max: 5000, step: 100, defaultValue: 1000, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'hw-eq', label: 'Pure H-W Equilibrium (s=0, p=0.6)', values: {pFreq: 0.6, selS: 0, popN: 1000}},
      {id: 'lethal-rec', label: 'Natural Selection (s=0.6)', values: {pFreq: 0.5, selS: 0.6, popN: 1000}},
    ],
    guidedSteps: [
      {
        title: 'Calculate Equilibrium Genotypes',
        instruction: 'Set p = 0.6, s = 0, N = 1000.',
        expectedObservation: 'q = 0.4, giving AA (p²) = 360 (36%), Aa (2pq) = 480 (48%), and aa (q²) = 160 (16%).',
        presetValues: {pFreq: 0.6, selS: 0, popN: 1000},
      },
    ],
    quiz: [
      {
        id: 'bio6-q1',
        prompt: 'In a population in Hardy–Weinberg equilibrium with allele frequency p = 0.7, what fraction of individuals are heterozygous (Aa)?',
        options: ['0.49', '0.42', '0.09', '0.21'],
        correctIndex: 1,
        explanation: 'q = 1 − 0.7 = 0.3, so heterozygote frequency 2pq = 2 × 0.7 × 0.3 = 0.42 (42%).',
      },
      {
        id: 'bio6-q2',
        prompt: 'Which factor does NOT disturb Hardy–Weinberg genetic equilibrium?',
        options: ['Genetic drift', 'Random mating in a large population', 'Natural selection', 'Gene flow / Migration'],
        correctIndex: 1,
        explanation: 'Random mating preserves Hardy–Weinberg equilibrium, whereas drift, mutation, migration, and selection alter it.',
      },
      {
        id: 'bio6-q3',
        prompt: 'Forelimbs of humans, whales, bats, and cheetahs share similar bone anatomy despite different functions—this illustrates:',
        options: ['Convergent evolution & analogy', 'Divergent evolution & homology', 'Genetic drift', 'Adaptive melanism only'],
        correctIndex: 1,
        explanation: 'Common ancestry adapted to different environments exemplifies homologous structures and divergent evolution.',
      },
    ],
    relatedIds: ['bio-4-punnett-square', 'bio-11-population', 'bio-13-biodiversity'],
    compute: (v) => {
      const p0 = v.pFreq;
      const q0 = 1 - p0;
      const aaDom = p0 * p0;
      const het = 2 * p0 * q0;
      const aaRec = q0 * q0;

      const chartPoints: {x: number; y: number; y2: number}[] = [];
      let pCur = p0;
      let qCur = q0;
      for (let g = 0; g <= 20; g++) {
        chartPoints.push({
          x: g,
          y: Number((pCur * 100).toFixed(1)),
          y2: Number((qCur * 100).toFixed(1)),
        });
        const wBar = 1 - v.selS * qCur * qCur;
        const nextQ = (pCur * qCur + qCur * qCur * (1 - v.selS)) / (wBar || 1);
        qCur = Math.max(0, Math.min(1, nextQ));
        pCur = 1 - qCur;
      }

      return {
        metrics: [
          {label: 'Alleles (p / q)', value: `${formatNum(p0, 2)} / ${formatNum(q0, 2)}`, highlight: true},
          {label: 'AA / Aa / aa Counts', value: `${Math.round(aaDom * v.popN)} / ${Math.round(het * v.popN)} / ${Math.round(aaRec * v.popN)}`, highlight: true},
          {label: '2pq Heterozygotes', value: formatNum(het * 100, 1), unit: '%'},
          {label: 'Gen-20 Allele q', value: formatNum(qCur, 3), unit: v.selS === 0 ? '(Constant)' : '(Selected)'},
        ],
        liveFormula: `p² + 2pq + q² = ${formatNum(aaDom, 3)} + ${formatNum(het, 3)} + ${formatNum(aaRec, 3)} = 1.000`,
        observationSummary:
          v.selS === 0
            ? `Zero evolutionary pressure (s = 0): allele frequencies stay locked at p = ${p0}, q = ${formatNum(q0, 2)} indefinitely.`
            : `Selection s = ${v.selS} against recessive aa lowers q from ${formatNum(q0, 2)} down to ${formatNum(qCur, 3)} over 20 generations.`,
        chartPoints,
        chartMeta: {xLabel: 'Generations', yLabel: 'Dominant p (%)', y2Label: 'Recessive q (%)'},
      };
    },
  },

  // Ch 7: Human Health and Disease
  {
    id: 'bio-7-immunity',
    slug: 'immune-response-vaccination-simulation',
    path: '/biology/human-health-and-disease/immune-response-vaccination-simulation',
    subjectId: 'biology',
    chapterId: 'bio-7',
    chapterNumber: 7,
    chapterTitle: 'Human Health and Disease',
    title: 'Primary vs Secondary Immune Response, Antibody Kinetics & Vaccine Lab',
    seoTitle: 'Immune Response & Vaccination Simulation | Class 12 Human Health — Quadra 12',
    metaDescription:
      'Interactive Class 12 Human Health & Disease simulator. Model pathogen antigen exposure and booster dose timing to compare sluggish primary IgM response vs rapid high-titre secondary memory IgG response.',
    keywords: [
      'primary vs secondary immune response simulation',
      'antibody IgG IgM vaccination booster kinetics Class 12',
      'active passive immunity interactive biology lab',
    ],
    engine: 'bio-immunity',
    objective:
      'Contrast slow, low-amplitude primary B/T-cell activation upon first antigen contact against rapid, intense anamnestic secondary immunity driven by memory lymphocytes.',
    formulas: [
      'Active Immunity: Host synthesizes antibodies + Memory B/T cells (Slow onset, Long protection)',
      'Secondary Titre Gain ≈ 10× Primary Peak due to clonal expansion of memory cells',
    ],
    explanation:
      'First encounter with a pathogen or vaccine antigen triggers a slow Primary Immune Response with a ~5–7 day lag phase as naive B-cells activate and secrete mostly IgM. Subsequent exposure reactivates long-lived Memory B and T lymphocytes almost immediately, unleashing a massive, sustained Secondary (Anamnestic) IgG antibody surge that neutralizes infection rapidly.',
    observationGuide: [
      'Deliver Booster Exposure around Day 24–30 and watch Secondary IgG antibody peak shoot up 4–8× higher with virtually zero lag phase.',
    ],
    instructions: [
      'Adjust Primary Antigen Dose, Booster Exposure Day, and Memory Retention Efficiency (%).',
      'Inspect live Antigen Load vs Serum Antibody Concentration curve and antibody structure breakdown.',
    ],
    modelNotes:
      'Compartmental primary/secondary clonal immune memory kinetics model for NCERT immunology comparison.',
    variables: [
      {id: 'antigenDose', label: 'Antigen Exposure Strength', symbol: 'Ag', unit: 'units', min: 10, max: 100, step: 10, defaultValue: 60, allowNegative: false, allowZero: false},
      {id: 'boosterDay', label: 'Booster / 2nd Exposure Day', symbol: 'Day₂', unit: 'd', min: 18, max: 40, step: 1, defaultValue: 26, allowNegative: false, allowZero: false},
      {id: 'memoryEff', label: 'Memory Cell Retention', symbol: 'Mem', unit: '%', min: 20, max: 100, step: 5, defaultValue: 85, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'vaccine-boost', label: 'Standard Prime + Booster (Day 26)', values: {antigenDose: 60, boosterDay: 26, memoryEff: 85}},
      {id: 'high-mem', label: 'Max Anamnestic Surge (100% Mem)', values: {antigenDose: 80, boosterDay: 24, memoryEff: 100}},
    ],
    guidedSteps: [
      {
        title: 'Compare Primary vs Secondary Peak',
        instruction: 'Set Booster Day = 26 and Memory Retention = 85%.',
        expectedObservation: 'Primary peak stays modest around Day 11 (~20 units), whereas Secondary IgG rockets rapidly right after Day 26.',
        presetValues: {antigenDose: 60, boosterDay: 26, memoryEff: 85},
      },
    ],
    quiz: [
      {
        id: 'bio7-q1',
        prompt: 'Which feature uniquely characterizes the Secondary (Anamnestic) immune response compared to the Primary response?',
        options: ['Slower onset', 'Much faster and stronger IgG surge due to memory cells', 'Only innate neutrophils act', 'Requires passive antivenom'],
        correctIndex: 1,
        explanation: 'Memory B and T cells recognize the previously encountered antigen immediately, mounting high-affinity IgG output.',
      },
      {
        id: 'bio7-q2',
        prompt: 'Ready-made antibodies injected immediately after snakebite or tetanus exposure exemplify:',
        options: ['Natural active immunity', 'Artificial passive immunity', 'Autoimmunity', 'Cell-mediated graft rejection'],
        correctIndex: 1,
        explanation: 'Supplying pre-formed antibodies (antitoxin/antivenom) yields fast artificial passive protection.',
      },
      {
        id: 'bio7-q3',
        prompt: 'An antibody molecule (H₂L₂) is constructed from:',
        options: ['2 heavy and 2 light polypeptide chains linked by disulphide bonds', '4 identical lipids', 'RNA + histones', 'Single heavy chain only'],
        correctIndex: 0,
        explanation: 'Immunoglobulins consist of two identical heavy (H) and two light (L) chains forming two antigen-binding Fab sites.',
      },
    ],
    relatedIds: ['bio-8-microbes', 'bio-9-biotech-pcr', 'bio-3-repro-health'],
    compute: (v) => {
      const primPeak = v.antigenDose * 0.35;
      const secPeak = v.antigenDose * (1.1 + (v.memoryEff / 100) * 0.9);
      const chartPoints: {x: number; y: number}[] = [];
      for (let d = 0; d <= 50; d += 2) {
        const p1 = primPeak * Math.exp(-Math.pow((d - 11) / 4.5, 2));
        const p2 = d >= v.boosterDay - 2 ? secPeak * Math.exp(-Math.pow((d - (v.boosterDay + 4)) / 5.5, 2)) : 0;
        const baseline = d > 11 ? 3 * (v.memoryEff / 100) : 0;
        chartPoints.push({x: d, y: Number(Math.max(baseline, p1 + p2).toFixed(1))});
      }

      return {
        metrics: [
          {label: 'Primary Antibody Peak', value: formatNum(primPeak, 1), unit: 'AU (Slow IgM)', highlight: true},
          {label: 'Secondary Booster Peak', value: formatNum(secPeak, 1), unit: 'AU (Rapid IgG)', highlight: true},
          {label: 'Anamnestic Amplification', value: `${formatNum(secPeak / (primPeak || 1), 1)}×`},
          {label: 'Booster Lag vs Primary Lag', value: '~1.5 d vs ~6 d'},
        ],
        liveFormula: `Secondary Surge / Primary Peak = ${formatNum(secPeak, 1)} / ${formatNum(primPeak, 1)} = ${formatNum(secPeak / (primPeak || 1), 1)}×`,
        observationSummary: `Memory cells retained at ${v.memoryEff}% produce a ${formatNum(secPeak / (primPeak || 1), 1)}× stronger response upon Day-${v.boosterDay} re-exposure.`,
        chartPoints,
        chartMeta: {xLabel: 'Time (Days)', yLabel: 'Serum Antibody Titre (AU)'},
      };
    },
  },

  // Ch 8: Microbes in Human Welfare
  {
    id: 'bio-8-microbes',
    slug: 'bod-sewage-biogas-microbes-simulation',
    path: '/biology/microbes-in-human-welfare/bod-sewage-biogas-microbes-simulation',
    subjectId: 'biology',
    chapterId: 'bio-8',
    chapterNumber: 8,
    chapterTitle: 'Microbes in Human Welfare',
    title: 'Sewage BOD Reduction & Anaerobic Methanogen Biogas Lab',
    seoTitle: 'Sewage Treatment BOD & Biogas Production Simulation | Class 12 — Quadra 12',
    metaDescription:
      'Interactive Class 12 Microbes in Human Welfare bioreactor simulator. Control aeration time, organic sewage load (initial BOD), and anaerobic digester temperature to observe BOD drop, dissolved O₂ recovery, and CH₄ biogas yield.',
    keywords: [
      'sewage treatment BOD simulation Class 12 biology',
      'biogas production methanogens anaerobic sludge digester',
      'microbes in human welfare virtual bioreactor lab',
    ],
    engine: 'bio-microbes',
    objective:
      'Monitor how aerobic bacterial flocs consume organic waste to lower Biochemical Oxygen Demand (BOD) in secondary aeration tanks before anaerobic methanogens generate methane-rich biogas.',
    formulas: [
      'BOD(t) = BOD₀ · e^(−k_aeration · t)   (Higher BOD = Greater Polluting Potential)',
      'Anaerobic Sludge Digestion: Methanobacterium → CH₄ (~60%) + CO₂ + H₂S',
    ],
    explanation:
      'Untreated municipal sewage contains high biodegradable organic matter reflected as high BOD (mg O₂/L).Vigorous aeration lets fungal–bacterial flocs oxidize waste rapidly, dropping BOD sharply while dissolved oxygen (DO) recovers downstream. Activated sludge is then pumped into anaerobic digesters where Methanobacterium converts cellulose/organic acids into combustible methane biogas.',
    observationGuide: [
      'Increase Aeration Tank Retention Time from 2 h to 12 h and inspect BOD plummeting while Dissolved Oxygen recovers.',
      'Adjust Methanogen Digester Temp toward ~37 °C to maximize daily Biogas (CH₄) yield.',
    ],
    instructions: [
      'Set Raw Sewage Initial BOD₀ (mg/L), Secondary Aeration Duration (hours), and Digester Temperature (°C).',
      'Watch live Aeration & Biogas Dome simulator output BOD removal %, final BOD, and methane volume.',
    ],
    modelNotes:
      'First-order aerobic BOD stabilization kinetics paired with mesophilic methanogen bell-curve yield.',
    variables: [
      {id: 'bod0', label: 'Initial Raw BOD₀', symbol: 'BOD₀', unit: 'mg/L', min: 100, max: 600, step: 20, defaultValue: 320, allowNegative: false, allowZero: false},
      {id: 'aerationHr', label: 'Aeration Time', symbol: 't_air', unit: 'hr', min: 0, max: 24, step: 1, defaultValue: 10, allowNegative: false, allowZero: true},
      {id: 'digTempC', label: 'Biogas Digester Temp', symbol: 'T', unit: '°C', min: 15, max: 55, step: 1, defaultValue: 37, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'optimal-stp', label: 'Well-Treated STP (12 hr, 37 °C)', values: {bod0: 320, aerationHr: 12, digTempC: 37}},
      {id: 'untreated', label: 'Raw Discharge (0 hr Aeration)', values: {bod0: 400, aerationHr: 0, digTempC: 30}},
    ],
    guidedSteps: [
      {
        title: 'Observe BOD Stabilization',
        instruction: 'Increase Aeration Time from 0 hr to 12 hr on 320 mg/L raw sewage.',
        expectedObservation: 'BOD drops over 90% from 320 mg/L to below 30 mg/L, making effluent safer for river release.',
        presetValues: {bod0: 320, aerationHr: 12, digTempC: 37},
      },
    ],
    quiz: [
      {
        id: 'bio8-q1',
        prompt: 'Greater Biochemical Oxygen Demand (BOD) of wastewater indicates:',
        options: ['Cleaner drinking water', 'Higher organic pollution load', 'Higher dissolved oxygen', 'Absence of microbes'],
        correctIndex: 1,
        explanation: 'High BOD means aerobic microbes require lots of O₂ to oxidize abundant biodegradable organic waste.',
      },
      {
        id: 'bio8-q2',
        prompt: 'Which microbe produces predominantly methane gas inside anaerobic sludge digesters & cattle rumen?',
        options: ['Lactobacillus', 'Methanobacterium', 'Penicillium notatum', 'Saccharomyces cerevisiae'],
        correctIndex: 1,
        explanation: 'Methanogens like Methanobacterium grow anaerobically on cellulosic material releasing CH₄, CO₂, and H₂.',
      },
      {
        id: 'bio8-q3',
        prompt: 'Microbial "flocs" in secondary sewage treatment are masses of:',
        options: ['Viruses and inorganic grit', 'Bacteria associated with fungal filaments forming mesh-like structures', 'Pure algae', 'Antibiotics'],
        correctIndex: 1,
        explanation: 'Aerobic bacterial–fungal meshwork flocs vigorously consume major organic waste in aeration tanks.',
      },
    ],
    relatedIds: ['bio-7-immunity', 'bio-12-ecosystem', 'chem-3-kinetics'],
    compute: (v) => {
      const kAir = 0.21; // hr^-1
      const finalBod = v.bod0 * Math.exp(-kAir * v.aerationHr);
      const removedPct = ((v.bod0 - finalBod) / v.bod0) * 100;
      const doMgL = Math.max(0.5, 8.5 - finalBod * 0.024);
      const mesophilic = Math.exp(-Math.pow((v.digTempC - 37) / 11, 2));
      const biogasL = (v.bod0 * 0.12) * mesophilic;

      const chartPoints: {x: number; y: number}[] = [];
      for (let h = 0; h <= 24; h += 2) {
        chartPoints.push({x: h, y: Number((v.bod0 * Math.exp(-kAir * h)).toFixed(1))});
      }

      return {
        metrics: [
          {label: 'Effluent BOD', value: formatNum(finalBod, 1), unit: 'mg/L', highlight: true},
          {label: 'BOD Removed', value: formatNum(removedPct, 1), unit: '%', highlight: true},
          {label: 'Dissolved O₂ (DO)', value: formatNum(doMgL, 2), unit: 'mg/L'},
          {label: 'Biogas Yield (CH₄~60%)', value: formatNum(biogasL, 1), unit: 'L/day'},
        ],
        liveFormula: `BOD(${v.aerationHr}h) = ${v.bod0} · e^(−0.21·${v.aerationHr}) = ${formatNum(finalBod, 1)} mg/L`,
        observationSummary: `Floc aeration reduces BOD by ${formatNum(removedPct, 1)}% restoring DO to ${formatNum(doMgL, 1)} mg/L; digester at ${v.digTempC} °C generates ${formatNum(biogasL, 1)} L/day biogas.`,
        chartPoints,
        chartMeta: {xLabel: 'Aeration Time (Hours)', yLabel: 'Remaining BOD (mg/L)'},
      };
    },
  },

  // Ch 9: Biotechnology: Principles and Processes
  {
    id: 'bio-9-biotech-pcr',
    slug: 'pcr-plasmid-gel-electrophoresis-simulation',
    path: '/biology/biotechnology-principles-and-processes/pcr-plasmid-gel-electrophoresis-simulation',
    subjectId: 'biology',
    chapterId: 'bio-9',
    chapterNumber: 9,
    chapterTitle: 'Biotechnology: Principles and Processes',
    title: 'PCR Thermal Amplification, Plasmid Digest & Gel Electrophoresis Lab',
    seoTitle: 'PCR & Gel Electrophoresis Simulation | Class 12 Biotechnology — Quadra 12',
    metaDescription:
      'Interactive Class 12 Biotechnology Principles simulator. Run PCR amplification cycles (2ⁿ DNA copies), test restriction cut sizes (kb) on pBR322 plasmid, and measure agarose gel electrophoresis fragment migration.',
    keywords: [
      'PCR amplification thermal cycler simulation Class 12',
      'agarose gel electrophoresis DNA band separation lab',
      'pBR322 plasmid restriction enzyme recombinant DNA',
    ],
    engine: 'bio-biotech-pcr',
    objective:
      'Compute exponential DNA target amplification across PCR cycles (Denaturation 94 °C → Annealing ~55 °C → Extension 72 °C Taq polymerase) and predict agarose gel migration distance vs kb size.',
    formulas: [
      'DNA Amplicons after n PCR Cycles = N₀ · 2ⁿ',
      'Gel Electrophoresis Migration Distance ∝ −log₁₀(Fragment Length in bp)',
    ],
    explanation:
      'Polymerase Chain Reaction amplifies trace DNA exponentially through repeating Denaturation (heat separates duplex), Annealing (primers bind), and Extension (thermostable Taq polymerase synthesizes new 5′→3′ strands). Separated fragments are loaded into porous agarose gel under electric field: because DNA phosphate backbones are negatively charged, all fragments migrate toward the positive anode, with shorter fragments zipping farthest.',
    observationGuide: [
      'Advance PCR Cycles n from 1 to 20 and watch target amplicon count cross 1 million copies from a single template molecule!',
      'Compare a short 0.8 kb insert vs a 4.4 kb vector backbone on the Agarose Gel plate: shorter bands always migrate closer to the Anode (+).',
    ],
    instructions: [
      'Set PCR Cycles n (1 to 30), Fragment Length (kb), Gel Voltage V (V), and Temperature Phase Stage.',
      'Observe live Agarose Gel bands, pBR322 cut rings, and exact 2ⁿ copy readout.',
    ],
    modelNotes:
      'Ideal 100% PCR doubling model paired with semi-log agarose gel mobility distance equation.',
    variables: [
      {id: 'cycles', label: 'PCR Cycles n', symbol: 'n', unit: 'cycles', min: 1, max: 30, step: 1, defaultValue: 10, allowNegative: false, allowZero: false},
      {id: 'fragKb', label: 'Target Fragment Size', symbol: 'Size', unit: 'kb', min: 0.2, max: 10.0, step: 0.2, defaultValue: 1.2, allowNegative: false, allowZero: false},
      {id: 'gelVolt', label: 'Gel Electric Voltage', symbol: 'V', unit: 'V', min: 40, max: 160, step: 10, defaultValue: 100, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'pcr-10', label: '10 Cycles (1,024×)', values: {cycles: 10, fragKb: 1.2, gelVolt: 100}},
      {id: 'pcr-25', label: '25 Cycles (33.5M×)', values: {cycles: 25, fragKb: 0.8, gelVolt: 120}},
    ],
    guidedSteps: [
      {
        title: 'Observe Exponential 2ⁿ PCR Gain',
        instruction: 'Change PCR cycles from 10 to 20 with 1.2 kb fragment.',
        expectedObservation: 'Amplified copies multiply 1,024× → 1,048,576× while 1.2 kb band travels farther than 4.4 kb pBR322.',
        presetValues: {cycles: 20, fragKb: 1.2, gelVolt: 100},
      },
    ],
    quiz: [
      {
        id: 'bio9-q1',
        prompt: 'During agarose gel electrophoresis, DNA fragments move toward the positive anode mainly because:',
        options: ['Nitrogen bases carry positive charge', 'Sugar–phosphate backbone gives DNA an overall negative charge', 'Ethidium bromide pushes DNA', 'Short bands weigh less positively'],
        correctIndex: 1,
        explanation: 'Negatively charged phosphate groups drive DNA toward the positive electrode, separated by sieving size.',
      },
      {
        id: 'bio9-q2',
        prompt: 'How many double-stranded target DNA copies exist after 30 idealized PCR cycles starting from 1 molecule?',
        options: ['60 copies', '900 copies', '~1.07 billion (2³⁰) copies', '30² copies'],
        correctIndex: 2,
        explanation: 'Each PCR cycle doubles target DNA strands: 1 × 2³⁰ ≈ 1.07 × 10⁹ copies.',
      },
      {
        id: 'bio9-q3',
        prompt: 'Which thermostable enzyme isolated from Thermus aquaticus drives DNA extension at ~72 °C in PCR?',
        options: ['EcoRI', 'Taq DNA polymerase', 'DNA ligase', 'Reverse transcriptase'],
        correctIndex: 1,
        explanation: 'Taq polymerase withstands 94 °C denaturation without losing enzymatic activity during subsequent 72 °C extension.',
      },
    ],
    relatedIds: ['bio-5-molecular-dna', 'bio-10-biotech-apps', 'chem-10-biomolecules'],
    compute: (v) => {
      const n = Math.round(v.cycles);
      const copies = Math.pow(2, n);
      const mobTargetMm = Math.max(8, Math.min(88, (92 - 28 * Math.log10(v.fragKb * 1000 * 0.1)) * (v.gelVolt / 100)));
      const mobVectorMm = Math.max(8, Math.min(88, (92 - 28 * Math.log10(4361 * 0.1)) * (v.gelVolt / 100)));

      const chartPoints: {x: number; y: number}[] = [];
      for (let c = 2; c <= 20; c += 2) {
        chartPoints.push({x: c, y: Number(Math.log10(Math.pow(2, c)).toFixed(2))});
      }

      return {
        metrics: [
          {label: 'Target DNA Copies (2ⁿ)', value: copies >= 1e6 ? formatNum(copies, 2) : String(copies), highlight: true},
          {label: `${v.fragKb} kb Band Migration`, value: formatNum(mobTargetMm, 1), unit: 'mm toward Anode (+)', highlight: true},
          {label: 'pBR322 Backbone (4.36 kb)', value: formatNum(mobVectorMm, 1), unit: 'mm'},
          {label: 'Thermal Cycle Protocol', value: '94°C Denat → 55°C Anneal → 72°C Ext'},
        ],
        liveFormula: `Amplicons = 1 · 2^${n} = ${copies >= 1e6 ? formatNum(copies, 2) : copies} copies`,
        observationSummary: `Smaller ${v.fragKb} kb fragment migrates faster (${formatNum(mobTargetMm, 1)} mm) toward the anode than the 4.36 kb plasmid vector (${formatNum(mobVectorMm, 1)} mm).`,
        chartPoints,
        chartMeta: {xLabel: 'PCR Cycles (n)', yLabel: 'log₁₀(DNA Copies)'},
      };
    },
  },

  // Ch 10: Biotechnology and its Applications
  {
    id: 'bio-10-biotech-apps',
    slug: 'bt-toxin-rnai-transgenic-simulation',
    path: '/biology/biotechnology-and-its-applications/bt-toxin-rnai-transgenic-simulation',
    subjectId: 'biology',
    chapterId: 'bio-10',
    chapterNumber: 10,
    chapterTitle: 'Biotechnology and its Applications',
    title: 'Bt Cry Toxin Activation, RNAi Gene Silencing & Recombinant Insulin Lab',
    seoTitle: 'Bt Crop, RNAi & Genetic Engineering Simulation | Class 12 — Quadra 12',
    metaDescription:
      'Interactive Class 12 Biotechnology Applications simulator. Test gut pH activation of Bacillus thuringiensis protoxin vs active Cry toxin pores, RNA interference dsRNA silencing %, and Humulin A/B chain disulfide assembly.',
    keywords: [
      'Bt cotton Cry toxin alkaline gut pH simulation',
      'RNAi gene silencing Meloidogyne incognita Class 12',
      'recombinant insulin A B chain biotechnology applications',
    ],
    engine: 'bio-biotech-apps',
    objective:
      'Understand why crystalline Bt protoxin harms bollworms strictly in their alkaline midgut (pH > 8.5) while sparing neutral soil bacteria, and quantify RNAi dsRNA mRNA knockdown.',
    formulas: [
      'Bt Protoxin (Inactive) + Alkaline Gut pH (≥ 8.5) → Active Toxin → Midgut Epithelial Pores',
      'RNAi Silencing: Surviving Viral/Parasite mRNA = 100% · (1 − Knockdown_Efficiency)',
    ],
    explanation:
      'Bacillus thuringiensis stores inactive Cry protoxin crystals inside the bacterium so it does not kill itself. Once ingested by susceptible lepidopteran larvae, the alkaline midgut dissolves and cleaves the protoxin into active toxin, binding midgut receptors, opening ion pores, causing cell lysis and insect death. Similarly, RNA interference uses complementary dsRNA processed by Dicer/RISC to cleave parasite mRNA cleanly.',
    observationGuide: [
      'Sweep Gut pH from acidic/neutral (6.5) past alkaline (9.0) and watch Protoxin cleavage surge past 90%, triggering midgut protection.',
    ],
    instructions: [
      'Set Insect Midgut pH (5.5 to 10.5), Cry1Ac Transgene Expression (%), and dsRNA Silencing Efficiency (%).',
      'Inspect toxin activation curve, bollworm damage suppression, and recombinant biotech pathway notes.',
    ],
    modelNotes:
      'Hill-sigmoid alkaline pH activation curve centered around pH ≈ 8.2 matching insect alkaline midgut solubilization.',
    variables: [
      {id: 'gutPh', label: 'Midgut pH', symbol: 'pH', unit: '', min: 5.5, max: 10.5, step: 0.2, defaultValue: 9.2, allowNegative: false, allowZero: false},
      {id: 'cryLevel', label: 'Cry Protein Expression', symbol: 'Cry', unit: '%', min: 10, max: 100, step: 5, defaultValue: 80, allowNegative: false, allowZero: false},
      {id: 'rnaiEff', label: 'RNAi Silencing Level', symbol: 'RNAi', unit: '%', min: 0, max: 100, step: 5, defaultValue: 85, allowNegative: false, allowZero: true},
    ],
    presets: [
      {id: 'alkaline-active', label: 'Insect Midgut (pH 9.2 Active)', values: {gutPh: 9.2, cryLevel: 80, rnaiEff: 85}},
      {id: 'neutral-safe', label: 'Acidic/Neutral Stomach (pH 6.0)', values: {gutPh: 6.0, cryLevel: 80, rnaiEff: 85}},
    ],
    guidedSteps: [
      {
        title: 'Compare Neutral vs Alkaline Gut Activation',
        instruction: 'Compare pH = 6.0 against pH = 9.2 at 80% Cry expression.',
        expectedObservation: 'Active Cry toxin stays near 0% at pH 6.0 and leaps above 85% in alkaline pH 9.2 insect gut.',
        presetValues: {gutPh: 9.2, cryLevel: 80, rnaiEff: 85},
      },
    ],
    quiz: [
      {
        id: 'bio10-q1',
        prompt: 'Why does the Bt protoxin NOT kill the Bacillus thuringiensis bacterium itself?',
        options: ['The bacteria lack DNA', 'It exists inside the bacterium as an inactive protoxin requiring alkaline gut pH to activate', 'Bacteria pump toxin out immediately', 'Toxin targets only plant chloroplasts'],
        correctIndex: 1,
        explanation: 'Protoxin crystals only dissolve and become active pore-forming toxins in the alkaline pH of insect midguts.',
      },
      {
        id: 'bio10-q2',
        prompt: 'During mature human insulin assembly via rDNA technology (Eli Lilly, 1983), which peptide segment is removed?',
        options: ['Chain A', 'Chain B', 'C-peptide', 'Poly-A tail'],
        correctIndex: 2,
        explanation: 'Separate A and B chains synthesized in E. coli were linked via disulphide bridges, bypassing the C-peptide.',
      },
      {
        id: 'bio10-q3',
        prompt: 'RNA interference (RNAi) protects tobacco roots from Meloidogyne incognita by:',
        options: ['Hydrolyzing plant soil', 'Silencing specific nematode mRNA via complementary dsRNA', 'Raising soil pH', 'Cross-pollinating resistance'],
        correctIndex: 1,
        explanation: 'Complementary sense + antisense RNA forms dsRNA triggering degradation of target parasite mRNA.',
      },
    ],
    relatedIds: ['bio-9-biotech-pcr', 'bio-5-molecular-dna', 'bio-8-microbes'],
    compute: (v) => {
      const activationFrac = 1 / (1 + Math.exp(-(v.gutPh - 8.2) / 0.45));
      const activeToxinPct = v.cryLevel * activationFrac;
      const pestSurvivalPct = Math.max(2, 100 - activeToxinPct * 0.96);
      const mrnaResidual = 100 - v.rnaiEff;

      const chartPoints: {x: number; y: number}[] = [];
      for (let p = 5.5; p <= 10.51; p += 0.25) {
        const act = (v.cryLevel / (1 + Math.exp(-(p - 8.2) / 0.45)));
        chartPoints.push({x: Number(p.toFixed(2)), y: Number(act.toFixed(1))});
      }

      return {
        metrics: [
          {label: 'Active Bt Toxin Level', value: formatNum(activeToxinPct, 1), unit: '%', highlight: true},
          {label: 'Bollworm Survival', value: formatNum(pestSurvivalPct, 1), unit: '%', highlight: true},
          {label: 'RNAi Residual Target mRNA', value: formatNum(mrnaResidual, 0), unit: '%'},
          {label: 'Gut State', value: v.gutPh >= 8.2 ? 'Alkaline Solubilization Active' : 'Inactive Protoxin Crystal'},
        ],
        liveFormula: `Active Toxin(pH ${v.gutPh}) = ${formatNum(activeToxinPct, 1)}%  |  Remaining Pest mRNA = ${mrnaResidual}%`,
        observationSummary:
          v.gutPh >= 8.2
            ? `Alkaline midgut (pH ${v.gutPh}) cleaves protoxin (${formatNum(activeToxinPct, 0)}% active), causing midgut pore lysis.`
            : `Below alkaline threshold (pH ${v.gutPh}), Bt protein stays harmless crystalline protoxin.`,
        chartPoints,
        chartMeta: {xLabel: 'Midgut pH', yLabel: 'Activated Cry Toxin (%)'},
      };
    },
  },

  // Ch 11: Organisms and Populations
  {
    id: 'bio-11-population',
    slug: 'population-growth-logistic-exponential-simulation',
    path: '/biology/organisms-and-populations/population-growth-logistic-exponential-simulation',
    subjectId: 'biology',
    chapterId: 'bio-11',
    chapterNumber: 11,
    chapterTitle: 'Organisms and Populations',
    title: 'Exponential (J-Curve) vs Verhulst–Pearl Logistic (S-Curve) Population Lab',
    seoTitle: 'Population Growth Exponential vs Logistic Simulation | Class 12 — Quadra 12',
    metaDescription:
      'Interactive Class 12 Ecology Organisms & Populations simulator. Compare unlimited exponential growth dN/dt = rN against carrying-capacity-limited Verhulst–Pearl logistic growth dN/dt = rN(K−N)/K.',
    keywords: [
      'exponential vs logistic population growth simulation',
      'Verhulst Pearl logistic carrying capacity K Class 12',
      'J curve S curve growth rate calculator ecology',
    ],
    engine: 'bio-population',
    objective:
      'Contrast unlimited Malthusian J-shaped growth under abundant resources with realistic Verhulst–Pearl S-shaped growth bounded by environmental carrying capacity K.',
    formulas: [
      'Exponential: dN / dt = r · N   →   N(t) = N₀ · e^(rt)',
      'Logistic: dN / dt = r · N · (K − N) / K',
      'Maximum Growth Rate (Inflection) occurs at N = K / 2',
    ],
    explanation:
      'When food and space are unlimited, a population grows at its intrinsic rate r producing an explosive J-curve. Real ecosystems impose environmental resistance: as population N approaches Carrying Capacity K, the factor (K − N)/K approaches zero, decelerating growth into a classic S-shaped sigmoid asymptote. Maximum absolute growth rate happens right at N = K/2.',
    observationGuide: [
      'Keep Initial N₀ = 50, r = 0.25, K = 1000: see both curves track closely early, then Logistic bends gracefully toward 1000 while Exponential diverges.',
      'Check instant dN/dt readout when Logistic population reaches K/2 = 500: speed peaks right at the inflection point.',
    ],
    instructions: [
      'Adjust Initial Population N₀, Intrinsic Rate r (yr⁻¹), Carrying Capacity K, and Time Horizon t (years).',
      'Inspect dual Exponential (J) vs Logistic (S) live curves and instantaneous growth rate.',
    ],
    modelNotes:
      'Exact closed-form continuous solutions for both exponential and Verhulst–Pearl logistic ODEs.',
    variables: [
      {id: 'n0', label: 'Initial Population N₀', symbol: 'N₀', unit: 'indiv', min: 10, max: 500, step: 10, defaultValue: 50, allowNegative: false, allowZero: false},
      {id: 'r', label: 'Intrinsic Growth Rate r', symbol: 'r', unit: 'yr⁻¹', min: 0.05, max: 0.8, step: 0.05, defaultValue: 0.25, allowNegative: false, allowZero: false},
      {id: 'K', label: 'Carrying Capacity K', symbol: 'K', unit: 'indiv', min: 200, max: 5000, step: 100, defaultValue: 1000, allowNegative: false, allowZero: false, zeroErrorText: 'Carrying capacity K cannot be 0 (denominator in (K−N)/K).'},
      {id: 'timeT', label: 'Elapsed Time t', symbol: 't', unit: 'yr', min: 1, max: 40, step: 1, defaultValue: 15, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'sigmoid', label: 'Balanced Logistic (K=1000, r=0.25)', values: {n0: 50, r: 0.25, K: 1000, timeT: 15}},
      {id: 'fast-r', label: 'Rapid Colonizer (r=0.50)', values: {n0: 40, r: 0.5, K: 1000, timeT: 15}},
    ],
    guidedSteps: [
      {
        title: 'Observe Diverging J vs S Curves',
        instruction: 'Set N₀ = 50, r = 0.25, K = 1000, t = 15 yr.',
        expectedObservation: 'Exponential hits ~2,126 while environmental resistance keeps Logistic near ~729 heading toward K = 1000.',
        presetValues: {n0: 50, r: 0.25, K: 1000, timeT: 15},
      },
    ],
    quiz: [
      {
        id: 'bio11-q1',
        prompt: 'In the Verhulst–Pearl logistic equation dN/dt = rN(K−N)/K, what does K represent?',
        options: ['Birth rate', 'Death rate', 'Carrying capacity of the habitat', 'Minimum viable size'],
        correctIndex: 2,
        explanation: 'K is the maximum sustainable population density an environment can support given finite resources.',
      },
      {
        id: 'bio11-q2',
        prompt: 'At what population size N is logistic growth rate dN/dt fastest?',
        options: ['N = 0', 'N = K / 4', 'N = K / 2', 'N = K'],
        correctIndex: 2,
        explanation: 'Because N(K − N) is maximized halfway at N = K/2, the sigmoid curve hits steepest slope there.',
      },
      {
        id: 'bio11-q3',
        prompt: 'When an orchid grows on a mango tree branch deriving shelter without harming the mango tree, the interaction is:',
        options: ['Mutualism (+,+)', 'Commensalism (+,0)', 'Parasitism (+,−)', 'Amensalism (−,0)'],
        correctIndex: 1,
        explanation: 'Epiphyte benefits (+) while the host tree remains unaffected (0).',
      },
    ],
    relatedIds: ['bio-6-hardy-weinberg', 'bio-12-ecosystem', 'math-9-diff-eq'],
    compute: (v) => {
      const nExp = v.n0 * Math.exp(v.r * v.timeT);
      const nLog = v.K / (1 + ((v.K - v.n0) / v.n0) * Math.exp(-v.r * v.timeT));
      const logRate = v.r * nLog * ((v.K - nLog) / v.K);

      const chartPoints: {x: number; y: number; y2: number}[] = [];
      const maxT = Math.max(25, v.timeT * 1.4);
      const stepT = maxT / 24;
      for (let t = 0; t <= maxT + 0.001; t += stepT) {
        const yLog = v.K / (1 + ((v.K - v.n0) / v.n0) * Math.exp(-v.r * t));
        const yExp = Math.min(v.K * 2.5, v.n0 * Math.exp(v.r * t));
        chartPoints.push({x: Number(t.toFixed(1)), y: Number(yLog.toFixed(0)), y2: Number(yExp.toFixed(0))});
      }

      return {
        metrics: [
          {label: 'Logistic N(t) [S-Curve]', value: formatNum(nLog, 0), unit: 'indiv', highlight: true},
          {label: 'Exponential N(t) [J-Curve]', value: formatNum(nExp, 0), unit: 'indiv', highlight: true},
          {label: 'Logistic Rate dN/dt', value: formatNum(logRate, 1), unit: 'indiv/yr'},
          {label: 'Carrying Capacity Ratio N/K', value: formatNum((nLog / v.K) * 100, 1), unit: '%'},
        ],
        liveFormula: `dN/dt = ${v.r}·${formatNum(nLog, 0)}·(${v.K} − ${formatNum(nLog, 0)})/${v.K} = ${formatNum(logRate, 1)} /yr`,
        observationSummary: `At t = ${v.timeT} yr, habitat resistance constrains population to ${formatNum(nLog, 0)} (${formatNum((nLog / v.K) * 100, 1)}% of K = ${v.K}) vs ${formatNum(nExp, 0)} unconstrained.`,
        chartPoints,
        chartMeta: {xLabel: 'Time t (Years)', yLabel: 'Logistic N (S)', y2Label: 'Exponential N (J, capped)'},
      };
    },
  },

  // Ch 12: Ecosystem
  {
    id: 'bio-12-ecosystem',
    slug: 'ecosystem-energy-pyramid-simulation',
    path: '/biology/ecosystem/ecosystem-energy-pyramid-simulation',
    subjectId: 'biology',
    chapterId: 'bio-12',
    chapterNumber: 12,
    chapterTitle: 'Ecosystem',
    title: 'Ecological Energy Pyramid & Lindeman 10% Law Flow Lab',
    seoTitle: 'Ecological Pyramid & 10% Energy Law Simulation | Class 12 — Quadra 12',
    metaDescription:
      'Interactive Class 12 Ecology Ecosystem energy flow simulator. Vary incident solar PAR, plant NPP photosynthetic capture %, and trophic transfer efficiency around 10% to calculate Producer, Herbivore, Primary Carnivore, and Top Carnivore energy.',
    keywords: [
      '10 percent law energy flow simulation Class 12',
      'ecological pyramid trophic levels GPP NPP calculator',
      'ecosystem productivity nutrient cycling lab',
    ],
    engine: 'bio-ecosystem',
    objective:
      'Model Photosynthetically Active Radiation (PAR) capture (2–10%), Gross vs Net Primary Productivity (GPP − R = NPP), and Lindeman’s ~10% trophic energy transfer across food chains.',
    formulas: [
      'NPP = GPP − R   (Net available energy to herbivores)',
      'E_{level n} = NPP · (η / 100)^(n − 1)   (Default Lindeman η = 10%)',
    ],
    explanation:
      'Less than 50% of incident sunlight is Photosynthetically Active Radiation (PAR), and green plants convert only 2–10% of PAR into Gross Primary Productivity (GPP). After respiratory losses R, remaining Net Primary Productivity (NPP) feeds grazing food chains. At every trophic step, roughly 90% of chemical energy dissipates as metabolic heat, explaining why energy pyramids are ALWAYS strictly upright and food chains rarely exceed 4–5 levels.',
    observationGuide: [
      'With NPP = 10,000 kJ and standard 10% trophic transfer, observe Energy drop step-by-step: 10,000 → 1,000 → 100 → 10 kJ.',
      'Compare changing plant GPP−R losses against shifting trophic transfer η from 8% to 15%.',
    ],
    instructions: [
      'Set Gross Primary Productivity GPP (kJ/m²/yr), Plant Respiration Loss R (%), and Trophic Transfer Efficiency η (%).',
      'Inspect live upright Trophic Energy Pyramid T₁ → T₄ alongside energy dissipation breakdown.',
    ],
    modelNotes:
      'Grazing food chain upright energy pyramid (First & Second Laws of Thermodynamics prevent inverted energy pyramids).',
    variables: [
      {id: 'gppKj', label: 'Producer GPP', symbol: 'GPP', unit: 'kJ', min: 2000, max: 50000, step: 1000, defaultValue: 15000, allowNegative: false, allowZero: false},
      {id: 'respPct', label: 'Plant Respiration Loss R', symbol: 'R%', unit: '%', min: 10, max: 60, step: 5, defaultValue: 33, allowNegative: false, allowZero: true},
      {id: 'transferPct', label: 'Trophic Transfer Efficiency', symbol: 'η', unit: '%', min: 5, max: 20, step: 1, defaultValue: 10, allowNegative: false, allowZero: false},
    ],
    presets: [
      {id: 'lindeman-10', label: 'Standard 10% Law (10,000 kJ NPP)', values: {gppKj: 15000, respPct: 33.33, transferPct: 10}},
      {id: 'productive', label: 'Tropical Forest High GPP', values: {gppKj: 40000, respPct: 30, transferPct: 12}},
    ],
    guidedSteps: [
      {
        title: 'Verify Lindeman 10% Cascade',
        instruction: 'Use GPP = 15,000 kJ, Respiration ≈ 33.3% (NPP ≈ 10,000 kJ), Transfer η = 10%.',
        expectedObservation: 'Producers ≈ 10,000 kJ → Herbivores ≈ 1,000 kJ → Carnivores ≈ 100 kJ → Top Predators ≈ 10 kJ.',
        presetValues: {gppKj: 15000, respPct: 33.33, transferPct: 10},
      },
    ],
    quiz: [
      {
        id: 'bio12-q1',
        prompt: 'Which ecological pyramid is ALWAYS upright across every natural ecosystem without exception?',
        options: ['Pyramid of numbers', 'Pyramid of biomass', 'Pyramid of energy', 'Inverted sea pyramid'],
        correctIndex: 2,
        explanation: 'Heat is lost at every trophic transfer by the Second Law of Thermodynamics, so lower levels always hold more energy.',
      },
      {
        id: 'bio12-q2',
        prompt: 'If 20,000 J of energy is trapped at producer level (NPP), how much reaches the secondary carnivore (T₄) under 10% law?',
        options: ['2,000 J', '200 J', '20 J', '2 J'],
        correctIndex: 2,
        explanation: 'T₁ (20,000) → T₂ (2,000) → T₃ (200) → T₄ (20 J).',
      },
      {
        id: 'bio12-q3',
        prompt: 'Net Primary Productivity (NPP) equals:',
        options: ['GPP + R', 'GPP − R', 'R − GPP', 'PAR × 0.5'],
        correctIndex: 1,
        explanation: 'NPP = Gross Primary Productivity minus plant respiration losses (R).',
      },
    ],
    relatedIds: ['bio-11-population', 'bio-13-biodiversity', 'bio-8-microbes'],
    compute: (v) => {
      const npp = v.gppKj * (1 - v.respPct / 100);
      const frac = v.transferPct / 100;
      const t2 = npp * frac;
      const t3 = t2 * frac;
      const t4 = t3 * frac;

      return {
        metrics: [
          {label: 'T₁ Producer NPP (GPP−R)', value: formatNum(npp, 0), unit: 'kJ', highlight: true},
          {label: 'T₂ Herbivores', value: formatNum(t2, 0), unit: 'kJ', highlight: true},
          {label: 'T₃ Primary Carnivores', value: formatNum(t3, 1), unit: 'kJ'},
          {label: 'T₄ Top Carnivores', value: formatNum(t4, 2), unit: 'kJ'},
        ],
        liveFormula: `T₁(${formatNum(npp, 0)}) → T₂(${formatNum(t2, 0)}) → T₃(${formatNum(t3, 1)}) → T₄(${formatNum(t4, 2)}) kJ`,
        observationSummary: `At ${v.transferPct}% trophic efficiency, only ${formatNum((t4 / (npp || 1)) * 100, 3)}% of producer NPP reaches top T₄ predators.`,
        chartPoints: [
          {x: 1, y: Number(npp.toFixed(0))},
          {x: 2, y: Number(t2.toFixed(0))},
          {x: 3, y: Number(t3.toFixed(1))},
          {x: 4, y: Number(t4.toFixed(2))},
        ],
        chartMeta: {xLabel: 'Trophic Level (T₁ .. T₄)', yLabel: 'Available Energy (kJ)'},
      };
    },
  },

  // Ch 13: Biodiversity and Conservation
  {
    id: 'bio-13-biodiversity',
    slug: 'species-area-biodiversity-simulation',
    path: '/biology/biodiversity-and-conservation/species-area-biodiversity-simulation',
    subjectId: 'biology',
    chapterId: 'bio-13',
    chapterNumber: 13,
    chapterTitle: 'Biodiversity and Conservation',
    title: 'Humboldt Species–Area Relationship (S = CAᶻ) & Conservation Index Lab',
    seoTitle: 'Species Area Relationship & Biodiversity Simulation | Class 12 — Quadra 12',
    metaDescription:
      'Interactive Class 12 Biodiversity & Conservation simulator. Explore Alexander von Humboldt’s Species–Area curve S = CA^z, log-log linear slope z (0.1–0.2 local vs 0.6–1.2 continental), and Shannon biodiversity loss impact.',
    keywords: [
      'species area relationship S CA z simulation Class 12',
      'biodiversity conservation habitat fragmentation lab',
      'Humboldt log S log C z log A calculator',
    ],
    engine: 'bio-biodiversity',
    objective:
      'Examine the power-law Species–Area relationship S = C·Aᶻ and linear log₁₀S = log₁₀C + z·log₁₀A, and quantify how habitat fragmentation slashes species richness.',
    formulas: [
      'Humboldt Power Law: S = C · A^z',
      'Logarithmic Form: log₁₀(S) = log₁₀(C) + z · log₁₀(A)',
      'Slope z: 0.1–0.2 (Small Regions)  |  0.6–1.2 (Entire Continents)',
    ],
    explanation:
      'Alexander von Humboldt observed across South American wilderness regions that species richness S increases with explored area A up to a saturating rectangular-hyperbolic curve. Plotting logarithms turns it into a crisp straight line with slope z. Alarmingly, habitat fragmentation (shrinking area A) collapses richness steeply when z is high (0.6–1.15 for tropical frugivores/continents).',
    observationGuide: [
      'Increase Slope z from 0.15 (local flora) to 0.85 (continental fauna) and compare both the hyperbolic S-vs-A curve and species retained when 50% habitat is lost!',
    ],
    instructions: [
      'Adjust Habitat Area A (km²), Regression Slope z (0.10 to 1.20), Y-Intercept Constant C, and Habitat Loss %.',
      'Inspect Species Richness S, Log-Log slope equation, and Species Extinction Loss forecast.',
    ],
    modelNotes:
      'Power-law biogeographic species–area richness estimator (S = C·A^z) paired with fragmentation retention scaling.',
    variables: [
      {id: 'areaKm2', label: 'Habitat Area A', symbol: 'A', unit: 'km²', min: 10, max: 5000, step: 50, defaultValue: 1000, allowNegative: false, allowZero: false},
      {
        id: 'slopeZ',
        label: 'Regression Slope z',
        symbol: 'z',
        unit: '',
        min: 0.1,
        max: 1.2,
        step: 0.05,
        defaultValue: 0.2,
        allowNegative: false,
        allowZero: false,
        discreteOptions: [
          {value: 0.15, label: 'Regional (z=0.15)'},
          {value: 0.35, label: 'Island Arch. (z=0.35)'},
          {value: 0.85, label: 'Continent (z=0.85)'},
        ],
      },
      {id: 'constC', label: 'Intercept Constant C', symbol: 'C', unit: '', min: 2, max: 40, step: 1, defaultValue: 12, allowNegative: false, allowZero: false},
      {id: 'lossPct', label: 'Habitat Area Loss', symbol: 'Loss', unit: '%', min: 0, max: 90, step: 5, defaultValue: 40, allowNegative: false, allowZero: true},
    ],
    presets: [
      {id: 'local-flora', label: 'Small Region (z=0.15, 1000 km²)', values: {areaKm2: 1000, slopeZ: 0.15, constC: 15, lossPct: 20}},
      {id: 'continent-frag', label: 'Tropical Fragmentation (z=0.85)', values: {areaKm2: 1000, slopeZ: 0.85, constC: 5, lossPct: 50}},
    ],
    guidedSteps: [
      {
        title: 'Compare Habitat Fragmentation Across Scales',
        instruction: 'Apply 50% Habitat Loss with Regional slope z = 0.15 vs Continental slope z = 0.85.',
        expectedObservation: 'With z = 0.15, 90.1% species remain; with steeper z = 0.85, nearly 44.5% of species vanish immediately!',
        presetValues: {areaKm2: 1000, slopeZ: 0.85, constC: 5, lossPct: 50},
      },
    ],
    quiz: [
      {
        id: 'bio13-q1',
        prompt: 'In log S = log C + z log A for small geographic regions regardless of taxonomic group, z typically lies around:',
        options: ['0.1 to 0.2', '0.8 to 1.2', '2.5 to 4.0', 'Negative values'],
        correctIndex: 0,
        explanation: 'Across Britain plants, California birds, and NY molluscs, local regional slopes stay remarkably steady in 0.1–0.2.',
      },
      {
        id: 'bio13-q2',
        prompt: 'Who hypothesized the Rivet Popper analogy comparing ecosystem species to airplane rivets?',
        options: ['Alexander von Humboldt', 'Paul Ehrlich', 'Robert May', 'David Tilman'],
        correctIndex: 1,
        explanation: 'Stanford ecologist Paul Ehrlich proposed the Rivet Popper hypothesis linking key species loss to ecosystem collapse.',
      },
      {
        id: 'bio13-q3',
        prompt: 'Which conservation approach protects an endangered tiger inside its intact forest ecosystem rather than a zoo?',
        options: ['Ex-situ cryopreservation', 'In-situ conservation (National Park / Biosphere Reserve)', 'Botanical garden', 'Seed bank'],
        correctIndex: 1,
        explanation: 'Preserving whole ecosystems and habitats on-site is In-situ conservation.',
      },
    ],
    relatedIds: ['bio-11-population', 'bio-12-ecosystem', 'bio-6-hardy-weinberg'],
    compute: (v) => {
      const richIntact = v.constC * Math.pow(v.areaKm2, v.slopeZ);
      const remArea = v.areaKm2 * (1 - v.lossPct / 100);
      const richRem = v.constC * Math.pow(Math.max(1, remArea), v.slopeZ);
      const speciesLost = Math.max(0, richIntact - richRem);
      const pctLost = (speciesLost / (richIntact || 1)) * 100;

      const chartPoints: {x: number; y: number}[] = [];
      for (let a = 100; a <= 5000; a += 250) {
        chartPoints.push({x: a, y: Number((v.constC * Math.pow(a, v.slopeZ)).toFixed(1))});
      }

      return {
        metrics: [
          {label: 'Intact Species Richness S', value: formatNum(richIntact, 0), unit: 'species', highlight: true},
          {label: `After ${v.lossPct}% Loss (${formatNum(remArea, 0)} km²)`, value: formatNum(richRem, 0), unit: `sp (${formatNum(pctLost, 1)}% lost)`, highlight: true},
          {label: 'Log₁₀ Linear Equation', value: `log S = ${formatNum(Math.log10(v.constC), 2)} + ${v.slopeZ}·log A`},
          {label: 'Estimated Species Extirpated', value: formatNum(speciesLost, 0), unit: 'species'},
        ],
        liveFormula: `S = ${v.constC} · (${v.areaKm2})^${v.slopeZ} = ${formatNum(richIntact, 0)} species`,
        observationSummary: `At slope z = ${v.slopeZ}, losing ${v.lossPct}% area leaves ${formatNum(richRem, 0)} of ${formatNum(richIntact, 0)} species (${formatNum(pctLost, 1)}% extinction impact).`,
        chartPoints,
        chartMeta: {xLabel: 'Habitat Area A (km²)', yLabel: 'Species Richness S'},
      };
    },
  },
];
