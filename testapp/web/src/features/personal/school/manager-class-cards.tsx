'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import { useContext, type ReactNode } from 'react';
import { ProductContext } from '@/components/layout/product-page';
import Link from 'next/link';
import { BookOpen, Users, CalendarDays, ChevronLeft } from '@/components/ui/icons';
import { EmptyState, label } from '@/components/ui/states';
import { DataHero, DataList, DataRow, DataNote } from '@/components/ui/data-list';
import type { components } from '@/generated/api/schema';
import { number } from '@/lib/formatting';
import { base } from './shared';
import s from './v4-classes.module.css';
import { useClassRosterSummary, useVisibleClassRosterSummary } from './manager-class-summary';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForManagerClassContext = {
  text_01772a20d830: defaultInterfaceCopy.text_01772a20d830,
  text_3c19c6f1ae0d: defaultInterfaceCopy.text_3c19c6f1ae0d,
  v5Product: defaultInterfaceCopy.v5Product,
};
const interfaceCopyForManagerClassContext1 = { v4Text: defaultInterfaceCopy.v4Text };
const interfaceCopyForManagerClassCards2 = { v5Product: defaultInterfaceCopy.v5Product };
const interfaceCopyForManagerClassCards3 = { v4Text: defaultInterfaceCopy.v4Text };
const interfaceCopyForSelectedClassDetails4 = {
  text_01772a20d830: defaultInterfaceCopy.text_01772a20d830,
  text_3c19c6f1ae0d: defaultInterfaceCopy.text_3c19c6f1ae0d,
  v5Product: defaultInterfaceCopy.v5Product,
};
const interfaceCopyForSelectedClassDetails5 = { v4Text: defaultInterfaceCopy.v4Text };
const interfaceCopyForTeacherName6 = { v5Product: defaultInterfaceCopy.v5Product };
const interfaceCopyForEnrollmentCount7 = { v5Product: defaultInterfaceCopy.v5Product };
const interfaceCopyForManagerClassRow8 = {
  text_ea1397131af1: defaultInterfaceCopy.text_ea1397131af1,
};
const interfaceCopyForManagerClassRow9 = { v4Text: defaultInterfaceCopy.v4Text };
const interfaceCopyForManagerClassCard10 = {
  text_e0c1b3a8ec7a: defaultInterfaceCopy.text_e0c1b3a8ec7a,
  text_ea1397131af1: defaultInterfaceCopy.text_ea1397131af1,
  v5Product: defaultInterfaceCopy.v5Product,
};
const interfaceCopyForManagerClassCard11 = { v4Text: defaultInterfaceCopy.v4Text };
const interfaceCopyForV4ClassList12 = {
  text_535e99805ced: defaultInterfaceCopy.text_535e99805ced,
  text_d77e2ea74d81: defaultInterfaceCopy.text_d77e2ea74d81,
  v5Product: defaultInterfaceCopy.v5Product,
};
const interfaceCopyForV4ClassList13 = { v4Text: defaultInterfaceCopy.v4Text };

type ClassItem = components['schemas']['ClassResult'];
const url = (id: string) => `${base}/classes/${id}`;

export function ManagerClassContext({ item }: { item?: ClassItem }) {
  const uiText = useInterfaceCopy(interfaceCopyForManagerClassContext);
  const { v4Text: t } = useInterfaceCopy(interfaceCopyForManagerClassContext1);

  const place = useContext(ProductContext);
  if (!item) return null;
  return (
    <>
      <div className={uiClass('context-tag')}>{uiText.v5Product.context}</div>
      <h3>{place.title}</h3>
      <p>{place.role}</p>
      <Link className={uiClass('context-item')} href={url(item.id)}>
        <b>{t.classMembers}</b>
        <div className={uiClass('context-value')}>{uiText.text_01772a20d830}</div>
      </Link>
      <Link className={uiClass('context-item')} href={url(item.id) + '?tab=sessions'}>
        <b>{t.sessions}</b>
        <div className={uiClass('context-value')}>{uiText.text_3c19c6f1ae0d}</div>
      </Link>
      <div className={uiClass('context-item')}>
        <p>{uiText.v5Product.contextBackPolicy}</p>
      </div>
    </>
  );
}

