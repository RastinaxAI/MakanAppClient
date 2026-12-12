import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Search, Download } from '@/components/ui/icons';

describe('shared product icon contract', () => {
  it('hides decorative geometry while keeping the parent action label authoritative', () => {
    const html = renderToStaticMarkup(createElement(Search));
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('focusable="false"');
    expect(html).toContain('stroke-width="1.75"');
  });
  it('keeps explicitly named informative icons available to assistive technology', () => {
    const html = renderToStaticMarkup(
      createElement(Search, { role: 'img', 'aria-label': 'Search information' }),
    );
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Search information"');
    expect(html).not.toContain('aria-hidden="true"');
  });
  it('preserves explicit geometry and interaction props of existing consumers', () => {
    const html = renderToStaticMarkup(createElement(Download, { size: 28, strokeWidth: 2 }));
    expect(html).toContain('width="28"');
    expect(html).toContain('stroke-width="2"');
    expect(html).toContain('data-icon-motion="download"');
  });
});
