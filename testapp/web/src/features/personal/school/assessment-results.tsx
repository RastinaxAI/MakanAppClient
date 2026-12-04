'use client';
import { PageLead } from '@/components/ui/page-lead';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import { useAcademicScope } from './academic-scope';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { date } from '@/lib/formatting';
import { usePersonalApi } from '../provider';
import { Status } from './shared';
import { WorkflowPage } from './workflow';
import { evaluationLabel } from './evaluation-model';
import e from './evaluation.module.css';
import s from './school.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForAssessmentHistory = {
  text_47d0719f27c1: defaultInterfaceCopy.text_47d0719f27c1,
  text_5592e226d3dc: defaultInterfaceCopy.text_5592e226d3dc,
};
const interfaceCopyForAssignmentHistory1 = {
  text_24e566f7905f: defaultInterfaceCopy.text_24e566f7905f,
  text_28a910fd0f3f: defaultInterfaceCopy.text_28a910fd0f3f,
  text_410c47c7f8b7: defaultInterfaceCopy.text_410c47c7f8b7,
  text_5b81f53beda1: defaultInterfaceCopy.text_5b81f53beda1,
  text_6fd4ea2ac138: defaultInterfaceCopy.text_6fd4ea2ac138,
  text_78887da22764: defaultInterfaceCopy.text_78887da22764,
  text_9ea506c7898d: defaultInterfaceCopy.text_9ea506c7898d,
};
const interfaceCopyForExamHistory2 = {
  text_1447bc999cc2: defaultInterfaceCopy.text_1447bc999cc2,
  text_7dee19807d8f: defaultInterfaceCopy.text_7dee19807d8f,
  text_cb86a53fa7a6: defaultInterfaceCopy.text_cb86a53fa7a6,
  text_e82ba27cb37f: defaultInterfaceCopy.text_e82ba27cb37f,
};
const interfaceCopyForAssessmentResult3 = {
  text_321d09514a3f: defaultInterfaceCopy.text_321d09514a3f,
  text_8dc330a401b6: defaultInterfaceCopy.text_8dc330a401b6,
  text_e53e2ee5f402: defaultInterfaceCopy.text_e53e2ee5f402,
  text_f3bcbf2e028e: defaultInterfaceCopy.text_f3bcbf2e028e,
};
const interfaceCopyForExamResult4 = {
  text_06cb849dea5b: defaultInterfaceCopy.text_06cb849dea5b,
  text_993184c04686: defaultInterfaceCopy.text_993184c04686,
};
const interfaceCopyForResultCard5 = {
  format_838449e97408: defaultInterfaceCopy.format_838449e97408,
  text_4be8404a5b20: defaultInterfaceCopy.text_4be8404a5b20,
  text_6310111c0383: defaultInterfaceCopy.text_6310111c0383,
  text_928bdfd562d1: defaultInterfaceCopy.text_928bdfd562d1,
  text_a592243bf557: defaultInterfaceCopy.text_a592243bf557,
  text_de1696e646ee: defaultInterfaceCopy.text_de1696e646ee,
  text_e4f1cf0d1e04: defaultInterfaceCopy.text_e4f1cf0d1e04,
  text_f07a81a06253: defaultInterfaceCopy.text_f07a81a06253,
};