export function ManagerClassCards({
  items,
  selectedId,
  onSelect,
  search,
  counts,
}: {
  items: ClassItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  search: ReactNode;
  counts?: components['schemas']['ManagerOperationalCounts'];
}) {
  const uiText = useInterfaceCopy(interfaceCopyForManagerClassCards2);
  const { v4Text: t } = useInterfaceCopy(interfaceCopyForManagerClassCards3);

  const selected = items.find((c) => c.id === selectedId) ?? items[0];
  return (
    <div className={uiClass(s.managerBody)} data-v4-view="MK-455">
      {counts && (
        <div className={uiClass(s.metrics)} data-class-metrics>
          <div>
            <b>{number(counts.activeClassCount)}</b>
            <small>{t.activeClasses}</small>
          </div>
          <div>
            <b>{number(counts.enrolledLearnerCount)}</b>
            <small>{uiText.v5Product.enrollments}</small>
          </div>
          <div>
            <b>{number(counts.teacherCount)}</b>
            <small>{uiText.v5Product.teachers}</small>
          </div>
        </div>
      )}
      {selected && <SelectedClassDetails item={selected} />}
      {search}
      {!items.length ? (
        <EmptyState title={t.noClass} />
      ) : (
        <>
          <div className={uiClass(s.tableWrap)} data-class-table>
            <table aria-label={t.classes}>
              <thead>
                <tr>
                  <th>{t.classes}</th>
                  <th>{t.course}</th>
                  <th>{uiText.v5Product.teachers}</th>
                  <th>{uiText.v5Product.enrollments}</th>
                  <th>{t.status}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <ManagerClassRow
                    key={item.id}
                    item={item}
                    selected={selected?.id === item.id}
                    onSelect={onSelect}
                  />
                ))}
              </tbody>
            </table>
          </div>
          <div className={uiClass(s.mobileCards)}>
            {items.map((item) => (
              <ManagerClassCard
                key={item.id}
                item={item}
                selected={selected?.id === item.id}
                onSelect={onSelect}
              />
            ))}
          </div>
        </>
      )}
      <DataNote>{t.classListHint}</DataNote>
    </div>
  );
}

