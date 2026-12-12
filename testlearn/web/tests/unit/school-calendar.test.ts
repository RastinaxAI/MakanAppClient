import { describe, expect, it } from 'vitest';
import {
  currentSchoolWeek,
  addSchoolDays,
  schoolRollingWeekRange,
  shiftSchoolWeek,
  schoolWeekRange,
  nearestUpcoming,
  sessionEndDayLabel,
  schoolDayRange,
  localCalendarDay,
} from '@/features/personal/school/calendar-model';
describe('weekly school agenda', () => {
  it('starts Saturday and ends Friday when opened in the middle of the week', () => {
    expect(currentSchoolWeek(new Date(2026, 9, 29, 12))).toBe('2026-10-24');
    const week = schoolWeekRange('2026-10-29');
    expect(week.first).toBe('2026-10-24');
    expect(week.last).toBe('2026-10-30');
    expect(week.days.map((d) => d.weekday)).toEqual([
      'شنبه',
      'یکشنبه',
      'دوشنبه',
      'سه‌شنبه',
      'چهارشنبه',
      'پنجشنبه',
      'جمعه',
    ]);
  });
  it('keeps both month names and years clear when a week crosses Nowruz', () => {
    const week = schoolWeekRange('2025-03-21');
    expect(week.firstLabel).toContain('اسفند');
    expect(week.firstLabel).toContain('۱۴۰۳');
    expect(week.lastLabel).toContain('فروردین');
    expect(week.lastLabel).toContain('۱۴۰۴');
    expect(week.label).toBe('۲۵ اسفند ۱۴۰۳ تا ۱ فروردین ۱۴۰۴');
    expect(shiftSchoolWeek(week.first, 1)).toBe('2025-03-22');
    expect(shiftSchoolWeek(shiftSchoolWeek(week.first, 1), -1)).toBe(week.first);
  });
  it('shows one month and year for a compact same-month range', () => {
    expect(schoolWeekRange('2026-09-05').label).toBe('۱۴ تا ۲۰ شهریور ۱۴۰۵');
  });
  it('keeps both months when the week crosses a month boundary', () => {
    expect(schoolWeekRange('2026-09-19').label).toBe('۲۸ شهریور تا ۳ مهر ۱۴۰۵');
  });
  it('covers all seven calendar days through leap day with adjacent UTC query bounds', () => {
    const week = schoolWeekRange('2024-02-29'),
      next = schoolWeekRange(shiftSchoolWeek(week.first, 1));
    expect(week.days).toHaveLength(7);
    expect(week.days.map((d) => d.date)).toContain('2024-02-29');
    expect(week.fromUtc).toBe('2024-02-23T20:30:00.000Z');
    expect(week.toUtc).toBe('2024-03-01T20:29:59.999Z');
    expect(Date.parse(next.fromUtc) - Date.parse(week.toUtc)).toBe(1);
  });
  it('rejects invalid calendar days instead of silently rolling into another week', () => {
    expect(() => schoolWeekRange('2025-02-30')).toThrow();
    expect(() => schoolWeekRange('invalid')).toThrow();
  });
  it('queries a whole local day through its last millisecond and excludes the next day', () => {
    const range = schoolDayRange('2024-02-29');
    const next = schoolDayRange('2024-03-01');
    expect(localCalendarDay(range.fromUtc)).toBe('2024-02-29');
    expect(localCalendarDay(range.toUtc)).toBe('2024-02-29');
    expect(range.fromUtc).toBe('2024-02-28T20:30:00.000Z');
    expect(range.toUtc).toBe('2024-02-29T20:29:59.999Z');
    expect(Date.parse(next.fromUtc) - Date.parse(range.toUtc)).toBe(1);
    expect(() => schoolDayRange('2025-02-29')).toThrow();
  });
  it('selects the closest future item, ignores past and invalid times and preserves input order', () => {
    const rows = [
      { id: 'late', at: '2026-11-05T12:00:00Z' },
      { id: 'old', at: '2026-10-01T12:00:00Z' },
      { id: 'nearest', at: '2026-10-30T12:00:00Z' },
      { id: 'invalid', at: 'invalid' },
    ];
    expect(nearestUpcoming(rows, (x) => x.at, Date.parse('2026-10-29T00:00:00Z'))?.id).toBe(
      'nearest',
    );
    expect(rows.map((x) => x.id)).toEqual(['late', 'old', 'nearest', 'invalid']);
    expect(nearestUpcoming([], () => null)).toBeUndefined();
  });
  it('identifies the local end date of an overnight session without labeling same-day sessions as overnight', () => {
    const start = '2026-10-28T19:37:00.000Z',
      end = '2026-10-28T20:37:00.000Z';
    expect(sessionEndDayLabel(start, end)).toBe('۷ آبان ۱۴۰۵');
    expect(sessionEndDayLabel(start, '2026-10-28T20:27:00.000Z')).toBe('');
  });
});

describe('rolling Tehran school agenda', () => {
  it('starts on Friday or Saturday at Tehran midnight regardless of the host time zone', () => {
    const friday = schoolRollingWeekRange(localCalendarDay('2026-12-11T20:29:59.999Z'));
    const saturday = schoolRollingWeekRange(localCalendarDay('2026-12-11T20:30:00.000Z'));
    expect([friday.first, friday.last]).toEqual(['2026-12-11', '2026-12-17']);
    expect([saturday.first, saturday.last]).toEqual(['2026-12-12', '2026-12-18']);
    expect([friday.days[0].weekday, friday.days[6].weekday]).toEqual(['جمعه', 'پنجشنبه']);
    expect([saturday.days[0].weekday, saturday.days[6].weekday]).toEqual(['شنبه', 'جمعه']);
  });

  it('advances one exact range across the Persian year boundary and restores it', () => {
    const week = schoolRollingWeekRange('2025-03-20');
    const next = schoolRollingWeekRange(addSchoolDays(week.first, 7));
    expect(week.label).toBe('۳۰ اسفند ۱۴۰۳ تا ۶ فروردین ۱۴۰۴');
    expect(next.first).toBe('2025-03-27');
    expect(Date.parse(next.fromUtc)).toBe(Date.parse(week.toUtc) + 1);
    expect(schoolRollingWeekRange(addSchoolDays(next.first, -7))).toEqual(week);
  });
});
