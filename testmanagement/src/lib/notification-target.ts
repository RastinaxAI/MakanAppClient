import type { components } from '@/generated/api/schema';

type Target = components['schemas']['NotificationTargetResult'];
// A target is reauthorized by the backend on click. Never open apiRoute as a URL,
// infer a school workspace, or turn a notification into an administrative grant.
export function adminNotificationDestination(target: Target, can: (path: string) => boolean) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(target.resourceId))
    return undefined;
  const id = target.resourceId;
  const routes: Record<string, { api: string; admin: string; view: string }> = {
    SupportTicket: {
      api: '/api/v1/support/tickets/' + id,
      admin: '/api/admin/v1/support/tickets/' + id,
      view: '/admin/support/' + id,
    },
    SchoolApplication: {
      api: '/api/v1/school-applications/' + id,
      admin: '/api/admin/v1/school-applications/' + id,
      view: '/admin/school-applications/' + id,
    },
    PersonalClassRequest: {
      api: '/api/v1/personal-class-requests/' + id,
      admin: '/api/admin/v1/personal-class-requests/' + id,
      view: '/admin/personal-class-requests/' + id,
    },
    PersonalClass: {
      api: '/api/v1/personal-classes/' + id,
      admin: '/api/admin/v1/personal-classes/' + id + '/history',
      view: '/admin/personal-classes/' + id + '?tab=history',
    },
  };
  const route = routes[target.kind];
  if (
    !route ||
    target.apiRoute !== route.api ||
    target.requiredOrganizationId !== null ||
    !can(route.admin)
  )
    return undefined;
  return route.view;
}
