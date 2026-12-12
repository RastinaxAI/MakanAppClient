import { activeNavigation, isMessageRoom, routes } from '@/config/navigation';
import type { LoadingVariant } from '@/components/ui/loading-skeleton';

const schoolLayouts: Record<string, LoadingVariant> = {
  assignments: 'rows',
  exams: 'rows',
  lessons: 'rows',
  sessions: 'details',
  submissions: 'details',
  'exam-submissions': 'details',
  'official-spaces': 'cards',
  reports: 'cards',
  settings: 'fields',
};

/** Match route segments, including aliases and nested pages, before data is available. */
export function personalLoadingRoute(pathname: string, search: URLSearchParams) {
  const [, , section, resource, action] = pathname.split('/');
  const area =
    pathname.startsWith('/personal/resources') || (section === 'ai' && resource === undefined)
      ? routes.assistant
      : (activeNavigation(pathname) ?? routes.profile);
  const isHome = pathname === area || pathname === '/personal';
  const layout: LoadingVariant = /\/(new|edit|answer|evaluate|grading|reading|appearance)$/.test(
    pathname,
  )
    ? 'fields'
    : area === routes.education
      ? resource === 'classes' && action
        ? 'details'
        : (schoolLayouts[resource] ?? 'rows')
      : area === routes.assistant
        ? search.get('view') === 'sources' ||
          search.get('view') === 'history' ||
          section === 'resources'
          ? 'rows'
          : 'answer'
        : area === routes.messages && search.get('library') === 'media'
          ? 'media'
          : area === routes.messages && ['info', 'settings'].includes(action)
            ? 'details'
            : area === routes.extracurricular && resource === 'classes'
              ? 'details'
              : section === 'subscription' && search.get('view') !== 'payments'
                ? 'cards'
                : 'rows';
  return { area, section, resource, isHome, layout, room: isMessageRoom(pathname) };
}
