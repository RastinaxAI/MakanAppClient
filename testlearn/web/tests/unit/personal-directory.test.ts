import { describe, expect, it } from 'vitest';
import {
  groupContactsByInitial,
  resolvePersonInput,
} from '@/features/personal/messaging/directory';
describe('migrated directory normalization', () => {
  it('normalizes Persian digits and national phone notation without inventing an account id', () => {
    expect(resolvePersonInput('۰۹۱۲ ۰۰۰ ۰۱۰۱')).toEqual({
      phoneNumber: '+989120000101',
      username: null,
    });
    expect(resolvePersonInput('+98 912 000 0101')).toEqual({
      phoneNumber: '+989120000101',
      username: null,
    });
  });
  it('uses the explicit country code for exact international lookups', () =>
    expect(resolvePersonInput('۰۰۴۴ ۷۹۱۱ ۱۲۳۴۵۶')).toEqual({
      phoneNumber: '+447911123456',
      username: null,
    }));
  it('preserves the server username while removing only the leading @', () =>
    expect(resolvePersonInput(' @dev.Student ')).toEqual({
      username: 'dev.Student',
      phoneNumber: null,
    }));
  it.each(['09', '<script>', 'a b', '+1abc'])('rejects malformed lookup %s', (input) =>
    expect(() => resolvePersonInput(input)).toThrow(),
  );
  it('keeps one alphabet heading for lowercase/uppercase names without changing saved names', () => {
    const rows = [{ name: '  Development Teacher' }, { name: 'dev.Student' }, { name: 'علی' }];
    expect(groupContactsByInitial(rows)).toEqual([
      { letter: 'D', contacts: [rows[0], rows[1]] },
      { letter: 'ع', contacts: [rows[2]] },
    ]);
    expect(rows[0].name).toBe('  Development Teacher');
  });
  it('puts missing names, numbers and emoji in a separate nonalphabetic group', () => {
    const rows = [{ name: '' }, { name: '123' }, { name: '🙂 دوست' }];
    expect(groupContactsByInitial(rows)).toEqual([{ letter: '#', contacts: rows }]);
  });
});
