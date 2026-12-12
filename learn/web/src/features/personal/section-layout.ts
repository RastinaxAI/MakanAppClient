/** Native content widths exclude the rail and the section panel. Routes with an independent
 * workspace, such as a timed exam, keep their specialised scroll and navigation behaviour. */
export function sectionLayout(
  pathname: string,
  query: Pick<URLSearchParams, 'get'>,
  role: string | null,
) {
  const [, , area, page, id, action] = pathname.split('/');
  if (area === 'education' || !area) {
    if (!page)
      return {
        width:
          role === 'Student' && query.get('view') !== 'children'
            ? 920
            : query.get('view') === 'children'
              ? 456
              : 780,
        dock: true,
      };
    if (page === 'classes') {
      if (id === 'new' || (action && pathname.endsWith('/new'))) return { width: 456, dock: true };
      if (id)
        return {
          width: query.get('tab') === 'lessons' ? 560 : 780,
          dock: true,
        };
      return { width: role === 'Student' ? 920 : 780, dock: true };
    }
    if (['reports', 'schedule'].includes(page)) return { width: 780, dock: true };
    if (
      page === 'settings' ||
      page === 'invitations' ||
      page === 'submissions' ||
      ['new', 'edit', 'answer', 'review'].includes(action)
    )
      return { width: 456, dock: true };
    if (
      [
        'members',
        'teachers',
        'students',
        'guardians',
        'people',
        'resources',
        'lessons',
        'exams',
        'assignments',
        'sessions',
        'official-spaces',
        'periods',
        'courses',
        'evaluations',
        'exam-submissions',
      ].includes(page)
    )
      return { width: 560, dock: true };
  }
  if (area === 'extracurricular') {
    if (!page)
      return {
        width: query.get('tab') === 'requests' ? 560 : 780,
        dock: true,
      };
    if (page === 'requests' && id === 'new')
      return { width: query.get('step') === 'review' ? 560 : 456, dock: true };
    if (page === 'classes' && !action)
      return query.get('view') === 'role' ? { width: 560, dock: true } : { width: 780, dock: true };
    return { width: ['edit', 'invite'].includes(action) ? 456 : 560, dock: page === 'join' };
  }
  if (area === 'profile' || area === 'workspaces' || area === 'settings') {
    if (area === 'profile' && page === 'edit') return { width: 560, dock: true };
    if (area === 'settings' && page === 'support') return { width: 560, dock: true };
    if (area === 'workspaces' || (!page && (area === 'profile' || area === 'settings')))
      return { width: 560, dock: true };
    return {
      width: area === 'settings' && ['help', 'devices'].includes(page) ? 560 : 456,
      dock: false,
    };
  }
}