type S = components['schemas'];
export function AssessmentHistory({ id, exam = false }: { id: string; exam?: boolean }) {
  const uiText = useInterfaceCopy(interfaceCopyForAssessmentHistory);

  const { base } = useAcademicScope();
  return (
    <WorkflowPage
      title={exam ? uiText.text_47d0719f27c1 : uiText.text_5592e226d3dc}
      back={`${base}/${exam ? 'exams' : 'assignments'}/${id}`}
      roles={['Student']}
    >
      {exam ? <ExamHistory id={id} /> : <AssignmentHistory id={id} />}
    </WorkflowPage>
  );
}
function AssignmentHistory({ id }: { id: string }) {
  const uiText = useInterfaceCopy(interfaceCopyForAssignmentHistory1);

  const scope = useAcademicScope();
  const { base } = useAcademicScope();
  const q = usePersonalApi<S['SubmissionAttemptResult'][]>(
    `/api/v1/academic/assignments/${id}/attempts/me`,
  );
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  if (q.data.some((x) => x.assignmentId !== id || !scope.matches(x)))
    return <ErrorState error={new ApiError(502)} />;
  return (
    <section className={uiClass(e.panel)}>
      {q.data.length ? (
        <div className={uiClass(e.rows)}>
          {q.data.map((row) => (
            <article className={uiClass(e.row)} key={row.id}>
              <div>
                <h2>
                  {uiText.text_6fd4ea2ac138}
                  {row.attemptNumber.toLocaleString('fa-IR')}
                </h2>
                <small>
                  {row.status === 'Draft' ? uiText.text_410c47c7f8b7 : uiText.text_5b81f53beda1}
                  {uiText.text_78887da22764} {date(row.submittedAtUtc, true)}
                </small>
              </div>
              <Button asChild variant="outline">
                <Link
                  href={
                    row.status === 'Draft'
                      ? `${base}/assignments/${id}/answer?attempt=${row.id}`
                      : `${base}/submissions/${row.id}/result`
                  }
                >
                  {row.status === 'Draft' ? uiText.text_24e566f7905f : uiText.text_9ea506c7898d}
                </Link>
              </Button>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title={uiText.text_28a910fd0f3f} />
      )}
    </section>
  );
}
function ExamHistory({ id }: { id: string }) {
  const uiText = useInterfaceCopy(interfaceCopyForExamHistory2);

  const { base } = useAcademicScope();
  const q = usePersonalApi<S['StudentExamAttemptSummaryDto'][]>(
    `/api/v1/academic/exams/${id}/attempts/me`,
  );
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  return (
    <section className={uiClass(e.panel)}>
      {q.data.length ? (
        <div className={uiClass(e.rows)}>
          {q.data.map((row) => (
            <article key={row.examAttemptId} className={uiClass(e.row)}>
              <div>
                <h2>
                  {uiText.text_1447bc999cc2}
                  {row.attemptNumber.toLocaleString('fa-IR')}
                </h2>
                <small>{date(row.startedAtUtc, true)}</small>
              </div>
              <Button variant="outline" asChild>
                <Link
                  href={
                    row.status === 'InProgress'
                      ? `${base}/exams/${id}`
                      : `${base}/exam-submissions/${row.examAttemptId}/result`
                  }
                >
                  {row.status === 'InProgress'
                    ? uiText.text_cb86a53fa7a6
                    : uiText.text_e82ba27cb37f}
                </Link>
              </Button>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title={uiText.text_7dee19807d8f} />
      )}
    </section>
  );
}
export function AssessmentResult({ id, exam = false }: { id: string; exam?: boolean }) {
  const uiText = useInterfaceCopy(interfaceCopyForAssessmentResult3);

  const { base } = useAcademicScope();
  const scope = useAcademicScope();
  return (
    <WorkflowPage
      title={exam ? uiText.text_e53e2ee5f402 : uiText.text_321d09514a3f}
      back={base}
      roles={['Student', 'Parent']}
    >
      {scope.parent && !scope.hasChild ? (
        <EmptyState title={uiText.text_f3bcbf2e028e} description={uiText.text_8dc330a401b6} />
      ) : exam ? (
        <ExamResult id={id} parent={scope.parent} />
      ) : (
        <AssignmentResult id={id} parent={scope.parent} />
      )}
    </WorkflowPage>
  );
}
function AssignmentResult({ id, parent }: { id: string; parent: boolean }) {
  const q = usePersonalApi<S['StudentReleasedResult'] | S['ParentReleasedResult']>(
    `/api/v1/academic/submission-attempts/${id}/${parent ? 'guardian-result' : 'result'}`,
    { poll: 15000 },
  );
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  if (q.data.submissionAttemptId !== id) return <ErrorState error={new ApiError(502)} />;
  // Only the dedicated audience-safe DTO is rendered. Never fetch evaluator data here.
  const feedback = parent
    ? (q.data as S['ParentReleasedResult']).guardianVisibleFeedback
    : (q.data as S['StudentReleasedResult']).learnerFeedback;
  return (
    <ResultCard
      score={q.data.score}
      maximum={q.data.maxScore}
      feedback={feedback}
      released={q.data.releasedAtUtc}
      revision={q.data.evaluationRevisionNumber}
    />
  );
}
function ExamResult({ id, parent }: { id: string; parent: boolean }) {
  const uiText = useInterfaceCopy(interfaceCopyForExamResult4);

  const q = usePersonalApi<S['StudentExamResultDto'] | S['GuardianExamResultDto']>(
    `/api/v1/academic/exam-attempts/${id}/${parent ? 'guardian-result' : 'result'}`,
    { poll: 15000 },
  );
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  const value = q.data;
  if (value.examAttemptId !== id) return <ErrorState error={new ApiError(502)} />;
  if (value.releaseStatus !== 'Released')
    return (
      <section className={uiClass(e.panel)}>
        <Status>{evaluationLabel(value.releaseStatus)}</Status>
        <h2>{uiText.text_993184c04686}</h2>
        <p className={uiClass(s.hint)}>{uiText.text_06cb849dea5b}</p>
      </section>
    );
  const feedback = parent
    ? (value as S['GuardianExamResultDto']).guardianVisibleFeedback
    : (value as S['StudentExamResultDto']).learnerFeedback;
  return (
    <ResultCard
      score={value.score}
      maximum={value.maximumScore}
      feedback={feedback}
      released={value.releasedAtUtc}
      revision={value.gradeRevisionNumber}
    />
  );
}
function ResultCard({
  score,
  maximum,
  feedback,
  released,
  revision,
}: {
  score: number | null;
  maximum: number | null;
  feedback: string | null;
  released: string | null;
  revision: number | null;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForResultCard5);

  return (
    <>
      <PageLead
        variant="form"
        title={uiText.text_4be8404a5b20}
        description={uiText.text_e4f1cf0d1e04}
      />
      <section className={uiClass(e.panel)}>
        <div className={uiClass(e.score)}>
          <strong>
            {score === null ? uiText.text_f07a81a06253 : score.toLocaleString('fa-IR')}
          </strong>
          <span>
            {maximum === null
              ? uiText.text_de1696e646ee
              : uiText.text_928bdfd562d1 + maximum.toLocaleString('fa-IR')}
          </span>
        </div>
        <h3>{uiText.text_6310111c0383}</h3>
        <p className={uiClass(e.answer)} dir="auto">
          {feedback || uiText.text_a592243bf557}
        </p>
        <p className={uiClass(s.hint)}>
          {date(released, true)}
          {revision !== null ? uiText.format_838449e97408(revision.toLocaleString('fa-IR')) : ''}
        </p>
      </section>
    </>
  );
}
