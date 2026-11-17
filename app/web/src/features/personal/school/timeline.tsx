'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { useScrollRail } from '@/components/hooks/use-scroll-rail';
import { ErrorState, LoadingSkeleton, label } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { schoolDashboard } from '@/content/fa';
import { usePersonal, usePersonalApi } from '../provider';
import {
  currentSchoolWeek,
  localCalendarDay,
  schoolDayRange,
  schoolWeekRange,
} from './calendar-model';
import { base, safeMeetingUrl } from './shared';
import s from './dashboard-layout.module.css';

type Session = components['schemas']['SessionResult'];

export function SchoolTimeline({ asOf, subtitle }: { asOf: string; subtitle: string }) {
  const { session } = usePersonal();
  // A different acknowledged school/role/child starts a new day selection and query scope.
  return <DayTimeline key={session.revision} asOf={asOf} subtitle={subtitle} />;
}

function DayTimeline({ asOf, subtitle }: { asOf: string; subtitle: string }) {
  const { session } = usePersonal();
  const [selected, setSelected] = useState(
    () => localCalendarDay(asOf) || localCalendarDay(new Date().toISOString()),
  );
  const id = useId();
  const rail = useScrollRail();
  const week = schoolWeekRange(currentSchoolWeek(new Date(selected + 'T12:00:00')));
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
  const items = [...new Map((query.data ?? []).map((item) => [item.id, item])).values()]
    .filter((item) => item.status !== 'Cancelled' && localCalendarDay(item.startUtc) === selected)
    .sort((a, b) => Date.parse(a.startUtc) - Date.parse(b.startUtc));
  return (
    <section className={s.timeline} aria-labelledby={id + '-title'} data-school-timeline>
      <h3 id={id + '-title'}>{schoolDashboard.timeline}</h3>
      <p className={s.timelineSubtitle}>{subtitle}</p>
      <nav
        className={`${s.scrollRail} ${s.dayRail}`}
        aria-label={schoolDashboard.selectDay}
        {...rail}
      >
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
          <LoadingSkeleton />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : invalid ? (
          <ErrorState error={new ApiError(409)} />
        ) : items.length ? (
          items.map((item) => (
            <Link
              className={s.dayEvent}
              key={item.id}
              href={
                session.context.activeRole === 'Parent'
                  ? `${base}/classes/${item.classId}`
                  : `${base}/sessions/${item.id}`
              }
              data-session-id={item.id}
            >
              <time className={s.eventTime} dateTime={item.startUtc}>
                {new Intl.DateTimeFormat('fa-IR', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hourCycle: 'h23',
                }).format(new Date(item.startUtc))}
              </time>
              <span className={s.eventCopy}>
                <b>{item.classTitle}</b>
                <small>{item.title}</small>
              </span>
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
      </div>
    </section>
  );
}
