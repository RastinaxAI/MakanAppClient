import type { components } from '@/generated/api/schema';

/** Server reauthorization precedes this mapping. apiRoute is never a browser URL. */
export function notificationPath(target: components['schemas']['NotificationTargetResult']) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(target.resourceId))
    return null;
  const prefixes: Record<string, string> = {
    conversation: '/personal/messages/',
    assignment: '/personal/education/assignments/',
    exam: '/personal/education/exams/',
  };
  const prefix = prefixes[target.kind.toLowerCase()];
  return prefix ? prefix + target.resourceId : null;
}
