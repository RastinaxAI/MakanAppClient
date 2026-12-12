'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import {
  Select as NativeSelect,
  Input as NativeInput,
  Textarea as NativeTextarea,
} from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import { useAcademicScope } from './academic-scope';
import { ActivityDeliveryStatus } from './activity-delivery';
import { Button } from '@/components/ui/button';
import { JalaliDateInput } from '@/components/ui/jalali-date-input';
import { EmptyState, ErrorState, label, LoadingSkeleton } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { date, number } from '@/lib/formatting';
import {
  BookOpen,
  CalendarClock,
  ChevronLeft,
  ClipboardList,
  Clock3,
  FileText,
  GraduationCap,
  Repeat2,
} from '@/components/ui/icons';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { usePersonal, usePersonalApi } from '../provider';
import { AssignmentForm } from './assignment-form';
import { AssignmentFiles } from './assignment-files';
import { ProductPage } from '@/components/layout/product-page';
import { StudentActivities } from './student-activities';
import { ApiError } from '@/lib/api/errors';
import f from './reference-form.module.css';
import s from './school.module.css';
import r from './assessment.module.css';
import { Card, Field, Pager, SchoolHeading, Status, toUtc, useSchoolAction } from './shared';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForAssignments = {
  assignmentUi: defaultInterfaceCopy.assignmentUi,
  text_12930efb22f3: defaultInterfaceCopy.text_12930efb22f3,
  text_1e4beb165475: defaultInterfaceCopy.text_1e4beb165475,
  text_25823dfdfd3f: defaultInterfaceCopy.text_25823dfdfd3f,
  text_3a93670cd3c7: defaultInterfaceCopy.text_3a93670cd3c7,
  text_5cb8d6841586: defaultInterfaceCopy.text_5cb8d6841586,
  text_64a80eb6ce5b: defaultInterfaceCopy.text_64a80eb6ce5b,
  text_66eea532efc0: defaultInterfaceCopy.text_66eea532efc0,
  text_c476f4996767: defaultInterfaceCopy.text_c476f4996767,
  text_e8fed4d47d62: defaultInterfaceCopy.text_e8fed4d47d62,
};
const interfaceCopyForCreateAssignment1 = {
  text_0e469bc1ffab: defaultInterfaceCopy.text_0e469bc1ffab,
  text_1d3c268468ff: defaultInterfaceCopy.text_1d3c268468ff,
  text_25823dfdfd3f: defaultInterfaceCopy.text_25823dfdfd3f,
  text_2b26e703adf2: defaultInterfaceCopy.text_2b26e703adf2,
  text_6cac361a9d88: defaultInterfaceCopy.text_6cac361a9d88,
  text_6ddab36198ac: defaultInterfaceCopy.text_6ddab36198ac,
  text_8dd151936022: defaultInterfaceCopy.text_8dd151936022,
  text_8dfc669046e4: defaultInterfaceCopy.text_8dfc669046e4,
  text_c864088e1061: defaultInterfaceCopy.text_c864088e1061,
  text_f71501099cc4: defaultInterfaceCopy.text_f71501099cc4,
};
const interfaceCopyForAssignmentDetail2 = {
  assignmentUi: defaultInterfaceCopy.assignmentUi,
  text_0e469bc1ffab: defaultInterfaceCopy.text_0e469bc1ffab,
  text_185168f80806: defaultInterfaceCopy.text_185168f80806,
  text_1d3577cf9675: defaultInterfaceCopy.text_1d3577cf9675,
  text_25823dfdfd3f: defaultInterfaceCopy.text_25823dfdfd3f,
  text_2ea16ced02c4: defaultInterfaceCopy.text_2ea16ced02c4,
  text_3b74a41eb771: defaultInterfaceCopy.text_3b74a41eb771,
  text_4d420238b323: defaultInterfaceCopy.text_4d420238b323,
  text_6475ed5d6ade: defaultInterfaceCopy.text_6475ed5d6ade,
  text_73b4dad6356e: defaultInterfaceCopy.text_73b4dad6356e,
  text_7647e0a413cb: defaultInterfaceCopy.text_7647e0a413cb,
};
const interfaceCopyForTeacherLearners3 = {
  text_0f71dc23b496: defaultInterfaceCopy.text_0f71dc23b496,
  text_1cab39a10925: defaultInterfaceCopy.text_1cab39a10925,
  text_2675dd46965d: defaultInterfaceCopy.text_2675dd46965d,
  text_2b9d6b6b7916: defaultInterfaceCopy.text_2b9d6b6b7916,
  text_56bfaedd15bf: defaultInterfaceCopy.text_56bfaedd15bf,
  text_5e21cda4898b: defaultInterfaceCopy.text_5e21cda4898b,
  text_87479d632cb0: defaultInterfaceCopy.text_87479d632cb0,
  text_ad09745dadec: defaultInterfaceCopy.text_ad09745dadec,
  text_b9bdf50e5da3: defaultInterfaceCopy.text_b9bdf50e5da3,
  text_e443a9f2c748: defaultInterfaceCopy.text_e443a9f2c748,
  text_fbd179d162db: defaultInterfaceCopy.text_fbd179d162db,
};

