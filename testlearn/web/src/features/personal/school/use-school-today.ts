'use client';
import { useEffect, useState } from 'react';
import { addSchoolDays, localCalendarDay, schoolDayStart } from './calendar-model';

export function useSchoolToday() {
  const [day, setDay] = useState(() => localCalendarDay(new Date()));
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function refresh() {
      clearTimeout(timer);
      const now = new Date();
      const today = localCalendarDay(now);
      setDay(today);
      timer = setTimeout(refresh, schoolDayStart(addSchoolDays(today, 1)) - now.getTime() + 1);
    }
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return day;
}