function SelectedClassDetails({ item }: { item: ClassItem }) {
  const uiText = useInterfaceCopy(interfaceCopyForSelectedClassDetails4);
  const { v4Text: t } = useInterfaceCopy(interfaceCopyForSelectedClassDetails5);

  const summary = useClassRosterSummary(item);
  return (
    <>
      <DataHero title={t.selectedClass}>{item.title}</DataHero>
      <dl
        className={uiClass(s.details)}
        data-class-summary={item.id}
        data-enrolled={summary.enrolled}
      >
        <div>
          <dt>{t.period}</dt>
          <dd>{item.academicPeriodTitle}</dd>
        </div>
        <div>
          <dt>{t.capacity}</dt>
          <dd>{number(item.capacity)}</dd>
        </div>
        <div>
          <dt>{uiText.v5Product.enrollments}</dt>
          <dd
            aria-label={
              summary.enrolled === undefined ? uiText.v5Product.summaryUnavailable : undefined
            }
          >
            {summary.enrolled === undefined ? '—' : number(summary.enrolled)}
          </dd>
        </div>
      </dl>
      <DataList>
        <DataRow
          title={t.classMembers}
          description={uiText.text_01772a20d830}
          icon={<Users />}
          href={url(item.id)}
        />
        <DataRow
          title={t.sessions}
          description={uiText.text_3c19c6f1ae0d}
          icon={<CalendarDays />}
          href={url(item.id) + '?tab=sessions'}
        />
      </DataList>
    </>
  );
}
type RowProps = { item: ClassItem; selected: boolean; onSelect: (id: string) => void };
function TeacherName({ summary }: { summary: ReturnType<typeof useClassRosterSummary> }) {
  const uiText = useInterfaceCopy(interfaceCopyForTeacherName6);

  return (
    <span
      aria-label={summary.teacher === undefined ? uiText.v5Product.summaryUnavailable : undefined}
    >
      {summary.teacher ?? '—'}
      {summary.teacherCount !== undefined && summary.teacherCount > 1 && (
        <small> (+{number(summary.teacherCount - 1)})</small>
      )}
    </span>
  );
}
function EnrollmentCount({
  summary,
  capacity,
}: {
  summary: ReturnType<typeof useClassRosterSummary>;
  capacity: number;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForEnrollmentCount7);

  return (
    <bdi
      dir="ltr"
      aria-label={summary.enrolled === undefined ? uiText.v5Product.summaryUnavailable : undefined}
    >
      {summary.enrolled === undefined ? '—' : number(summary.enrolled)} / {number(capacity)}
    </bdi>
  );
}
function ManagerClassRow({ item, selected, onSelect }: RowProps) {
  const uiText = useInterfaceCopy(interfaceCopyForManagerClassRow8);
  const { v4Text: t } = useInterfaceCopy(interfaceCopyForManagerClassRow9);

  const { ref, summary } = useVisibleClassRosterSummary(item);
  return (
    <tr ref={ref} data-selected={selected}>
      <td>
        <div className={uiClass(s.titleCell)}>
          <button
            type="button"
            onClick={() => onSelect(item.id)}
            aria-pressed={selected}
            aria-label={t.selectClass + ' ' + item.title}
          >
            {item.title}
          </button>
          <Link
            className={uiClass(s.open)}
            href={url(item.id)}
            aria-label={uiText.text_ea1397131af1 + item.title}
          >
            <ChevronLeft size={16} />
          </Link>
        </div>
      </td>
      <td>{item.courseTitle}</td>
      <td>
        <TeacherName summary={summary} />
      </td>
      <td>
        <EnrollmentCount summary={summary} capacity={item.capacity} />
      </td>
      <td>{label(item.status)}</td>
    </tr>
  );
}
function ManagerClassCard({ item, selected, onSelect }: RowProps) {
  const uiText = useInterfaceCopy(interfaceCopyForManagerClassCard10);
  const { v4Text: t } = useInterfaceCopy(interfaceCopyForManagerClassCard11);

  const { ref, summary } = useVisibleClassRosterSummary(item);
  return (
    <article ref={ref} className={uiClass('card')}>
      <h3>
        <button
          className={uiClass(s.select)}
          type="button"
          onClick={() => onSelect(item.id)}
          aria-pressed={selected}
        >
          {item.title}
        </button>
      </h3>
      <dl className={uiClass(s.cardDetails)}>
        <div>
          <dt>{t.course}</dt>
          <dd>{item.courseTitle}</dd>
        </div>
        <div>
          <dt>{t.period}</dt>
          <dd>{item.academicPeriodTitle}</dd>
        </div>
        <div>
          <dt>{uiText.v5Product.teachers}</dt>
          <dd>
            <TeacherName summary={summary} />
          </dd>
        </div>
        <div>
          <dt>{uiText.v5Product.enrollments}</dt>
          <dd>
            <EnrollmentCount summary={summary} capacity={item.capacity} />
          </dd>
        </div>
        <div>
          <dt>{t.status}</dt>
          <dd>{label(item.status)}</dd>
        </div>
      </dl>
      <Link
        className={uiClass(s.openCard)}
        href={url(item.id)}
        aria-label={uiText.text_ea1397131af1 + item.title}
      >
        {uiText.text_e0c1b3a8ec7a}
      </Link>
    </article>
  );
}

export function V4ClassList({
  items,
  learners,
  id = 'MK-86',
}: {
  items: ClassItem[];
  learners?: Map<string, number>;
  id?: string;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForV4ClassList12);
  const { v4Text: t } = useInterfaceCopy(interfaceCopyForV4ClassList13);

  if (!items.length) return <EmptyState title={t.noClass} />;
  return (
    <div className={uiClass(s.page + ' ' + s.learnerList)} data-v4-view={id}>
      <DataList>
        {items.map((item) => (
          <DataRow
            key={item.id}
            title={item.title}
            description={
              <>
                <span>{`${learners?.has(item.id) ? number(learners.get(item.id)!) + ' ' + uiText.v5Product.learners : item.courseTitle} · ${item.academicPeriodTitle}`}</span>
                <span className={s.mobileClassFooter} aria-hidden="true">
                  {uiText.text_d77e2ea74d81}
                  <ChevronLeft size={18} />
                </span>
              </>
            }
            icon={<BookOpen />}
            href={url(item.id)}
            ariaLabel={uiText.text_535e99805ced + item.title}
            end={
              <>
                <span className={uiClass(s.badge)}>{label(item.status)}</span>
                <ChevronLeft size={16} />
              </>
            }
          />
        ))}
      </DataList>
    </div>
  );
}
