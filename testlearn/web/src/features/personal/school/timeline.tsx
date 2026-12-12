'use client';
import { ActivityRow } from '@/components/ui/activity-row';
import { useSearchParams } from 'next/navigation';
import { useInterfaceCopy, useI18n } from '@/content/i18n';

import { useId, useState } from 'react';
import Link from 'next/link';
import { ErrorState, LoadingSkeleton, label } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { isTransientReadError } from '../read-state';

import { usePersonal, usePersonalApi } from '../provider';
import {
  schoolClockTime,
  localCalendarDay,
  schoolDayRange,
  schoolWeekRange,
  currentSchoolWeek,
  schoolRollingWeekRange,
} from './calendar-model';
import { base, safeMeetingUrl } from './shared';
import { useSchoolToday } from './use-school-today';
import s from './dashboard-layout.module.css';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { DataList, DataRow } from '@/components/ui/data-list';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForDayTimeline = { schoolDashboard: defaultInterfaceCopy.schoolDashboard };

type Session = components['schemas']['SessionResult'];

export function ClassNextSession({
  classId,
  compact = false,
}: {
  classId: string;
  compact?: boolean;
}) {
  const { t, locale } = useI18n();
  const { session } = usePersonal();
  const now = new Date();
  const range = schoolWeekRange(currentSchoolWeek(now));
  const query = usePersonalApi<Session[]>(
    '/api/v1/academic/schedule?' +
      new URLSearchParams({ fromUtc: range.fromUtc, toUtc: range.toUtc }),
    { poll: 15000 },
  );
  const invalid = query.data?.some(
    (item) => item.organizationId !== session.context.organizationId,
  );
  const next = query.data
    ?.filter(
      (item) =>
        item.classId === classId &&
        item.status !== 'Cancelled' &&
        Date.parse(item.endUtc) >= now.getTime(),
    )
    .sort((a, b) => Date.parse(a.startUtc) - Date.parse(b.startUtc))[0];
  if (compact && query.isSuccess && !invalid)
    return (
      <ActivityRow
        title={next?.title ?? t('school.classSessions')}
        description={
          next
            ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
                new Date(next.startUtc),
              )
            : t('school.noNextMeeting')
        }
        href={next ? `${base}/sessions/${next.id}` : `${base}/classes/${classId}?tab=sessions`}
      />
    );
  return (
    <section className={s.timeline} data-class-next-session>
      <h3>{t('school.nextMeeting')}</h3>
      {query.isPending ? (
        <LoadingSkeleton />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : invalid ? (
        <ErrorState error={new ApiError(502, { code: 'CONTRACT_MISMATCH' })} />
      ) : next ? (
        <DataList variant="separated">
          <DataRow
            title={next.title}
            description={new Intl.DateTimeFormat('fa-IR', {
              dateStyle: 'medium',
              timeStyle: 'short',
            }).format(new Date(next.startUtc))}
            icon={<FigmaIcon name="book-open" size={24} monochrome />}
            href={`${base}/sessions/${next.id}`}
          />
        </DataList>
      ) : (
        <p className={s.timelineSubtitle}>{t('school.noNextMeeting')}</p>
      )}
    </section>
  );
}

export function SchoolTimeline({ subtitle }: { subtitle: string }) {
  const { session } = usePersonal();
  const today = useSchoolToday();
  // Reset the selected day when the acknowledged context or Tehran date changes.
  return <DayTimeline key={session.revision + ':' + today} today={today} subtitle={subtitle} />;
}

function DayTimeline({ today, subtitle }: { today: string; subtitle: string }) {
  const { schoolDashboard } = useInterfaceCopy(interfaceCopyForDayTimeline);
  const { session } = usePersonal();
  const [selected, setSelected] = useState(today);
  const id = useId();
  const week = schoolRollingWeekRange(today);
  const day = week.days.find((item) => item.date === selected)!;
  const range = schoolDayRange(selected);
  // usePersonalApi includes the acknowledged context revision and consumes AbortSignal.
  // A late response for another date or context cannot populate this query.
  const query = usePersonalApi<Session[]>(
    '/api/v1/academic/schedule?' + new URLSearchParams(range),
    { poll: 10000 },
  );
  const invalid = query.data?.some(
    (item) => item.organizationId !== session.context.organizationId,
  );
  const attendance =
    useSearchParams().get('view') === 'attendance' &&
    ['Teacher', 'Manager'].includes(session.context.activeRole ?? '');
  const items = [...new Map((query.data ?? []).map((item) => [item.id, item])).values()]
    .filter((item) => item.status !== 'Cancelled' && localCalendarDay(item.startUtc) === selected)
    .sort((a, b) => Date.parse(a.startUtc) - Date.parse(b.startUtc));
  const cachedDay = query.isError && !!query.data && !invalid && isTransientReadError(query.error);
  return (
    <section className={s.timeline} aria-labelledby={id + '-title'} data-school-timeline>
      <h3 id={id + '-title'}>{schoolDashboard.timeline}</h3>
      <p className={s.timelineSubtitle}>{subtitle}</p>
      <nav className={s.dayRail} aria-label={schoolDashboard.selectDay}>
        {week.days.map((item) => (
          <button
            key={item.date}
            type="button"
            className={s.dayButton}
            aria-label={item.weekday + ' ' + item.label}
            aria-pressed={item.date === selected}
            aria-controls={id + '-events'}
            data-date={item.date}
            onClick={() => setSelected(item.date)}
          >
            <span>{item.weekday}</span>
            <b>
              {new Intl.DateTimeFormat('fa-IR', { day: 'numeric', timeZone: 'UTC' }).format(
                new Date(item.date + 'T12:00:00Z'),
              )}
            </b>
          </button>
        ))}
      </nav>
      <h4 className={s.dayLabel} aria-live="polite" aria-atomic="true">
        {day.weekday} {day.label}
      </h4>
      <div
        id={id + '-events'}
        className={s.dayEvents}
        aria-busy={query.isPending}
        data-school-events
        data-selected-date={selected}
      >
        {query.isPending ? (
          <LoadingSkeleton count={2} />
        ) : query.isError && !cachedDay ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : invalid ? (
          <ErrorState error={new ApiError(409)} />
        ) : (
          <>
            {cachedDay && (
              <ErrorState
                error={query.error}
                staleDataAt={new Date(query.dataUpdatedAt).toISOString()}
                onRetry={() => void query.refetch()}
                busy={query.isFetching}
              />
            )}
            {items.length ? (
              items.map((item) => (
                <Link
                  className={s.dayEvent}
                  key={item.id}
                  href={
                    session.context.activeRole === 'Parent'
                      ? `${base}/classes/${item.classId}`
                      : `${base}/sessions/${item.id}${attendance ? '?view=attendance' : ''}`
                  }
                  data-session-id={item.id}
                >
                  <FigmaIcon name="book-open" size={24} monochrome />
                  <span className={s.eventCopy}>
                    <b>{item.classTitle}</b>
                    <small>{item.title}</small>
                  </span>
                  <time className={s.eventTime} dateTime={item.startUtc}>
                    {schoolClockTime(item.startUtc)}
                  </time>
                  <span
                    className={s.eventBadge}
                    data-online={!!safeMeetingUrl(item.meetingUrl) || undefined}
                  >
                    {safeMeetingUrl(item.meetingUrl) ? schoolDashboard.online : label(item.status)}
                  </span>
                </Link>
              ))
            ) : (
              <div className={s.dayEmpty} role="status">
                <b>{schoolDashboard.emptyDay}</b>
                <p>{schoolDashboard.chooseAnotherDay}</p>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
