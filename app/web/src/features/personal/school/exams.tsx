'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import {
  Select as NativeSelect,
  Textarea as NativeTextarea,
  Input as NativeInput,
} from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import { useAcademicScope } from './academic-scope';
import { ApiError } from '@/lib/api/errors';
import { Button } from '@/components/ui/button';
import { StudentActivities } from './student-activities';
import { EmptyState, ErrorState, label, LoadingSkeleton } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { date } from '@/lib/formatting';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { usePersonal, usePersonalApi } from '../provider';
import { ActivityDeliveryStatus } from './activity-delivery';
import { ExamDiscovery } from './exam-discovery';
import { ExamQuestionRemove } from './exam-question-remove';
import { validQuestionWeight } from './evaluation-model';
import s from './school.module.css';
import { Card, Field, SchoolHeading, Status, useSchoolAction } from './shared';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForLearnerExams = {
  text_00f6d8e48e00: defaultInterfaceCopy.text_00f6d8e48e00,
  text_14ec971a7899: defaultInterfaceCopy.text_14ec971a7899,
  text_1fb335d2caf7: defaultInterfaceCopy.text_1fb335d2caf7,
  text_36167d33608a: defaultInterfaceCopy.text_36167d33608a,
  text_41b23f4e8fe0: defaultInterfaceCopy.text_41b23f4e8fe0,
  text_484e7e05f519: defaultInterfaceCopy.text_484e7e05f519,
  text_4f7293cf5780: defaultInterfaceCopy.text_4f7293cf5780,
  text_5bdcd0107bdf: defaultInterfaceCopy.text_5bdcd0107bdf,
  text_931d9d5a6b04: defaultInterfaceCopy.text_931d9d5a6b04,
  text_b4e81abb82c3: defaultInterfaceCopy.text_b4e81abb82c3,
  text_ccb46171db2d: defaultInterfaceCopy.text_ccb46171db2d,
  text_dfe5265ec744: defaultInterfaceCopy.text_dfe5265ec744,
  text_e4f0b64f490d: defaultInterfaceCopy.text_e4f0b64f490d,
  text_f37ccc1e3278: defaultInterfaceCopy.text_f37ccc1e3278,
  text_f6d897a5e343: defaultInterfaceCopy.text_f6d897a5e343,
};
const interfaceCopyForExamEditor1 = {
  text_46c49ce8a96c: defaultInterfaceCopy.text_46c49ce8a96c,
  text_588da4105320: defaultInterfaceCopy.text_588da4105320,
  text_5c2e40bca3fb: defaultInterfaceCopy.text_5c2e40bca3fb,
  text_5e2c83ade19c: defaultInterfaceCopy.text_5e2c83ade19c,
  text_649c0357f354: defaultInterfaceCopy.text_649c0357f354,
  text_795a6fe29020: defaultInterfaceCopy.text_795a6fe29020,
  text_8125ff1a95fa: defaultInterfaceCopy.text_8125ff1a95fa,
  text_931d9d5a6b04: defaultInterfaceCopy.text_931d9d5a6b04,
  text_a6fc13e9473b: defaultInterfaceCopy.text_a6fc13e9473b,
  text_a75c8aa4206a: defaultInterfaceCopy.text_a75c8aa4206a,
  text_e109aef32077: defaultInterfaceCopy.text_e109aef32077,
  text_eddf3e7e605e: defaultInterfaceCopy.text_eddf3e7e605e,
  v5ExamQuestion: defaultInterfaceCopy.v5ExamQuestion,
};
const interfaceCopyForAddQuestion2 = {
  text_1ac128e79e40: defaultInterfaceCopy.text_1ac128e79e40,
  text_3366170495e9: defaultInterfaceCopy.text_3366170495e9,
  text_36f2e5cc8da2: defaultInterfaceCopy.text_36f2e5cc8da2,
  text_3a731fae4981: defaultInterfaceCopy.text_3a731fae4981,
  text_3ec90e9522ae: defaultInterfaceCopy.text_3ec90e9522ae,
  text_59612200f820: defaultInterfaceCopy.text_59612200f820,
  text_5b0f84fa02d1: defaultInterfaceCopy.text_5b0f84fa02d1,
  text_65f21708171c: defaultInterfaceCopy.text_65f21708171c,
  text_6672f1a95acb: defaultInterfaceCopy.text_6672f1a95acb,
  text_703606665166: defaultInterfaceCopy.text_703606665166,
  text_8fc194cdb8aa: defaultInterfaceCopy.text_8fc194cdb8aa,
  text_92d381e9e27f: defaultInterfaceCopy.text_92d381e9e27f,
  text_93b036d10054: defaultInterfaceCopy.text_93b036d10054,
  text_aacb94b9f8cb: defaultInterfaceCopy.text_aacb94b9f8cb,
  text_bf8629a7be63: defaultInterfaceCopy.text_bf8629a7be63,
  text_c1e5b4aacabd: defaultInterfaceCopy.text_c1e5b4aacabd,
  text_e974ebd76aac: defaultInterfaceCopy.text_e974ebd76aac,
  text_ed2595d209e5: defaultInterfaceCopy.text_ed2595d209e5,
};

