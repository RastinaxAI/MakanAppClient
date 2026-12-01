import { expect, it } from 'vitest';
import { clearDraftStorage } from '@/lib/draft-storage';

it('clears every private draft when browser storage reorders remaining keys after deletion', () => {
  const data = new Map([
    ['makan:draft:one', 'private one'],
    ['makan:draft:two', 'private two'],
    ['unrelated', 'keep'],
    ['appearance', 'dark'],
  ]);
  let keys = [...data.keys()];
  const storage = {
    get length() {
      return data.size;
    },
    key: (index: number) => keys[index] ?? null,
    removeItem: (key: string) => {
      data.delete(key);
      // Storage key order is not stable when entries are added/removed.
      keys = [...data.keys()].reverse();
    },
  };
  clearDraftStorage(storage);
  expect([...data.entries()]).toEqual([
    ['unrelated', 'keep'],
    ['appearance', 'dark'],
  ]);
});
