'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { Input as NativeInput, Textarea as NativeTextarea } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import { useAcademicScope } from './academic-scope';
import { useState } from 'react';
import { PublicationReceipt } from './publication-receipt';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ConfirmAction } from '@/components/ui/confirm-action';
import { JalaliDateInput } from '@/components/ui/jalali-date-input';
import { ErrorState, LoadingSkeleton } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { date, localDateTime, utcDateTime } from '@/lib/formatting';
import { usePersonal, usePersonalApi } from '../provider';
import { ActivityDeliveryStatus } from './activity-delivery';
import { WorkflowPage, WorkflowForm, WorkflowDraftConflict, useWorkflowDraft } from './workflow';
import { useAssessmentAction } from './use-assessment-action';
import { Field, Status, toUtc, useSchoolAction } from './shared';
import { AssignmentFiles } from './assignment-files';
import e from './evaluation.module.css';
import s from './school.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForAssignmentEditPage = {
  text_1d3577cf9675: defaultInterfaceCopy.text_1d3577cf9675,
  text_75b3b6a69681: defaultInterfaceCopy.text_75b3b6a69681,
};
const interfaceCopyForAssignmentEditor1 = {
  text_0e469bc1ffab: defaultInterfaceCopy.text_0e469bc1ffab,
  text_187e46cf3b71: defaultInterfaceCopy.text_187e46cf3b71,
  text_1acb0e529075: defaultInterfaceCopy.text_1acb0e529075,
  text_1d3c268468ff: defaultInterfaceCopy.text_1d3c268468ff,
  text_25823dfdfd3f: defaultInterfaceCopy.text_25823dfdfd3f,
  text_2b26e703adf2: defaultInterfaceCopy.text_2b26e703adf2,
  text_44e4555f21d7: defaultInterfaceCopy.text_44e4555f21d7,
  text_5c7f069cd852: defaultInterfaceCopy.text_5c7f069cd852,
  text_74190f4bb095: defaultInterfaceCopy.text_74190f4bb095,
  text_8dd151936022: defaultInterfaceCopy.text_8dd151936022,
  text_9f129855c90d: defaultInterfaceCopy.text_9f129855c90d,
  text_c864088e1061: defaultInterfaceCopy.text_c864088e1061,
  text_d70d2d795615: defaultInterfaceCopy.text_d70d2d795615,
  text_dd322d284113: defaultInterfaceCopy.text_dd322d284113,
  text_fa2690fb6104: defaultInterfaceCopy.text_fa2690fb6104,
  text_fbf33464a790: defaultInterfaceCopy.text_fbf33464a790,
  text_fea95daa2cd8: defaultInterfaceCopy.text_fea95daa2cd8,
};
const interfaceCopyForAssignmentPublish2 = {
  text_1acb0e529075: defaultInterfaceCopy.text_1acb0e529075,
  text_2391d7b29480: defaultInterfaceCopy.text_2391d7b29480,
  text_250a7c7f7fe9: defaultInterfaceCopy.text_250a7c7f7fe9,
  text_31b5276a70f5: defaultInterfaceCopy.text_31b5276a70f5,
  text_410c47c7f8b7: defaultInterfaceCopy.text_410c47c7f8b7,
  text_56c43e096bb9: defaultInterfaceCopy.text_56c43e096bb9,
  text_5c7f069cd852: defaultInterfaceCopy.text_5c7f069cd852,
  text_a6eef9f48911: defaultInterfaceCopy.text_a6eef9f48911,
  text_b48aed6cd968: defaultInterfaceCopy.text_b48aed6cd968,
  text_c23a4b046c4e: defaultInterfaceCopy.text_c23a4b046c4e,
  text_d165c340ec56: defaultInterfaceCopy.text_d165c340ec56,
  text_d70d2d795615: defaultInterfaceCopy.text_d70d2d795615,
  text_e4f1cf0d1e04: defaultInterfaceCopy.text_e4f1cf0d1e04,
  text_e6701e88678e: defaultInterfaceCopy.text_e6701e88678e,
  text_fbf33464a790: defaultInterfaceCopy.text_fbf33464a790,
  text_fcd548d11d3f: defaultInterfaceCopy.text_fcd548d11d3f,
};