type S = components['schemas'];
export function Assignments(props: { classId?: string; teach: boolean }) {
  const { session } = usePersonal();
  const { personal } = useAcademicScope();
  return !personal && session.context.activeRole === 'Student' && !props.teach ? (
    <StudentActivities kind="assignments" classId={props.classId} />
  ) : (
    <AssignmentCatalog {...props} />
  );
}
function AssignmentCatalog({ classId, teach }: { classId?: string; teach: boolean }) {
  const uiText = useInterfaceCopy(interfaceCopyForAssignments);

  const { base } = useAcademicScope();
  const [chosen, setChosen] = useState(classId ?? '');
  const classes = usePersonalApi<S['ClassResult'][]>('/api/v1/academic/classes', {
    enabled: !classId,
  });
  const q = usePersonalApi<S['AssignmentResult'][]>(
    '/api/v1/academic/classes/' + chosen + '/assignments',
    { enabled: !!chosen },
  );
  return (
    <div className={r.catalog} data-assignment-catalog>
      <SchoolHeading
        scene={!classId ? 'SCH03' : undefined}
        title={uiText.text_e8fed4d47d62}
        description={teach ? uiText.text_1e4beb165475 : uiText.text_12930efb22f3}
        action={
          teach &&
          chosen && (
            <Button asChild>
              <Link href={`${base}/classes/${chosen}/assignments/new`}>
                {uiText.text_66eea532efc0}
              </Link>
            </Button>
          )
        }
      />
      {!classId && (
        <section className={r.classFilter}>
          <Field label={uiText.text_c476f4996767}>
            <NativeSelect value={chosen} onChange={(e) => setChosen(e.target.value)}>
              <option value="">{uiText.text_64a80eb6ce5b}</option>
              {classes.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </NativeSelect>
          </Field>
          {classes.isError && (
            <ErrorState error={classes.error} onRetry={() => void classes.refetch()} />
          )}
        </section>
      )}
      <p className={r.intro}>{teach ? uiText.text_1e4beb165475 : uiText.text_12930efb22f3}</p>
      {chosen &&
        (q.isPending ? (
          <LoadingSkeleton />
        ) : q.isError ? (
          <ErrorState error={q.error} onRetry={() => void q.refetch()} />
        ) : q.data.length ? (
          <div className={r.assignmentList}>
            {q.data.map((a) => (
              <article key={a.id} className={r.assignmentCard}>
                <div className={r.cardTop}>
                  <span className={r.activityIcon}>
                    <ClipboardList size={24} aria-hidden="true" />
                  </span>
                  <Status>{label(a.status)}</Status>
                </div>
                <div className={r.cardTitle}>
                  <h2>{a.title}</h2>
                  <p>
                    <BookOpen size={16} aria-hidden="true" />
                    {a.classTitle}
                  </p>
                </div>
                <dl className={r.cardMeta}>
                  <div>
                    <dt>
                      <CalendarClock size={16} aria-hidden="true" />
                      {uiText.assignmentUi.deadline}
                    </dt>
                    <dd>{date(a.dueAtUtc, true)}</dd>
                  </div>
                  <div>
                    <dt>
                      <GraduationCap size={16} aria-hidden="true" />
                      {uiText.text_25823dfdfd3f}
                    </dt>
                    <dd>{number(a.maxScore)}</dd>
                  </div>
                </dl>
                <footer className={r.cardFooter}>
                  <Link
                    className={r.cardLink}
                    href={base + '/assignments/' + a.id}
                    aria-label={uiText.text_3a93670cd3c7 + a.title}
                  >
                    {uiText.assignmentUi.open}
                    <ChevronLeft size={18} aria-hidden="true" />
                  </Link>
                </footer>
              </article>
            ))}
          </div>
        ) : (
          <section className={r.emptyPanel}>
            <EmptyState title={uiText.text_5cb8d6841586} />
          </section>
        ))}
      {!chosen && !classes.isPending && !classes.isError && (
        <section className={r.emptyPanel}>
          <ClipboardList size={32} aria-hidden="true" />
          <p>{uiText.assignmentUi.chooseClass}</p>
        </section>
      )}
    </div>
  );
}
export function AssignmentFormPage({ classId }: { classId: string }) {
  const { session } = usePersonal();
  const scope = useAcademicScope();
  if (
    scope.personal
      ? !scope.personal.assignments
      : session.context.workspaceType !== 'Organization' ||
        !['Teacher', 'Manager'].includes(session.context.activeRole ?? '')
  )
    return <ErrorState error={new ApiError(403)} />;
  return scope.personal ? (
    <CreateAssignment classId={classId} />
  ) : (
    <AssignmentForm key={classId} classId={classId} />
  );
}
function CreateAssignment({ classId }: { classId: string }) {
  const uiText = useInterfaceCopy(interfaceCopyForCreateAssignment1);

  const { base, classApi, classPath, personal } = useAcademicScope();
  const a = useSchoolAction(),
    router = useRouter();
  return (
    <ProductPage
      id={personal ? 'MK-60' : 'MK-141'}
      title={uiText.text_6ddab36198ac}
      back={classPath(classId)}
      schoolForm
      onMore={() => window.dispatchEvent(new Event('makan:education-sections'))}
      actions={
        <Button type="submit" disabled={a.busy}>
          {uiText.text_6cac361a9d88}
        </Button>
      }
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const result = await a.run<S['AssignmentResult']>(classApi(classId) + '/assignments', {
          title: f.get('title'),
          description: f.get('description'),
          dueAtUtc: toUtc(String(f.get('due'))),
          allowLateSubmission: f.get('late') === 'on',
          maxAttempts: Number(f.get('attempts')),
          maxScore: Number(f.get('score')),
        });
        if (result) router.push(base + '/assignments/' + result.id);
      }}
    >
      <p className={uiClass(f.intro)}>{uiText.text_f71501099cc4}</p>
      <fieldset data-v5-workflow-fields disabled={a.busy}>
        <Field label={uiText.text_c864088e1061}>
          <NativeInput required name="title" />
        </Field>
        <Field label={uiText.text_1d3c268468ff}>
          <NativeTextarea required name="description" />
        </Field>
        <h2 className={uiClass(f.sectionLabel)}>{uiText.text_8dfc669046e4}</h2>
        <Field label={uiText.text_2b26e703adf2}>
          <JalaliDateInput required withTime name="due" />
        </Field>
        <div className={uiClass(s.two)}>
          <Field label={uiText.text_0e469bc1ffab}>
            <NativeInput name="attempts" type="number" required min={1} step={1} />
          </Field>
          <Field label={uiText.text_25823dfdfd3f}>
            <NativeInput name="score" type="number" required min={0.01} step="0.01" />
          </Field>
        </div>
        <label className={uiClass(s.check)}>
          <NativeInput name="late" type="checkbox" />
          {uiText.text_8dd151936022}
        </label>
      </fieldset>
      {a.feedback}
    </ProductPage>
  );
}
export function AssignmentDetail({ id, teach }: { id: string; teach: boolean }) {
  const { t } = useI18n();
  const uiText = useInterfaceCopy(interfaceCopyForAssignmentDetail2);

  const scope = useAcademicScope();
  const { base, routes: schoolRoutes } = useAcademicScope();
  const q = usePersonalApi<S['AssignmentResult']>('/api/v1/academic/assignments/' + id);
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  const item = q.data;
  if (item.id !== id || !scope.matches(item)) return <ErrorState error={new ApiError(404)} />;
  return (
    <div className={r.detail} data-assignment-detail>
      <SchoolHeading title={item.title} description={item.classTitle} back />
      <section className={r.assignmentHero}>
        <div className={r.heroHeading}>
          <span className={r.activityIcon}>
            <ClipboardList size={26} aria-hidden="true" />
          </span>
          <div>
            <p>{item.classTitle}</p>
            <h2>{item.title}</h2>
          </div>
          <Status>{label(item.status)}</Status>
        </div>
        <dl className={r.assignmentFacts}>
          <div>
            <dt>
              <CalendarClock size={18} aria-hidden="true" />
              {uiText.assignmentUi.deadline}
            </dt>
            <dd>{date(item.dueAtUtc, true)}</dd>
          </div>
          <div>
            <dt>
              <GraduationCap size={18} aria-hidden="true" />
              {uiText.text_25823dfdfd3f}
            </dt>
            <dd>{number(item.maxScore)}</dd>
          </div>
          <div>
            <dt>
              <Repeat2 size={18} aria-hidden="true" />
              {uiText.text_0e469bc1ffab}
            </dt>
            <dd>{number(item.maxAttempts)}</dd>
          </div>
          <div>
            <dt>
              <Clock3 size={18} aria-hidden="true" />
              {uiText.assignmentUi.late}
            </dt>
            <dd>
              {item.allowLateSubmission
                ? uiText.assignmentUi.allowed
                : uiText.assignmentUi.notAllowed}
            </dd>
          </div>
        </dl>
      </section>
      <div className={r.detailGrid}>
        <section className={r.statement} data-assignment-statement>
          <h2>
            <FileText size={21} aria-hidden="true" />
            {uiText.text_7647e0a413cb}
          </h2>
          <p>{item.description}</p>
          {!scope.personal && <AssignmentFiles value={item} />}
        </section>
        <aside className={r.assignmentActions} data-assignment-actions>
          {teach &&
            (!scope.personal || scope.personal.assignments) &&
            item.status === 'Published' && (
              <Button asChild variant="outline">
                <Link href={`${base}/assignments/${id}/edit`}>{t('client.submissionPolicy')}</Link>
              </Button>
            )}
          {teach && (!scope.personal || scope.personal.assignments) && item.status === 'Draft' && (
            <>
              <h2>{uiText.text_4d420238b323}</h2>
              <Button asChild variant="outline">
                <Link href={`${base}/assignments/${id}/edit`}>{uiText.text_1d3577cf9675}</Link>
              </Button>
              <Button asChild>
                <Link href={`${base}/assignments/${id}/publish-review`}>
                  {uiText.text_4d420238b323}
                </Link>
              </Button>
            </>
          )}
          {teach && (!scope.personal || scope.personal.grade) ? (
            <>
              <h2>{uiText.text_3b74a41eb771}</h2>
              <Button asChild>
                <Link href={`${base}/assignments/${id}/evaluations`}>
                  {uiText.text_6475ed5d6ade}
                </Link>
              </Button>
            </>
          ) : (
            (!scope.personal || scope.personal.ownResults) && (
              <>
                <h2>{uiText.text_185168f80806}</h2>
                <p>{uiText.assignmentUi.responseHint}</p>
                <Button asChild>
                  <Link href={schoolRoutes.answer(id)}>{uiText.text_2ea16ced02c4}</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={`${base}/assignments/${id}/history`}>{uiText.text_73b4dad6356e}</Link>
                </Button>
              </>
            )
          )}
        </aside>
      </div>
      {teach && !scope.personal && item.status === 'Published' && (
        <ActivityDeliveryStatus
          classId={item.classId}
          kind="Assignment"
          sourceVersionId={item.versionId}
        />
      )}
    </div>
  );
}
export { Schedule } from './schedule';
export function TeacherLearners({ classId }: { classId: string }) {
  const uiText = useInterfaceCopy(interfaceCopyForTeacherLearners3);

  const { base } = useAcademicScope();
  const dashboard = usePersonalApi<S['TeacherDashboardDto']>('/api/v1/dashboards/teacher');
  const assigned = dashboard.data?.assignedClasses.find((item) => item.classId === classId);
  const [page, setPage] = useState(1);
  const q = usePersonalApi<S['ReportPageOfTeacherAssignmentReportItem']>(
    `/api/v1/reports/teacher/classes/${classId}/assignments?PageNumber=${page}&PageSize=30`,
  );
  return (
    <Card title={uiText.text_e443a9f2c748}>
      {assigned && (
        <p className={uiClass(s.notice)}>
          {uiText.text_5e21cda4898b}{' '}
          {new Intl.NumberFormat('fa-IR').format(assigned.activeLearnerCount)}
          {uiText.text_56bfaedd15bf}
        </p>
      )}
      <p className={uiClass(s.hint)}>{uiText.text_1cab39a10925}</p>
      {q.isPending ? (
        <LoadingSkeleton />
      ) : q.isError ? (
        <ErrorState error={q.error} />
      ) : (
        <>
          {q.data.items.length ? (
            <div className={uiClass(s.tableWrap)}>
              <table className={uiClass(s.table)}>
                <thead>
                  <tr>
                    <th>{uiText.text_fbd179d162db}</th>
                    <th>{uiText.text_b9bdf50e5da3}</th>
                    <th>{uiText.text_87479d632cb0}</th>
                    <th>{uiText.text_2b9d6b6b7916}</th>
                  </tr>
                </thead>
                <tbody>
                  {q.data.items.map((row) => (
                    <tr key={row.assignmentVersionId + row.enrollmentId}>
                      <td>{row.learnerDisplayName}</td>
                      <td>
                        <Link href={base + '/assignments/' + row.assignmentId}>{row.title}</Link>
                      </td>
                      <td>
                        {row.submissionStatus
                          ? label(row.submissionStatus)
                          : uiText.text_2675dd46965d}
                      </td>
                      <td>{row.currentScore ?? uiText.text_ad09745dadec}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title={uiText.text_0f71dc23b496} />
          )}
          <Pager page={page} total={q.data.totalCount} onChange={setPage} />
        </>
      )}
    </Card>
  );
}
