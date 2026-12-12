export const assistantPath = '/personal/assistant';
export const assistantStudioPath = '/personal/assistant/studio';

const views = [
  'menu',
  'chat',
  'history',
  'prompts',
  'sources',
  'context',
  'add-source',
  'source-status',
  'source',
  'status',
  'payer',
  'studio',
] as const;
export type AssistantView = 'home' | (typeof views)[number];
type Search = { get: (name: string) => string | null };

export function readAssistantView(search: Search, studio = false): AssistantView {
  const view = views.find((item) => item === search.get('view'));
  if (view) return view;
  const tab = search.get('tab');
  if (tab === 'sources' || tab === 'history') return tab;
  if (tab === 'outputs' || tab === 'prompts') return 'prompts';
  if (studio) return 'studio';
  return search.get('conversationId') || search.get('conversation') || tab === 'chat'
    ? 'chat'
    : 'home';
}

export function assistantHref(
  view: AssistantView,
  conversationId?: string | null,
  fields: Record<string, string> = {},
  path = assistantPath,
) {
  const search = new URLSearchParams();
  if (view !== 'home' && view !== 'studio') search.set('view', view);
  if (conversationId) search.set('conversationId', conversationId);
  for (const [key, value] of Object.entries(fields)) search.set(key, value);
  return path + (search.size ? '?' + search : '');
}

export function assistantParent(view: AssistantView, search: Search) {
  const id = search.get('conversationId') ?? search.get('conversation');
  if (view === 'source-status' || (view === 'source' && !id)) return assistantHref('sources', id);
  if (view === 'add-source' && search.get('kind')) return assistantHref('add-source', id);
  if (view === 'studio' && search.get('tool'))
    return assistantHref('studio', id, {}, assistantStudioPath);
  if (view === 'chat' || view === 'studio') return assistantPath;
  return assistantHref(id ? 'chat' : 'home', id);
}

/** Leave Next's router-owned history fields to its native history integration. */
export function replaceAssistantEntry(href: string) {
  const parent: unknown = window.history.state?.makanAssistantParent;
  window.history.replaceState(
    typeof parent === 'string' ? { makanAssistantParent: parent } : null,
    '',
    href,
  );
}
