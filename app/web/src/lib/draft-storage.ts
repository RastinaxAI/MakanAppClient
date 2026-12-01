export type TextDraft = { text: string; version: string };
export const draftPrefix = 'makan:draft:';
export function parseTextDraft(value: string | null): TextDraft | undefined {
  try {
    const data: unknown = JSON.parse(value ?? 'null');
    if (
      data &&
      typeof data === 'object' &&
      'text' in data &&
      'version' in data &&
      typeof data.text === 'string' &&
      typeof data.version === 'string'
    )
      return { text: data.text, version: data.version };
  } catch {
    /* Invalid browser state is ignored, never sent as an API command. */
  }
}
type MutableStorage = Pick<Storage, 'length' | 'key' | 'removeItem'>;

/** Storage key order may change after removal; collect keys before mutating it. */
export function clearStoragePrefix(storage: MutableStorage, prefix: string) {
  const keys: string[] = [];
  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);
    if (key?.startsWith(prefix)) keys.push(key);
  }
  for (const key of keys) storage.removeItem(key);
}
export function clearDraftStorage(storage: MutableStorage) {
  clearStoragePrefix(storage, draftPrefix);
}
