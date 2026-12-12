import * as uiText from '@/content/fa';
export const schoolTimeZone = 'Asia/Tehran';
const localDayFormat = new Intl.DateTimeFormat('en', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: schoolTimeZone,
});
const schoolTime = new Intl.DateTimeFormat('fa-IR', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: schoolTimeZone,
});
function calendarDate(value: string) {
  const date = new Date(value + 'T12:00:00Z');
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  )
    throw new Error(uiText.text_89f2f0361773);
  return date;
}
export function addSchoolDays(value: string, amount: number) {
  const date = calendarDate(value);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}
function weekStart(value: string) {
  return addSchoolDays(value, -((calendarDate(value).getUTCDay() + 1) % 7));
}
export function currentSchoolWeek(now = new Date()) {
  return weekStart(localCalendarDay(now.toISOString()));
}
export function shiftSchoolWeek(first: string, amount: number) {
  return addSchoolDays(weekStart(first), 7 * amount);
}
export function schoolDayLabel(value: string) {
  const parts = new Intl.DateTimeFormat('fa-IR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(calendarDate(value));
  return ['day', 'month', 'year']
    .map((type) => parts.find((p) => p.type === type)?.value)
    .join(' ');
}
function compactWeekLabel(first: string, last: string) {
  const parts = (value: string) => {
    const formatted = new Intl.DateTimeFormat('fa-IR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).formatToParts(calendarDate(value));
    const read = (type: Intl.DateTimeFormatPartTypes) =>
      formatted.find((part) => part.type === type)!.value;
    return { day: read('day'), month: read('month'), year: read('year') };
  };
  const from = parts(first),
    to = parts(last);
  if (from.year !== to.year)
    return uiText.format_6b7e4665ee37(schoolDayLabel(first), schoolDayLabel(last));
  const start = from.month === to.month ? from.day : `${from.day} ${from.month}`;
  return uiText.format_d70df362599d(start, to.day, to.month, to.year);
}
export function schoolWeekRange(anchor: string) {
  return schoolRollingWeekRange(weekStart(anchor));
}
export function schoolRollingWeekRange(first: string) {
  const last = addSchoolDays(first, 6);
  return {
    first,
    last,
    fromUtc: new Date(schoolDayStart(first)).toISOString(),
    toUtc: new Date(schoolDayStart(addSchoolDays(first, 7)) - 1).toISOString(),
    firstLabel: schoolDayLabel(first),
    lastLabel: schoolDayLabel(last),
    label: compactWeekLabel(first, last),
    days: Array.from({ length: 7 }, (_, index) => {
      const day = addSchoolDays(first, index);
      return {
        date: day,
        label: schoolDayLabel(day),
        weekday: new Intl.DateTimeFormat('fa-IR', { weekday: 'long', timeZone: 'UTC' }).format(
          calendarDate(day),
        ),
      };
    }),
  };
}
/** First instant of the Tehran civil date, including historical offset transitions. */
export function schoolDayStart(day: string) {
  const noonUtc = calendarDate(day).getTime();
  let low = noonUtc - 86400000;
  let high = noonUtc;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (localCalendarDay(new Date(middle)) < day) low = middle + 1;
    else high = middle;
  }
  return low;
}
export function schoolDayRange(day: string) {
  return {
    fromUtc: new Date(schoolDayStart(day)).toISOString(),
    toUtc: new Date(schoolDayStart(addSchoolDays(day, 1)) - 1).toISOString(),
  };
}
export function localCalendarDay(time: string | Date) {
  const date = new Date(time);
  if (!Number.isFinite(date.getTime())) return '';
  const parts = localDayFormat.formatToParts(date);
  return ['year', 'month', 'day']
    .map((type) => parts.find((part) => part.type === type)?.value)
    .join('-');
}
export function schoolClockTime(time: string) {
  return schoolTime.format(new Date(time));
}
export function sessionEndDayLabel(start: string, end: string) {
  const first = localCalendarDay(start),
    last = localCalendarDay(end);
  return first && last && first !== last ? schoolDayLabel(last) : '';
}
export function nearestUpcoming<T>(
  items: readonly T[],
  time: (item: T) => string | null | undefined,
  now = Date.now(),
) {
  return items
    .filter((item) => {
      const value = Date.parse(time(item) ?? '');
      return Number.isFinite(value) && value >= now;
    })
    .sort((a, b) => Date.parse(time(a)!) - Date.parse(time(b)!))[0];
}
