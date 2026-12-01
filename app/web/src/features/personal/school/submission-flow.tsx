'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { Textarea as NativeTextarea } from '@/components/ui/input';

import { uiClass } from '@/components/v5/classes';

import { useAcademicScope } from './academic-scope';
import { PageBack } from '@/components/navigation/page-back';
import { ReferenceFrame } from '@/features/reference/frame';
import { useTextDraft } from '@/components/hooks/use-text-draft';
import { Button } from '@/components/ui/button';
import { ErrorState, LoadingSkeleton } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { contextSignature } from '@/lib/client-surface';
import { date } from '@/lib/formatting';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useId, useRef, useState } from 'react';
import { CheckCircle2, ChevronDown, FilePenLine, FileText, Save } from '@/components/ui/icons';
import { usePersonal, usePersonalApi } from '../provider';
import r from './assessment.module.css';
import { SubmissionFiles } from './submission-files';
import { SchoolHeading, useSchoolAction } from './shared';
import {
  canReviewSubmission,
  receiptFromAttempt,
  validSubmissionReceipt,
  type SubmissionStage,
} from './submission-model';
import * as defaultInterfaceCopy from '@/content/fa';
import { useQueryClient } from '@tanstack/react-query';
const interfaceCopyForSubmissionFlow = {
  text_9b6a410d2fd4: defaultInterfaceCopy.text_9b6a410d2fd4,
  text_9e0ab9989a34: defaultInterfaceCopy.text_9e0ab9989a34,
  text_e9579f397088: defaultInterfaceCopy.text_e9579f397088,
};
const interfaceCopyForOwnSubmission1 = {
  assignmentUi: defaultInterfaceCopy.assignmentUi,
  text_185168f80806: defaultInterfaceCopy.text_185168f80806,
  text_42c85a968ff2: defaultInterfaceCopy.text_42c85a968ff2,
};
const interfaceCopyForSubmissionEditor2 = {
  apiErrorCopy: defaultInterfaceCopy.apiErrorCopy,
  assignmentUi: defaultInterfaceCopy.assignmentUi,
  text_06746a73b060: defaultInterfaceCopy.text_06746a73b060,
  text_08ca6c6d28a0: defaultInterfaceCopy.text_08ca6c6d28a0,
  text_1d97dfd8b2fc: defaultInterfaceCopy.text_1d97dfd8b2fc,
  text_268a03f27704: defaultInterfaceCopy.text_268a03f27704,
  text_2f5412466e47: defaultInterfaceCopy.text_2f5412466e47,
  text_3377c18a0960: defaultInterfaceCopy.text_3377c18a0960,
  text_384ce99126d0: defaultInterfaceCopy.text_384ce99126d0,
  text_410c47c7f8b7: defaultInterfaceCopy.text_410c47c7f8b7,
  text_59ca5495819c: defaultInterfaceCopy.text_59ca5495819c,
  text_68d7eb08efbc: defaultInterfaceCopy.text_68d7eb08efbc,
  text_6f26079ce668: defaultInterfaceCopy.text_6f26079ce668,
  text_71e6f07218a9: defaultInterfaceCopy.text_71e6f07218a9,
  text_765ece4bf409: defaultInterfaceCopy.text_765ece4bf409,
  text_7b00ccc5488b: defaultInterfaceCopy.text_7b00ccc5488b,
  text_7b938dd0baa1: defaultInterfaceCopy.text_7b938dd0baa1,
  text_8315dc440d8b: defaultInterfaceCopy.text_8315dc440d8b,
  text_8db870221ba1: defaultInterfaceCopy.text_8db870221ba1,
  text_911bee269a92: defaultInterfaceCopy.text_911bee269a92,
  text_9160be1d11fd: defaultInterfaceCopy.text_9160be1d11fd,
  text_9560630f8636: defaultInterfaceCopy.text_9560630f8636,
  text_9d50c961e634: defaultInterfaceCopy.text_9d50c961e634,
  text_a386b4b3f356: defaultInterfaceCopy.text_a386b4b3f356,
  text_a432b50514c8: defaultInterfaceCopy.text_a432b50514c8,
  text_a92abd249599: defaultInterfaceCopy.text_a92abd249599,
  text_b178997648da: defaultInterfaceCopy.text_b178997648da,
  text_b65a1b4e036c: defaultInterfaceCopy.text_b65a1b4e036c,
  text_bd904ba4e9f5: defaultInterfaceCopy.text_bd904ba4e9f5,
  text_c3e146dab247: defaultInterfaceCopy.text_c3e146dab247,
  text_c40f664ec596: defaultInterfaceCopy.text_c40f664ec596,
  text_c524c2bf4099: defaultInterfaceCopy.text_c524c2bf4099,
  text_db45f95e898b: defaultInterfaceCopy.text_db45f95e898b,
  text_db72fa383443: defaultInterfaceCopy.text_db72fa383443,
  text_de52acd1c81a: defaultInterfaceCopy.text_de52acd1c81a,
  text_e9579f397088: defaultInterfaceCopy.text_e9579f397088,
  text_eb751dedb61d: defaultInterfaceCopy.text_eb751dedb61d,
  text_f6a1f07de0a0: defaultInterfaceCopy.text_f6a1f07de0a0,
  text_f863f1753616: defaultInterfaceCopy.text_f863f1753616,
  text_fdda4c37fb68: defaultInterfaceCopy.text_fdda4c37fb68,
};
const interfaceCopyForAssignmentBrief3 = {
  text_2b26e703adf2: defaultInterfaceCopy.text_2b26e703adf2,
  text_56c43e096bb9: defaultInterfaceCopy.text_56c43e096bb9,
  text_7647e0a413cb: defaultInterfaceCopy.text_7647e0a413cb,
  text_f5687ebf71ed: defaultInterfaceCopy.text_f5687ebf71ed,
};

