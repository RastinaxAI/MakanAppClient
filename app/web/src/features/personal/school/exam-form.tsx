'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { Select as NativeSelect } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as copy from '@/content/fa';
import type { components } from '@/generated/api/schema';
import { Button } from '@/components/ui/button';
import { JalaliDateInput } from '@/components/ui/jalali-date-input';
import { NumberInput } from '@/components/ui/number-input';
import { DataField } from '@/components/ui/data-list';
import { ProductPage } from '@/components/layout/product-page';
import { localDateTime, persianDigits } from '@/lib/formatting';
import { jalaliDisplayValue } from '@/lib/jalali-date';
import { usePersonal } from '../provider';
import { LessonFields } from './lesson-fields';
import { validExamMaximum } from './evaluation-model';
import { WorkflowDraftConflict, useWorkflowDraft } from './workflow';
import { useSchoolAction, toUtc, base } from './shared';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForExamForm = { text_fc2867f048ea: defaultInterfaceCopy.text_fc2867f048ea };

type S = components['schemas'];
const t = copy.v5Exams;
const positiveInt32 = (value: string) =>
  /^\d+$/.test(value) && Number(value) > 0 && Number(value) <= 2147483647;

/** Organization exams use the existing command; independent rollout stays in its own flow. */
export function ExamForm({ classId, exam }: { classId: string; exam?: S['ExamEditorDto'] }) {
  const copy = useInterfaceCopy(interfaceCopyForExamForm);
  const { t: translate } = useI18n();

  const { session } = usePersonal();
  const router = useRouter(),
    path = usePathname(),
    params = useSearchParams();
  const rules = ['rules', 'review'].includes(params.get('step') ?? '');
  const draft = useWorkflowDraft(
    exam ? 'exam:settings:' + exam.id : 'exam:new:' + classId,
    {
      title: exam?.title ?? '',
      description: exam?.description ?? '',
      start: localDateTime(exam?.availableFromUtc ?? null),
      end: localDateTime(exam?.availableUntilUtc ?? null),
      duration: exam ? String(exam.durationMinutes) : '',
      attempts: exam ? String(exam.maxAttempts) : '',
      score: exam ? String(exam.maxScore) : '',
      random: exam?.randomizationPolicy === 'QuestionOrder',
    },
    exam?.versionRowVersion,
  );
  const v = draft.values,
    action = useSchoolAction();
  const [created, setCreated] = useState(false);
  const titleInput = useRef<HTMLInputElement>(null),
    priorStep = useRef(rules);
  const start = Date.parse(v.start),
    end = Date.parse(v.end);
  const validRange = Number.isFinite(start) && Number.isFinite(end) && end > start;
  const statementValid = !!v.title.trim() && validRange;
  const validDuration = positiveInt32(v.duration),
    validAttempts = positiveInt32(v.attempts);
  const validScore = validExamMaximum(v.score);
  const belowWeight = !!exam?.questions.some((row) => row.score > Number(v.score));
  const settingsValid = validDuration && validAttempts && validScore && !belowWeight;
  const disabled = action.busy || created || !draft.ready || draft.stale;
  const step = (next: boolean) => {
    const q = new URLSearchParams(params);
    if (next) q.set('step', 'rules');
    else q.delete('step');
    router.replace(path + (q.size ? '?' + q : ''), { scroll: false });
  };
  useEffect(() => {
    if (priorStep.current === rules) return;
    priorStep.current = rules;
    if (rules) document.querySelector<HTMLInputElement>('[data-v5-scene="MK-151"] input')?.focus();
    else titleInput.current?.focus();
  }, [rules]);
  return (
    <ProductPage
      id={rules ? 'MK-151' : 'MK-150'}
      title={rules ? t.rules : t.statement}
      back={exam ? base + '/exams/' + exam.id + '/edit' : base + '/classes/' + classId + '/exams'}
      onBack={rules ? () => step(false) : undefined}
      backWithinPage={rules}
      schoolForm
      summary={
        rules
          ? [
              {
                label: t.duration,
                value: v.duration ? persianDigits(v.duration) + ' ' + t.minute : '',
              },
              { label: t.attempts, value: persianDigits(v.attempts) },
              { label: t.score, value: persianDigits(v.score) },
              { label: t.order, value: v.random ? t.random : t.fixed },
            ]
          : [
              { label: t.title, value: v.title },
              { label: t.description, value: v.description },
              { label: t.start, value: v.start ? jalaliDisplayValue(v.start, true, true) : '' },
              { label: t.end, value: v.end ? jalaliDisplayValue(v.end, true, true) : '' },
            ]
      }
      onMore={() => window.dispatchEvent(new Event('makan:education-sections'))}
      actions={
        <Button
          type="submit"
          disabled={disabled || !statementValid || (rules && !settingsValid)}
          aria-busy={action.busy}
        >
          {action.busy
            ? copy.text_fc2867f048ea
            : rules
              ? exam
                ? translate('common.save')
                : t.create
              : t.next}
        </Button>
      }
      onSubmit={async (event) => {
        event.preventDefault();
        if (disabled || !statementValid) return;
        if (!rules) {
          step(true);
          return;
        }
        if (!settingsValid) return;
        const body: S['CreateExamDraftCommand'] = {
          title: v.title.trim(),
          description: v.description.trim() || null,
          availableFromUtc:
            exam && v.start === localDateTime(exam.availableFromUtc)
              ? exam.availableFromUtc
              : toUtc(v.start),
          availableUntilUtc:
            exam && v.end === localDateTime(exam.availableUntilUtc)
              ? exam.availableUntilUtc
              : toUtc(v.end),
          durationMinutes: Number(v.duration),
          maxAttempts: Number(v.attempts),
          maxScore: Number(v.score),
          randomizationPolicy: v.random ? 'QuestionOrder' : 'None',
        };
        const result = await action.run<S['ExamEditorDto']>(
          exam
            ? '/api/v1/academic/exams/' + exam.id
            : '/api/v1/academic/classes/' + classId + '/exams',
          exam
            ? ({
                ...body,
                expectedVersionRowVersion: exam.versionRowVersion,
              } satisfies S['UpdateExamDraftCommand'])
            : body,
          exam ? 'PATCH' : 'POST',
          (row) =>
            row.organizationId === session.context.organizationId &&
            row.classId === classId &&
            (exam
              ? row.id === exam.id && row.versionId === exam.versionId
              : row.status === 'Draft') &&
            row.versionStatus === 'Draft' &&
            !!row.examRowVersion.trim() &&
            !!row.versionRowVersion.trim() &&
            (!row.classRef ||
              (row.classRef.kind === 'OrganizationClass' && row.classRef.classId === classId)),
        );
        if (result) {
          setCreated(true);
          draft.reset();
          router.replace(base + '/exams/' + result.id + '/edit');
        }
      }}
    >
      <WorkflowDraftConflict
        stale={draft.stale}
        onDiscard={draft.acceptServerValues}
        focusAfterReset={() =>
          rules
            ? document.querySelector<HTMLInputElement>('[data-v5-scene="MK-151"] input')?.focus()
            : titleInput.current?.focus()
        }
      />
      {rules ? (
        <fieldset className={uiClass('v5-native-fields')} disabled={disabled}>
          <DataField
            label={t.duration}
            error={v.duration && !validDuration ? t.invalidDuration : undefined}
          >
            <NumberInput
              required
              unit={t.minute}
              aria-description={t.minute}
              value={v.duration}
              aria-invalid={!!v.duration && !validDuration}
              onValueChange={(value) => draft.set('duration', value)}
            />
          </DataField>
          <DataField
            label={t.attempts}
            error={v.attempts && !validAttempts ? t.invalidAttempts : undefined}
          >
            <NumberInput
              required
              value={v.attempts}
              onValueChange={(value) => draft.set('attempts', value)}
            />
          </DataField>
          <DataField
            label={t.score}
            error={
              v.score && !validScore
                ? t.invalidScore
                : belowWeight
                  ? translate('client.examMaxBelowWeight')
                  : undefined
            }
          >
            <NumberInput
              required
              decimal
              value={v.score}
              aria-invalid={!!v.score && (!validScore || belowWeight)}
              onValueChange={(value) => draft.set('score', value)}
            />
          </DataField>
          <DataField label={t.order}>
            <NativeSelect
              value={v.random ? 'QuestionOrder' : 'None'}
              onChange={(event) => draft.set('random', event.target.value === 'QuestionOrder')}
            >
              <option value="None">{t.fixed}</option>
              <option value="QuestionOrder">{t.random}</option>
            </NativeSelect>
          </DataField>
        </fieldset>
      ) : (
        <LessonFields
          title={v.title}
          body={v.description}
          titleLabel={t.title}
          bodyLabel={t.description}
          titleRef={titleInput}
          disabled={disabled}
          onTitleChange={(value) => draft.set('title', value)}
          onBodyChange={(value) => draft.set('description', value)}
        >
          <DataField label={t.start}>
            <JalaliDateInput
              required
              withTime
              compactTimeDate
              value={v.start}
              onValueChange={(value) => draft.set('start', value)}
            />
          </DataField>
          <DataField
            label={t.end}
            error={v.start && v.end && !validRange ? t.invalidRange : undefined}
          >
            <JalaliDateInput
              required
              withTime
              compactTimeDate
              min={v.start}
              value={v.end}
              onValueChange={(value) => draft.set('end', value)}
            />
          </DataField>
        </LessonFields>
      )}
      {action.feedback}
    </ProductPage>
  );
}