type S = components['schemas'];
export function AssignmentEditPage({ id, publish = false }: { id: string; publish?: boolean }) {
  const uiText = useInterfaceCopy(interfaceCopyForAssignmentEditPage);

  const { base } = useAcademicScope();
  return (
    <WorkflowPage
      form={!publish}
      title={publish ? uiText.text_75b3b6a69681 : uiText.text_1d3577cf9675}
      back={`${base}/assignments/${id}`}
      roles={['Teacher', 'Manager']}
    >
      <AssignmentLoader id={id} publish={publish} />
    </WorkflowPage>
  );
}
function AssignmentLoader({ id, publish }: { id: string; publish: boolean }) {
  const scope = useAcademicScope();
  const q = usePersonalApi<S['AssignmentResult']>('/api/v1/academic/assignments/' + id);
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  if (q.data.id !== id || !scope.matches(q.data)) return <ErrorState error={new ApiError(404)} />;
  if (!publish && q.data.status === 'Published' && (!scope.personal || scope.personal.assignments))
    return <SubmissionPolicy value={q.data} refresh={() => void q.refetch()} />;
  return publish ? (
    <AssignmentPublish value={q.data} refresh={() => q.refetch({ throwOnError: true })} />
  ) : (
    <AssignmentEditor value={q.data} />
  );
}
function SubmissionPolicy({
  value,
  refresh,
}: {
  value: S['AssignmentResult'];
  refresh: () => void;
}) {
  const { t } = useI18n();
  const uiText = useInterfaceCopy(interfaceCopyForAssignmentEditor1);
  const { base } = useAcademicScope();
  const router = useRouter();
  const originalDue = localDateTime(value.dueAtUtc);
  const draft = useWorkflowDraft(
    'submission-policy:' + value.id,
    { due: originalDue, late: value.allowLateSubmission },
    value.assignmentRowVersion + ':' + value.versionRowVersion,
  );
  const action = useSchoolAction({ onRefresh: refresh });
  const extended = draft.values.due !== originalDue;
  // The picker displays minutes. A change to Late alone must preserve the server's full timestamp.
  const dueAtUtc = extended ? utcDateTime(draft.values.due) : value.dueAtUtc;
  const validDeadline =
    !extended ||
    (Date.parse(dueAtUtc) > Date.now() && Date.parse(dueAtUtc) > Date.parse(value.dueAtUtc));
  const canSave =
    validDeadline && (extended || draft.values.late !== value.allowLateSubmission) && !draft.stale;
  return (
    <WorkflowForm
      ready={draft.ready}
      busy={action.busy}
      canCommit={canSave}
      button={uiText.text_44e4555f21d7}
      rows={[
        [uiText.text_fbf33464a790, date(dueAtUtc, true)],
        [
          uiText.text_1acb0e529075,
          draft.values.late ? uiText.text_d70d2d795615 : uiText.text_5c7f069cd852,
        ],
      ]}
      notice={t('client.extendDeadlineHint')}
      error={
        <>
          {action.feedback}
          <WorkflowDraftConflict stale={draft.stale} onDiscard={draft.acceptServerValues} />
        </>
      }
      onSave={async () => {
        if (!canSave || (extended && Date.parse(dueAtUtc) <= Date.now())) return;
        const result = await action.run<S['AssignmentResult']>(
          '/api/v1/academic/assignments/' + value.id + '/submission-policy',
          {
            dueAtUtc,
            allowLateSubmission: draft.values.late,
            expectedAssignmentRowVersion: value.assignmentRowVersion,
            expectedVersionRowVersion: value.versionRowVersion,
          },
          'PATCH',
          (row) =>
            row.id === value.id &&
            row.versionId === value.versionId &&
            row.status === 'Published' &&
            row.allowLateSubmission === draft.values.late &&
            Date.parse(row.dueAtUtc) === Date.parse(dueAtUtc) &&
            !!row.assignmentRowVersion &&
            !!row.versionRowVersion,
        );
        if (result) {
          draft.reset();
          router.replace(base + '/assignments/' + value.id);
        }
      }}
    >
      <Field label={uiText.text_2b26e703adf2}>
        <JalaliDateInput
          required
          withTime
          value={draft.values.due}
          onValueChange={(v) => draft.set('due', v)}
        />
      </Field>
      <label className={uiClass(s.check)}>
        <NativeInput
          type="checkbox"
          checked={draft.values.late}
          onChange={(ev) => draft.set('late', ev.target.checked)}
        />
        {uiText.text_8dd151936022}
      </label>
    </WorkflowForm>
  );
}
function AssignmentEditor({ value }: { value: S['AssignmentResult'] }) {
  const uiText = useInterfaceCopy(interfaceCopyForAssignmentEditor1);

  const scope = useAcademicScope();
  const { base } = useAcademicScope();
  const d = useWorkflowDraft(
    'assignment-edit:' + value.id,
    {
      title: value.title,
      description: value.description,
      due: localDateTime(value.dueAtUtc),
      late: value.allowLateSubmission,
      attempts: String(value.maxAttempts),
      score: String(value.maxScore),
    },
    value.assignmentRowVersion + ':' + value.versionRowVersion,
  );
  const a = useAssessmentAction('/api/v1/academic/assignments/' + value.id),
    router = useRouter();
  if (value.status !== 'Draft')
    return (
      <section className={uiClass(e.panel)}>
        <h2>{uiText.text_fea95daa2cd8}</h2>
        <p className={uiClass(s.hint)}>{uiText.text_fa2690fb6104}</p>
        <Button variant="outline" asChild>
          <Link href={`${base}/assignments/${value.id}`}>{uiText.text_187e46cf3b71}</Link>
        </Button>
      </section>
    );
  const valid =
    !!d.values.title.trim() &&
    !!d.values.description.trim() &&
    !!d.values.due &&
    Number.isFinite(Date.parse(d.values.due)) &&
    Number.isInteger(Number(d.values.attempts)) &&
    Number(d.values.attempts) > 0 &&
    d.values.score.trim() !== '' &&
    Number.isFinite(Number(d.values.score)) &&
    Number(d.values.score) > 0;
  return (
    <WorkflowForm
      busy={a.busy}
      ready={d.ready}
      canCommit={valid && !d.stale}
      button={uiText.text_44e4555f21d7}
      rows={[
        [uiText.text_74190f4bb095, d.values.title],
        [uiText.text_dd322d284113, d.values.description],
        [uiText.text_fbf33464a790, date(d.values.due, true)],
        [uiText.text_25823dfdfd3f, d.values.score],
        [uiText.text_9f129855c90d, d.values.attempts],
        [
          uiText.text_1acb0e529075,
          d.values.late ? uiText.text_d70d2d795615 : uiText.text_5c7f069cd852,
        ],
      ]}
      error={
        <>
          {a.feedback}
          <WorkflowDraftConflict stale={d.stale} onDiscard={d.acceptServerValues} />
        </>
      }
      onSave={async () => {
        if (!valid || d.stale) return;
        const result = await a.run<S['AssignmentResult']>(
          '/api/v1/academic/assignments/' + value.id,
          {
            title: d.values.title.trim(),
            description: d.values.description.trim(),
            dueAtUtc: toUtc(d.values.due),
            allowLateSubmission: d.values.late,
            maxAttempts: Number(d.values.attempts),
            maxScore: Number(d.values.score),
            expectedAssignmentRowVersion: value.assignmentRowVersion,
            expectedVersionRowVersion: value.versionRowVersion,
            ...(value.attachmentFileIds ? { attachmentFileIds: value.attachmentFileIds } : {}),
          },
          'PATCH',
        );
        if (result) {
          d.reset();
          router.push(`${base}/assignments/${value.id}/publish-review`);
        }
      }}
    >
      <Field label={uiText.text_c864088e1061}>
        <NativeInput
          required
          value={d.values.title}
          onChange={(ev) => d.set('title', ev.target.value)}
        />
      </Field>
      <Field label={uiText.text_1d3c268468ff}>
        <NativeTextarea
          required
          value={d.values.description}
          onChange={(ev) => d.set('description', ev.target.value)}
        />
      </Field>
      <Field label={uiText.text_2b26e703adf2}>
        <JalaliDateInput
          required
          withTime
          value={d.values.due}
          onValueChange={(v) => d.set('due', v)}
        />
      </Field>
      <div className={uiClass(s.two)}>
        <Field label={uiText.text_0e469bc1ffab}>
          <NativeInput
            required
            type="number"
            min={1}
            step={1}
            value={d.values.attempts}
            onChange={(ev) => d.set('attempts', ev.target.value)}
          />
        </Field>
        <Field label={uiText.text_25823dfdfd3f}>
          <NativeInput
            required
            type="number"
            min={0}
            step="any"
            value={d.values.score}
            onChange={(ev) => d.set('score', ev.target.value)}
          />
        </Field>
      </div>
      <label className={uiClass(s.check)}>
        <NativeInput
          type="checkbox"
          checked={d.values.late}
          onChange={(ev) => d.set('late', ev.target.checked)}
        />
        {uiText.text_8dd151936022}
      </label>
      {!scope.personal && <AssignmentFiles value={value} />}
    </WorkflowForm>
  );
}
function AssignmentPublish({
  value,
  refresh,
}: {
  value: S['AssignmentResult'];
  refresh: () => Promise<unknown>;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForAssignmentPublish2);

  const { base } = useAcademicScope();
  const scope = useAcademicScope();
  const { call } = usePersonal();
  const [receipt, setReceipt] = useState<S['AcademicPublicationReceipt']>();
  return (
    <section className={uiClass(e.panel)}>
      <Status>
        {value.status === 'Draft' ? uiText.text_410c47c7f8b7 : uiText.text_e4f1cf0d1e04}
      </Status>
      <h2>{value.title}</h2>
      <p className={uiClass(e.answer)} dir="auto">
        {value.description}
      </p>
      {!scope.personal && <AssignmentFiles value={value} />}
      <dl className={uiClass(e.summary)}>
        <div>
          <dt>{uiText.text_56c43e096bb9}</dt>
          <dd>{value.classTitle}</dd>
        </div>
        <div>
          <dt>{uiText.text_fbf33464a790}</dt>
          <dd>{date(value.dueAtUtc, true)}</dd>
        </div>
        <div>
          <dt>{uiText.text_b48aed6cd968}</dt>
          <dd>
            {value.maxScore.toLocaleString('fa-IR')}
            {uiText.text_fcd548d11d3f} {value.maxAttempts.toLocaleString('fa-IR')}
            {uiText.text_c23a4b046c4e}
          </dd>
        </div>
        <div>
          <dt>{uiText.text_1acb0e529075}</dt>
          <dd>{value.allowLateSubmission ? uiText.text_d70d2d795615 : uiText.text_5c7f069cd852}</dd>
        </div>
      </dl>
      <div className={uiClass(e.actions)}>
        {value.status === 'Draft' && (
          <>
            <Button asChild variant="outline">
              <Link href={`${base}/assignments/${value.id}/edit`}>{uiText.text_250a7c7f7fe9}</Link>
            </Button>
            <ConfirmAction
              title={uiText.text_e6701e88678e}
              trigger={uiText.text_d165c340ec56}
              confirm={uiText.text_2391d7b29480}
              description={uiText.text_a6eef9f48911}
              onConfirm={async () => {
                const result = await call<S['PublishAssignmentResult']>(
                  '/api/v1/academic/assignments/' + value.id + '/publish',
                  {
                    method: 'POST',
                    body: JSON.stringify({
                      expectedAssignmentRowVersion: value.assignmentRowVersion,
                      expectedVersionRowVersion: value.versionRowVersion,
                    }),
                  },
                );
                setReceipt(result.publicationReceipt ?? undefined);
                await refresh();
                return true;
              }}
            />
          </>
        )}
        <Button asChild variant="ghost">
          <Link href={`${base}/assignments/${value.id}`}>{uiText.text_31b5276a70f5}</Link>
        </Button>
      </div>
      <PublicationReceipt value={receipt} />
      {!scope.personal && value.status === 'Published' && (
        <ActivityDeliveryStatus
          classId={value.classId}
          kind="Assignment"
          sourceVersionId={value.versionId}
        />
      )}
    </section>
  );
}
