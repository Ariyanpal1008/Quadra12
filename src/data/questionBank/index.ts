import type {SubjectId} from '../pcmbData';
import type {VerifiedQuestion} from '../v3Types';
import {PHYSICS_QUESTIONS} from './physicsQuestions';
import {CHEMISTRY_QUESTIONS} from './chemistryQuestions';
import {BIOLOGY_QUESTIONS} from './biologyQuestions';
import {MATHS_QUESTIONS} from './mathsQuestions';

const V35_QUESTION_DIAGRAM_REFS: Record<string, string> = {
  'phy-q-004': 'phy-v35-gauss-hemisphere',
  'phy-q-033': 'phy-v35-cell-vi-graph',
  'phy-q-075': 'phy-v35-lcr-resonance',
  'phy-q-076': 'phy-v35-rc-phasor',
  'phy-q-078': 'phy-v35-lcr-resonance',
  'phy-q-083': 'phy-v35-rc-phasor',
  'phy-q-131': 'phy-v35-photoelectric-iv',
  'chem-q-030': 'chem-v35-kohlrausch-plot',
  'chem-q-050': 'chem-v35-first-order-plot',
  'bio-q-118': 'bio-v35-gel-electrophoresis',
  'bio-q-134': 'bio-v35-dna-probe',
  'bio-q-145': 'bio-v35-age-pyramids',
  'math-q-126': 'math-v35-circle-family',
  'math-q-158': 'math-v35-lpp-feasible-1',
  'math-q-166': 'math-v35-lpp-feasible-2',
};

function enrichDiagrams(items: VerifiedQuestion[]): VerifiedQuestion[] {
  return items.map((q) => {
    const ref = V35_QUESTION_DIAGRAM_REFS[q.id];
    return ref && !q.diagramRefId ? {...q, diagramRefId: ref} : q;
  });
}

const ENRICHED_PHYSICS = enrichDiagrams(PHYSICS_QUESTIONS);
const ENRICHED_CHEMISTRY = enrichDiagrams(CHEMISTRY_QUESTIONS);
const ENRICHED_BIOLOGY = enrichDiagrams(BIOLOGY_QUESTIONS);
const ENRICHED_MATHS = enrichDiagrams(MATHS_QUESTIONS);

export {
  ENRICHED_PHYSICS as PHYSICS_QUESTIONS,
  ENRICHED_CHEMISTRY as CHEMISTRY_QUESTIONS,
  ENRICHED_BIOLOGY as BIOLOGY_QUESTIONS,
  ENRICHED_MATHS as MATHS_QUESTIONS,
};

export const ALL_VERIFIED_QUESTIONS: VerifiedQuestion[] = [
  ...ENRICHED_PHYSICS,
  ...ENRICHED_CHEMISTRY,
  ...ENRICHED_BIOLOGY,
  ...ENRICHED_MATHS,
];

const QUESTION_MAP = new Map<string, VerifiedQuestion>(
  ALL_VERIFIED_QUESTIONS.map((q) => [q.id, q]),
);

export function getQuestionsBySubject(subjectId: SubjectId): VerifiedQuestion[] {
  return ALL_VERIFIED_QUESTIONS.filter((q) => q.subjectId === subjectId);
}

export function getVerifiedQuestionById(id: string): VerifiedQuestion | undefined {
  return QUESTION_MAP.get(id);
}

export function getQuestionsForChapter(
  subjectId: SubjectId,
  chapterId: string,
): VerifiedQuestion[] {
  return ALL_VERIFIED_QUESTIONS.filter(
    (q) => q.subjectId === subjectId && q.chapterId === chapterId,
  );
}