type S = components['schemas'];

export function SubmissionFlow({ id, stage }: { id: string; stage: SubmissionStage }) {
  const uiText = useInterfaceCopy(interfaceCopyForSubmissionFlow);

  const { routes: schoolRoutes } = useAcademicScope();
  const { session } = usePersonal();
  const scope = useAcademicScope();
  if (!scope.learner) return <ErrorState error={new ApiError(403)} />;
  if (scope.personal)
    return <OwnSubmission key={session.revision + ':' + id + ':' + stage} id={id} stage={stage} />;
  return (
    <ReferenceFrame
      id="MK-06"
      title={
        stage === 'review'
          ? uiText.text_9e0ab9989a34
          : stage === 'receipt'
            ? uiText.text_9b6a410d2fd4
            : uiText.text_e9579f397088
      }
      back={schoolRoutes.assignment(id)}
      layout="editor"
      contentWidth={1180}
    >
      <OwnSubmission key={session.revision + ':' + id + ':' + stage} id={id} stage={stage} />
    </ReferenceFrame>
  );
}
function OwnSubmission({ id, stage }: { id: string; stage: SubmissionStage }) {
  const uiText = useInterfaceCopy(interfaceCopyForOwnSubmission1);

  const { routes: schoolRoutes } = useAcademicScope();
  const router = useRouter(),
    requested = useSearchParams().get('attempt');
  const q = usePersonalApi<S['SubmissionAttemptResult'][]>(
    `/api/v1/academic/assignments/${id}/attempts/me`,
  );
  const a = useSchoolAction();
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  const candidate = requested
    ? q.data.find((item) => item.id === requested)
    : (q.data.find((item) => item.status === 'Draft') ??
      (stage === 'receipt'
        ? q.data
            .filter((item) => item.status === 'Submitted')
            .sort((a, b) => b.attemptNumber - a.attemptNumber)[0]
        : undefined));
  if (!candidate)
    return (
      <>
        <SchoolHeading title={uiText.text_185168f80806} />
        <section className={r.statePanel} data-submission-start>
          <span className={r.activityIcon}>
            <FilePenLine size={26} aria-hidden="true" />
          </span>
          <h2>{uiText.assignmentUi.startTitle}</h2>
          <p>{uiText.assignmentUi.startHint}</p>
          <Button
            disabled={a.busy || stage !== 'answer'}
            onClick={async () => {
              const result = await a.run<S['SubmissionAttemptResult']>(
                `/api/v1/academic/assignments/${id}/attempts`,
              );
              if (result) router.replace(schoolRoutes.answer(id) + '?attempt=' + result.id);
            }}
          >
            {uiText.text_42c85a968ff2}
          </Button>
          <PageBack href={schoolRoutes.assignment(id)} />
          {a.feedback}
        </section>
      </>
    );
  return <LoadedSubmission key={candidate.id} id={id} attemptId={candidate.id} stage={stage} />;
}
function LoadedSubmission({
  id,
  attemptId,
  stage,
}: {
  id: string;
  attemptId: string;
  stage: SubmissionStage;
}) {
  const scope = useAcademicScope();
  const q = usePersonalApi<S['SubmissionAttemptResult']>(
    `/api/v1/academic/submission-attempts/${attemptId}`,
  );
  if (q.isPending) return <LoadingSkeleton />;
  const transientReadError =
    q.isError && q.error instanceof ApiError && (q.error.status === 0 || q.error.status >= 500);
  if (q.isError && (!q.data || !transientReadError))
    return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  if (!q.data || q.data.assignmentId !== id || !scope.matches(q.data) || !q.data.contentVisible)
    return <ErrorState error={new ApiError(403)} />;
  return (
    <SubmissionEditor
      value={q.data}
      stage={stage}
      readError={q.isError ? q.error : undefined}
      readDataAt={q.dataUpdatedAt ? new Date(q.dataUpdatedAt).toISOString() : undefined}
      reading={q.isFetching}
      reload={() => q.refetch().then((result) => result.data)}
    />
  );
}
function SubmissionEditor({
  value,
  stage,
  reload,
  readError,
  reading,
  readDataAt,
}: {
  value: S['SubmissionAttemptResult'];
  stage: SubmissionStage;
  reload: () => Promise<S['SubmissionAttemptResult'] | undefined>;
  readError?: unknown;
  reading?: boolean;
  readDataAt?: string;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForSubmissionEditor2);

  const { routes: schoolRoutes } = useAcademicScope();
  const { session } = usePersonal(),
    router = useRouter(),
    cache = useQueryClient();
  const draft = useTextDraft(
    `${session.user.id}:${contextSignature(session.context)}:submission:${value.id}`,
    value.answerText ?? '',
    value.rowVersion,
  );
  const [error, setError] = useState<unknown>(),
    [fileBusy, setFileBusy] = useState(false),
    [filePending, setFilePending] = useState(false),
    [submitting, setSubmitting] = useState(false),
    [refreshing, setRefreshing] = useState(false),
    lock = useRef(false),
    refreshLock = useRef(false);
  const a = useSchoolAction({
    onRefresh: () => void refreshContext(),
    refreshing: refreshing || reading,
  });
  const blocked = !!readError || reading || refreshing;
  async function refreshContext() {
    if (refreshLock.current) return;
    refreshLock.current = true;
    setRefreshing(true);
    setError(undefined);
    try {
      const paths = [
        `/api/v1/academic/assignments/${value.assignmentId}`,
        `/api/v1/academic/submission-attempts/${value.id}`,
      ];
      await cache.refetchQueries(
        {
          queryKey: ['personal', session.user.id, session.revision],
          predicate: (query) => paths.includes(String(query.queryKey[3])),
        },
        { throwOnError: true },
      );
    } catch (e) {
      if (!(e instanceof Error && e.name === 'AbortError')) setError(e);
    } finally {
      refreshLock.current = false;
      setRefreshing(false);
    }
  }
  const query = '?attempt=' + value.id;
  const confirmed = receiptFromAttempt(value);
  const headingId = useId();
  async function submit() {
    if (lock.current || blocked || filePending) return;
    lock.current = true;
    setSubmitting(true);
    setError(undefined);
    try {
      const latest = await reload();
      if (!latest) throw new ApiError(503);
      if (receiptFromAttempt(latest)) {
        router.replace(schoolRoutes.receipt(value.assignmentId) + query);
        return;
      }
      if (latest.rowVersion !== value.rowVersion)
        throw new ApiError(409, { code: 'SUBMISSION_VERSION_CONFLICT' });
      const receipt = await a.run<S['SubmissionReceipt']>(
        `/api/v1/academic/submission-attempts/${value.id}/submit`,
        { expectedRowVersion: value.rowVersion },
      );
      if (receipt && validSubmissionReceipt(receipt, value.assignmentId, value.id)) {
        draft.reset();
        router.replace(schoolRoutes.receipt(value.assignmentId) + query);
        return;
      }
      // Lost response is not a failure guarantee: only an authoritative Submitted read reconciles it.
      const after = await reload();
      if (after && receiptFromAttempt(after)) {
        draft.reset();
        router.replace(schoolRoutes.receipt(value.assignmentId) + query);
      } else if (receipt) throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
    } catch (e) {
      setError(e);
    } finally {
      lock.current = false;
      setSubmitting(false);
    }
  }
  if (stage === 'receipt')
    return (
      <>
        <SchoolHeading title={uiText.text_a92abd249599} />
        <section className={r.statePanel} data-submission-receipt>
          {confirmed ? (
            <div className={r.receiptSummary}>
              <CheckCircle2 size={48} aria-hidden="true" />
              <h2>{uiText.text_db45f95e898b}</h2>
              <p>
                {uiText.text_911bee269a92}
                {confirmed.attemptNumber.toLocaleString('fa-IR')}
              </p>
              <p>
                {uiText.text_9160be1d11fd}
                {date(confirmed.submittedAtUtc, true)}
              </p>
              <p>{uiText.assignmentUi.receiptHint}</p>
            </div>
          ) : (
            <p role="alert">{uiText.text_7b938dd0baa1}</p>
          )}
          {confirmed && <SubmissionFiles value={value} />}
          <PageBack href={schoolRoutes.assignment(value.assignmentId)} />
        </section>
      </>
    );
  if (confirmed)
    return (
      <>
        <SchoolHeading title={uiText.text_bd904ba4e9f5} />
        <section className={r.statePanel}>
          <CheckCircle2 size={40} aria-hidden="true" />
          <p>{uiText.text_b178997648da}</p>
          <Button asChild>
            <Link href={schoolRoutes.receipt(value.assignmentId) + query}>
              {uiText.text_9560630f8636}
            </Link>
          </Button>
        </section>
      </>
    );
  return (
    <div
      className={uiClass(r.workspace)}
      data-school-form
      data-submission-workspace
      data-stage={stage}
    >
      <p className={r.intro}>{uiText.text_fdda4c37fb68}</p>
      <ol className={uiClass(r.steps)} aria-label={uiText.text_f863f1753616}>
        {[uiText.text_08ca6c6d28a0, uiText.text_8315dc440d8b, uiText.text_db72fa383443].map(
          (title, i) => (
            <li
              key={title}
              aria-current={(stage === 'answer' ? i === 0 : i === 1) ? 'step' : undefined}
            >
              <span>{(i + 1).toLocaleString('fa-IR')}</span>
              <b>{title}</b>
            </li>
          ),
        )}
      </ol>
      <div className={uiClass(r.layout)}>
        <div className={uiClass(r.mainColumn)}>
          <section className={uiClass(r.panel)} data-submission-editor>
            <div className={r.editorHeading}>
              <FilePenLine size={22} />
              <h2 id={headingId}>
                {stage === 'answer' ? uiText.text_e9579f397088 : uiText.text_de52acd1c81a}
              </h2>
            </div>
            {stage === 'answer' ? (
              <>
                <div className={uiClass(r.answerField)}>
                  <NativeTextarea
                    aria-labelledby={headingId}
                    rows={8}
                    value={draft.text}
                    disabled={fileBusy || a.busy || !draft.ready || value.status !== 'Draft'}
                    onChange={(e) => draft.setText(e.target.value)}
                    placeholder={uiText.text_59ca5495819c}
                  />
                </div>
                {draft.baseVersion !== value.rowVersion && (
                  <p role="alert">{uiText.text_268a03f27704}</p>
                )}
                <div className={uiClass(r.editorBar)} data-dirty={draft.dirty}>
                  <span>
                    {draft.dirty ? <Save size={15} /> : <CheckCircle2 size={15} />}
                    {draft.dirty ? uiText.text_384ce99126d0 : uiText.text_06746a73b060}
                  </span>
                  <span>
                    {draft.text.length.toLocaleString('fa-IR')}
                    {uiText.text_c3e146dab247}
                  </span>
                </div>
                <div className={uiClass(r.actions)} data-submission-actions>
                  <Button
                    variant="outline"
                    disabled={blocked || a.busy || fileBusy || !draft.ready || !draft.dirty}
                    onClick={async () => {
                      const result = await a.run<S['SubmissionAttemptResult']>(
                        `/api/v1/academic/submission-attempts/${value.id}/draft`,
                        { answerText: draft.text, expectedRowVersion: draft.baseVersion },
                        'PATCH',
                      );
                      if (result) {
                        draft.reset(result.answerText ?? '', result.rowVersion);
                        await reload();
                      }
                    }}
                  >
                    {uiText.text_3377c18a0960}
                  </Button>
                  <Button
                    disabled={
                      a.busy ||
                      blocked ||
                      fileBusy ||
                      filePending ||
                      !draft.ready ||
                      !canReviewSubmission(value, draft.text, draft.dirty)
                    }
                    onClick={() => router.push(schoolRoutes.review(value.assignmentId) + query)}
                  >
                    {uiText.text_2f5412466e47}
                  </Button>
                </div>
                <p className={r.muted}>
                  {draft.dirty
                    ? uiText.text_9d50c961e634
                    : filePending
                      ? uiText.apiErrorCopy.pendingAttachment
                      : canReviewSubmission(value, draft.text, false)
                        ? uiText.text_c40f664ec596
                        : uiText.text_eb751dedb61d}
                </p>
              </>
            ) : (
              <>
                <p className={uiClass(r.reviewText)} dir="auto">
                  {value.answerText || uiText.text_c524c2bf4099}
                </p>
                <p className={r.muted}>{uiText.text_6f26079ce668}</p>
                <div className={uiClass(r.actions)} data-submission-actions>
                  <Button asChild variant="outline">
                    <Link href={schoolRoutes.answer(value.assignmentId) + query}>
                      {uiText.text_765ece4bf409}
                    </Link>
                  </Button>
                  <Button
                    disabled={
                      submitting ||
                      filePending ||
                      blocked ||
                      fileBusy ||
                      a.busy ||
                      !canReviewSubmission(value, value.answerText ?? '', false)
                    }
                    onClick={() => void submit()}
                  >
                    {submitting ? uiText.text_1d97dfd8b2fc : uiText.text_f6a1f07de0a0}
                  </Button>
                </div>
              </>
            )}
            {a.feedback}
            {!!error && (
              <ErrorState error={error} onRefresh={() => void refreshContext()} busy={refreshing} />
            )}
            {!!readError && (
              <ErrorState
                error={readError}
                onRetry={() => void refreshContext()}
                busy={refreshing || reading}
                staleDataAt={readDataAt}
              />
            )}
          </section>
          <SubmissionFiles
            value={value}
            editable={stage === 'answer'}
            disabled={blocked || a.busy || !draft.ready || draft.dirty}
            onRefresh={() => void refreshContext()}
            refreshing={refreshing || reading}
            onPendingChange={setFilePending}
            onBusy={setFileBusy}
            onSaved={async (updated) => {
              draft.reset(updated.answerText ?? '', updated.rowVersion);
              await reload();
            }}
          />
        </div>
        <aside className={uiClass(r.sidebar)} aria-label={uiText.text_a386b4b3f356}>
          <AssignmentBrief value={value} />
          <section>
            <h2>{uiText.text_7b00ccc5488b}</h2>
            <dl>
              <div>
                <dt>{uiText.text_b65a1b4e036c}</dt>
                <dd>{value.attemptNumber.toLocaleString('fa-IR')}</dd>
              </div>
              <div>
                <dt>{uiText.text_71e6f07218a9}</dt>
                <dd>
                  {value.attachments.length.toLocaleString('fa-IR')}
                  {uiText.text_8db870221ba1}
                </dd>
              </div>
              <div>
                <dt>{uiText.text_68d7eb08efbc}</dt>
                <dd>{uiText.text_410c47c7f8b7}</dd>
              </div>
            </dl>
            <p className={uiClass(r.note)}>{uiText.text_a432b50514c8}</p>
          </section>
        </aside>
      </div>
    </div>
  );
}