type S = components['schemas'];
const ExamForm = dynamic(() => import('./exam-form').then((m) => m.ExamForm), {
  loading: () => <LoadingSkeleton />,
});
const ExamQuestionForm = dynamic(
  () => import('./exam-question-form').then((m) => m.ExamQuestionForm),
  {
    loading: () => <LoadingSkeleton />,
  },
);
export function Exams({ classId, teach }: { classId?: string; teach: boolean }) {
  const { session } = usePersonal();
  const { personal } = useAcademicScope();
  return teach ? (
    <ExamDiscovery classId={classId} />
  ) : !personal && session.context.activeRole === 'Student' ? (
    <StudentActivities kind="exams" classId={classId} />
  ) : (
    <LearnerExams classId={classId} teach={false} />
  );
}
function LearnerExams({ classId, teach }: { classId?: string; teach: boolean }) {
  const uiText = useInterfaceCopy(interfaceCopyForLearnerExams);

  const { base } = useAcademicScope();
  const q = usePersonalApi<S['StudentExamSummary'][]>('/api/v1/academic/exams');
  const classes = usePersonalApi<S['ClassResult'][]>('/api/v1/academic/classes', {
    enabled: teach && !classId,
  });
  const [chosen, setChosen] = useState(classId ?? '');
  const rows = q.data?.filter((exam) => !chosen || exam.classId === chosen);
  return (
    <>
      <SchoolHeading
        scene={!classId ? 'SCH04' : undefined}
        title={uiText.text_4f7293cf5780}
        description={uiText.text_484e7e05f519}
        action={
          teach &&
          chosen && (
            <Button asChild>
              <Link href={`${base}/classes/${chosen}/exams/new`}>{uiText.text_00f6d8e48e00}</Link>
            </Button>
          )
        }
      />
      {teach && !classId && (
        <Card>
          <Field label={uiText.text_36167d33608a}>
            <NativeSelect value={chosen} onChange={(e) => setChosen(e.target.value)}>
              <option value="">{uiText.text_e4f0b64f490d}</option>
              {classes.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </NativeSelect>
          </Field>
          {classes.isError && <ErrorState error={classes.error} />}
        </Card>
      )}
      {q.isPending ? (
        <LoadingSkeleton />
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      ) : rows?.length ? (
        <div className={uiClass(s.grid)}>
          {rows.map((exam) => (
            <article key={exam.versionId} className={uiClass(s.classCard)}>
              <Status>{label(exam.publicationState)}</Status>
              <h2>{exam.title}</h2>
              <p>
                {exam.classTitle}
                <br />
                {exam.rules.durationMinutes}
                {uiText.text_1fb335d2caf7}
                {exam.rules.maxScore}
                {uiText.text_931d9d5a6b04}
                <br />
                {date(exam.rules.availableFromUtc, true)}
                {uiText.text_f6d897a5e343} {date(exam.rules.availableUntilUtc, true)}
              </p>
              <footer className={uiClass(s.cardActions)}>
                <Button asChild>
                  <Link
                    href={base + '/exams/' + exam.id + (teach ? '/edit' : '')}
                    aria-label={
                      (teach ? uiText.text_41b23f4e8fe0 : uiText.text_14ec971a7899) + exam.title
                    }
                  >
                    {teach ? uiText.text_dfe5265ec744 : uiText.text_f37ccc1e3278}
                  </Link>
                </Button>
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            title={uiText.text_ccb46171db2d}
            description={teach ? uiText.text_5bdcd0107bdf : uiText.text_b4e81abb82c3}
          />
        </Card>
      )}
    </>
  );
}
export function ExamEditor({ id }: { id: string }) {
  const uiText = useInterfaceCopy(interfaceCopyForExamEditor1);
  const { t } = useI18n();

  const scope = useAcademicScope();
  const { base } = useAcademicScope();
  const params = useSearchParams(),
    router = useRouter();
  const selected = params.get('question');
  const [deletedSelection, setDeletedSelection] = useState('');
  const q = usePersonalApi<S['ExamEditorDto']>('/api/v1/academic/exams/' + id + '/editor');
  useEffect(() => {
    if (!selected && deletedSelection) {
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>('[data-exam-question-list]')?.focus(),
      );
      if (q.data && !q.data.questions.some((question) => question.id === deletedSelection))
        setDeletedSelection('');
    }
  }, [selected, deletedSelection, q.data]);
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  const item = q.data;
  if (item.id !== id || !scope.matches(item)) return <ErrorState error={new ApiError(404)} />;
  if (!scope.personal && params.get('settings') === '1') {
    if (item.versionStatus !== 'Draft') return <ErrorState error={new ApiError(403)} />;
    return <ExamForm key={item.versionId} classId={item.classId} exam={item} />;
  }
  if (!scope.personal && selected) {
    const question = item.questions.find((row) => row.id === selected);
    if (!question && deletedSelection === selected) return <LoadingSkeleton />;
    if (!question) return <ErrorState error={new ApiError(404)} />;
    if (item.versionStatus !== 'Draft') return <ErrorState error={new ApiError(403)} />;
    return (
      <ExamQuestionForm
        key={id + ':' + selected}
        exam={item}
        question={question}
        onSaved={() => router.replace(`${base}/exams/${id}/edit`)}
        onDeleted={() => {
          setDeletedSelection(selected);
          router.replace(`${base}/exams/${id}/edit`);
        }}
        onRefresh={() => q.refetch()}
      />
    );
  }
  const questions = item.questions.filter((question) => question.id !== deletedSelection);
  return (
    <>
      <SchoolHeading
        title={item.title}
        description={item.classTitle + uiText.text_8125ff1a95fa}
        back
      />
      {!scope.personal && item.versionStatus === 'Published' && (
        <ActivityDeliveryStatus
          classId={item.classId}
          kind="Exam"
          sourceVersionId={item.versionId}
        />
      )}
      {(!scope.personal || scope.personal.grade) && (
        <Button variant="outline" asChild>
          <Link href={`${base}/exams/${id}/grading`}>{uiText.text_a6fc13e9473b}</Link>
        </Button>
      )}
      <Card>
        <div className={uiClass(s.row)}>
          <Status>{label(item.versionStatus)}</Status>
          <span>
            {item.durationMinutes}
            {uiText.text_5e2c83ade19c}
          </span>
          <span>
            {item.maxScore}
            {uiText.text_931d9d5a6b04}
          </span>
          <span>
            {questions.length}
            {uiText.text_5c2e40bca3fb}
          </span>
        </div>
        <p className={uiClass(s.bodyText)}>{item.description}</p>
        {item.versionStatus === 'Draft' && (
          <div className={uiClass(s.row)}>
            {!scope.personal && (
              <Button asChild variant="outline">
                <Link href={`${base}/exams/${id}/edit?settings=1`}>
                  {t('client.examDraftSettings')}
                </Link>
              </Button>
            )}
            <Button asChild>
              <Link href={`${base}/exams/${id}/questions/new`}>{uiText.text_e109aef32077}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`${base}/exams/${id}/review`}>{uiText.text_eddf3e7e605e}</Link>
            </Button>
          </div>
        )}
      </Card>
      <section data-exam-question-list tabIndex={-1} aria-label={uiText.text_795a6fe29020}>
        <Card title={uiText.text_795a6fe29020}>
          {questions.length ? (
            questions.map((question) => (
              <div className={uiClass(s.question)} key={question.id}>
                <div className={uiClass(s.row)}>
                  <strong>
                    {uiText.text_649c0357f354}
                    {question.order}
                    {uiText.text_588da4105320}
                    {question.score}
                    {uiText.text_931d9d5a6b04}
                  </strong>
                  <Status>{label(question.type)}</Status>
                </div>
                <p className={uiClass(s.bodyText)}>{question.prompt}</p>
                {question.options.map((option) => (
                  <p key={option.id} className={uiClass(s.option)}>
                    {option.text}
                    {option.isCorrect ? uiText.text_46c49ce8a96c : ''}
                  </p>
                ))}
                {!scope.personal && item.versionStatus === 'Draft' && (
                  <>
                    <Button asChild variant="outline">
                      <Link
                        href={`${base}/exams/${id}/edit?question=${question.id}`}
                        aria-label={
                          uiText.v5ExamQuestion.edit + ' ' + question.order.toLocaleString('fa-IR')
                        }
                      >
                        {uiText.v5ExamQuestion.edit}
                      </Link>
                    </Button>
                    <ExamQuestionRemove
                      exam={item}
                      question={question}
                      onRefresh={() => q.refetch()}
                    />
                  </>
                )}
              </div>
            ))
          ) : (
            <EmptyState title={uiText.text_a75c8aa4206a} />
          )}
        </Card>
      </section>
    </>
  );
}
export function AddQuestion({ exam, onSaved }: { exam: S['ExamEditorDto']; onSaved?: () => void }) {
  const uiText = useInterfaceCopy(interfaceCopyForAddQuestion2);

  const [type, setType] = useState<'Descriptive' | 'ObjectiveSingleChoice'>('Descriptive');
  const [filesAllowed, setFilesAllowed] = useState(false);
  const [textRequired, setTextRequired] = useState(true);
  const [contentTypes, setContentTypes] = useState(['application/pdf', 'image/jpeg', 'image/png']);
  const a = useSchoolAction();
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const f = new FormData(form);
        if (!validQuestionWeight(String(f.get('score') ?? ''), exam.maxScore)) return;
        const result = await a.run('/api/v1/academic/exams/' + exam.id + '/questions', {
          order: exam.questions.length + 1,
          type,
          prompt: f.get('prompt'),
          score: Number(f.get('score')),
          attachmentPolicy:
            type === 'Descriptive' && filesAllowed
              ? {
                  attachmentsAllowed: true,
                  textRequired,
                  allowedContentTypes: contentTypes,
                  maximumCount: f.get('maximumCount') ? Number(f.get('maximumCount')) : null,
                  maximumTotalBytes: f.get('maximumMegabytes')
                    ? Number(f.get('maximumMegabytes')) * 1024 * 1024
                    : null,
                }
              : null,
          options:
            type === 'Descriptive'
              ? null
              : [1, 2, 3, 4].map((order) => ({
                  order,
                  text: String(f.get('option' + order)),
                  isCorrect: Number(f.get('correct')) === order,
                })),
          expectedVersionRowVersion: exam.versionRowVersion,
        });
        if (result) {
          if (onSaved) onSaved();
          else form.reset();
        }
      }}
    >
      <Field label={uiText.text_36f2e5cc8da2}>
        <NativeSelect value={type} onChange={(e) => setType(e.target.value as typeof type)}>
          <option value="Descriptive">{uiText.text_65f21708171c}</option>
          <option value="ObjectiveSingleChoice">{uiText.text_8fc194cdb8aa}</option>
        </NativeSelect>
      </Field>
      <Field label={uiText.text_59612200f820}>
        <NativeTextarea name="prompt" required />
      </Field>
      <Field label={uiText.text_6672f1a95acb}>
        <NativeInput
          type="number"
          name="score"
          min={0.01}
          max={Math.min(100, exam.maxScore)}
          step={0.01}
          required
        />
      </Field>
      {type === 'Descriptive' && (
        <fieldset>
          <legend>{uiText.text_ed2595d209e5}</legend>
          <label>
            <NativeInput
              type="checkbox"
              checked={filesAllowed}
              onChange={(e) => setFilesAllowed(e.target.checked)}
            />{' '}
            {uiText.text_703606665166}
          </label>
          {filesAllowed && (
            <>
              <label>
                <NativeInput
                  type="checkbox"
                  checked={textRequired}
                  onChange={(e) => setTextRequired(e.target.checked)}
                />{' '}
                {uiText.text_aacb94b9f8cb}
              </label>
              <fieldset className={uiClass(s.question)}>
                <legend>{uiText.text_3a731fae4981}</legend>
                {(
                  [
                    ['application/pdf', 'PDF'],
                    ['image/jpeg', uiText.text_3ec90e9522ae],
                    ['image/png', uiText.text_bf8629a7be63],
                  ] as const
                ).map(([mime, title]) => (
                  <label className={uiClass(s.option)} key={mime}>
                    <NativeInput
                      type="checkbox"
                      checked={contentTypes.includes(mime)}
                      onChange={(e) =>
                        setContentTypes((old) =>
                          e.target.checked ? [...old, mime] : old.filter((v) => v !== mime),
                        )
                      }
                    />
                    {title}
                  </label>
                ))}
                {!contentTypes.length && <p role="alert">{uiText.text_c1e5b4aacabd}</p>}
              </fieldset>
              <Field label={uiText.text_5b0f84fa02d1}>
                <NativeInput type="number" name="maximumCount" min={1} step={1} />
              </Field>
              <Field label={uiText.text_93b036d10054}>
                <NativeInput type="number" name="maximumMegabytes" min={1} step={1} />
              </Field>
            </>
          )}
        </fieldset>
      )}
      {type === 'ObjectiveSingleChoice' && (
        <>
          {[1, 2, 3, 4].map((n) => (
            <Field label={uiText.text_92d381e9e27f + n} key={n}>
              <NativeInput name={'option' + n} required />
            </Field>
          ))}
          <Field label={uiText.text_1ac128e79e40}>
            <NativeSelect name="correct" required>
              <option value="">{uiText.text_e974ebd76aac}</option>
              {[1, 2, 3, 4].map((n) => (
                <option value={n} key={n}>
                  {uiText.text_92d381e9e27f}
                  {n}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </>
      )}
      <Button disabled={a.busy || (type === 'Descriptive' && filesAllowed && !contentTypes.length)}>
        {uiText.text_3366170495e9}
      </Button>
      {a.feedback}
    </form>
  );
}
export { StudentExam } from './exam-taking';
