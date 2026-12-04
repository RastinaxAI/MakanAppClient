import { describe, it, expect } from 'vitest';
import { adminScreen, cleanListUrl, recordHref, safeListReturn } from '@/lib/admin-screens';

describe('staff record navigation', () => {
  const can = (path: string, method = 'GET') =>
    method === 'GET' && path === '/api/admin/v1/school-applications';
  it('retains the queue kind, filter, search and page through a record and rejects other origins', () => {
    const from = '/admin/requests?kind=school&status=Submitted&q=سپهر&page=2&pageSize=10';
    const href = new URL(
      recordHref('/admin/school-applications/record-id', from, 'record-id', 321),
      'https://admin.example',
    );
    expect(
      new URL(
        safeListReturn(href.searchParams.get('from'), can)!,
        'https://admin.example',
      ).searchParams.get('q'),
    ).toBe('سپهر');
    expect(
      new URL(
        safeListReturn(href.searchParams.get('from'), can)!,
        'https://admin.example',
      ).searchParams.get('page'),
    ).toBe('2');
    expect(href.searchParams.get('returnScroll')).toBe('321');
    for (const url of [
      'https://evil.example/admin/requests',
      '//evil.example/admin/requests',
      '/admin/requests#x',
      '/admin/requests\\evil',
      '/admin/requests/../users',
      '/admin/users',
      '/admin/school-applications/record-id',
    ])
      expect(safeListReturn(url, can)).toBeNull();
  });
  it('removes nested restoration arguments and requires a current read capability', () => {
    expect(
      cleanListUrl(
        '/admin/requests',
        'kind=school&page=3&from=evil&restoreFocus=other&returnScroll=44',
      ),
    ).toBe('/admin/requests?kind=school&page=3');
    expect(safeListReturn('/admin/requests', () => false)).toBeNull();
    expect(
      safeListReturn('/admin/requests', (path) => path === '/api/admin/v1/personal-class-requests'),
    ).toBe('/admin/requests');
  });
  it('maps detail and root routes to the dedicated staff frame', () => {
    expect(adminScreen('/admin/organizations')?.id).toBe('ADM-15');
    expect(adminScreen('/admin/organizations/id')?.id).toBe('ADM-12');
    expect(adminScreen('/admin/school-applications/id')?.id).toBe('ADM-03');
  });
});