function AssignmentBrief({ value }: { value: S['SubmissionAttemptResult'] }) {
  const uiText = useInterfaceCopy(interfaceCopyForAssignmentBrief3);

  const q = usePersonalApi<S['AssignmentResult']>(
    '/api/v1/academic/assignments/' + value.assignmentId,
  );
  return (
    <section>
      {q.isPending ? (
        <LoadingSkeleton />
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      ) : (
        <>
          <details className={r.briefDetails}>
            <summary>
              <FileText size={22} aria-hidden="true" />
              <span>
                <small>{uiText.text_7647e0a413cb}</small>
                <strong>{q.data.title}</strong>
              </span>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <div className={r.briefContent}>
              <dl>
                <div>
                  <dt>{uiText.text_56c43e096bb9}</dt>
                  <dd>{q.data.classTitle}</dd>
                </div>
                <div>
                  <dt>{uiText.text_2b26e703adf2}</dt>
                  <dd>{date(q.data.dueAtUtc, true)}</dd>
                </div>
              </dl>
              {q.data.versionId === value.assignmentVersionId && (
                <p className={uiClass(r.instructions)} dir="auto">
                  {q.data.description}
                </p>
              )}
            </div>
          </details>
          {q.data.versionId !== value.assignmentVersionId && (
            <p className={uiClass(r.muted)}>{uiText.text_f5687ebf71ed}</p>
          )}
        </>
      )}
    </section>
  );
}
