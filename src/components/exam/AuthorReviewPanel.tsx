import {CheckCircle2, ShieldCheck} from 'lucide-react';
import {
  BLOCKED_GOVERNANCE_SAMPLES,
  QUESTIONS_BY_ID,
  SCHEMES_BY_ID,
  VERIFIED_MAIN_PAPERS,
} from '../../data/verifiedPapers';
import {canPublishExamPaper} from '../../utils/examEvaluator';

export function AuthorReviewPanel() {
  return (
    <div className="bg-q12-surface border border-q12-border q12-card-radius p-6 space-y-5 apple-surface">
      <div>
        <div className="flex items-center gap-2 text-xs font-mono text-q12-success">
          <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>Verified Paper Audit &amp; Marking-Scheme Standards</span>
        </div>
        <h3 className="mt-1 text-lg font-bold text-q12-ink">
          Published Examination Hall Papers ({VERIFIED_MAIN_PAPERS.length} Verified)
        </h3>
        <p className="mt-1 text-xs text-q12-secondary leading-relaxed">
          All {VERIFIED_MAIN_PAPERS.length} examination papers available below have passed
          reviewer verification with a complete, teacher-verified Marking Scheme covering every
          question. Incomplete drafts ({BLOCKED_GOVERNANCE_SAMPLES.length} internal validation
          checks) are kept outside the student hall automatically.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {VERIFIED_MAIN_PAPERS.map((paper) => {
          const scheme = paper.markingSchemeId
            ? SCHEMES_BY_ID[paper.markingSchemeId]
            : null;
          const gate = canPublishExamPaper(paper, scheme, QUESTIONS_BY_ID);
          return (
            <div
              key={paper.id}
              className="p-3.5 q12-control-radius border border-q12-success/40 bg-q12-success-soft text-xs space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-q12-success">
                  {paper.title}
                </span>
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-q12-success shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{gate.allowed ? paper.publicationStatus : 'Pending'}</span>
                </span>
              </div>
              <p className="text-q12-success/85 font-mono">
                Marking Scheme: {paper.markingSchemeId} ({scheme?.approvalStatus}) ·{' '}
                {paper.questionIds.length} verified questions · Reviewer: {paper.approval.reviewedBy}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
