import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import spec from '../../design/responsive-reference.json';
import supplied from '../../design/reference-v5/MakanApp_Responsive_Design_v5/design-tokens.json';
import tokens from '../../design/tokens.json';
import active from '../../design/v7-reference.json';
import current from '../../design/figma-frames.json';
import {
  currentDeepViews,
  currentLayouts,
  v5DeepViews,
  v5Layouts,
} from '../../src/design/v5-layouts';
describe('current responsive reference integrity', () => {
  it('pins the active version 1 frame registry while preserving historical routes and disabled proposals', () => {
    expect(tokens.version).toBe(current.version);
    expect(current.version).toBe(1);
    // Native QZj8BRcu2q5Z5RodsZPyXg map, independently read on 2026-12-02:
    // 160 client scenarios at 390, 820 and 1440; no platform-owner frames.
    expect(current.fileKey).toBe('QZj8BRcu2q5Z5RodsZPyXg');
    expect(current.frames).toHaveLength(480);
    expect(new Set(current.frames.map((frame) => frame.id)).size).toBe(480);
    expect(new Set(current.frames.map((frame) => frame.code)).size).toBe(160);
    for (const code of new Set(current.frames.map((frame) => frame.code))) {
      expect(
        current.frames
          .filter((frame) => frame.code === code)
          .map((frame) => frame.width)
          .sort((a, b) => a - b),
      ).toEqual([390, 820, 1440]);
    }
    expect(active.tokens.design_version).toBe('7.0');
    expect(active.scenes).toHaveLength(209);
    expect(new Set(active.scenes.map((scene) => scene.id)).size).toBe(209);
    expect(active.scenes.filter((scene) => scene.proposalOff)).toHaveLength(21);
    expect(active.scenes.filter((scene) => scene.domain === 'admin')).toHaveLength(14);
    expect(currentDeepViews.has('AST-09')).toBe(true);
    expect(currentDeepViews.has('ORG-27')).toBe(true);
    expect(currentDeepViews.has('ORG-37')).toBe(true);
    expect(currentLayouts['AST-09']).toBe('list');
    for (const [id, kind] of Object.entries(v5Layouts)) expect(currentLayouts[id]).toBe(kind);
    for (const id of v5DeepViews) expect(currentDeepViews.has(id)).toBe(true);
  });
  it('keeps V5 identities and current device rules distinct from obsolete reference defaults', () => {
    expect(spec.screens).toHaveLength(528);
    expect(new Set(spec.screens.map((s) => s.scenario_id)).size).toBe(528);
    expect(supplied.responsiveV5.tabletRail).toBe(76);
    expect(supplied.responsiveV5.desktopNav).toBe(208);
    expect(supplied.responsiveV5.minimumInputHeight).toBe(48);
  });
  it('keeps independent icon size and touch target tokens', () => {
    expect(tokens.layout.navIcon).toBe(24);
    expect(tokens.layout.icon).toBe(20);
    expect(tokens.layout.touchTarget).toBeGreaterThanOrEqual(44);
    expect(tokens.light.brand).toBe('#185CB1');
    expect(tokens.light['primary-button']).toBe('#185CB1');
    expect(tokens.dark['on-primary']).toBe('#102743');
    expect(tokens.layout.tabletRail).toBe(72);
    expect(tokens.layout.desktopNav).toBe(88);
  });
  it('keeps the same V1 composer icon geometry across light and dark themes', () => {
    const geometry = (name: string, theme: string) => {
      const svg = readFileSync(
        new URL(`../../public/icons/figma-live/${name}-${theme}.svg`, import.meta.url),
        'utf8',
      );
      const paths = [...svg.matchAll(/\bd="([^"]+)"/g)].map((match) => match[1]).sort();
      expect(paths.length).toBeGreaterThan(0);
      return { viewBox: svg.match(/viewBox="([^"]+)"/)?.[1], paths };
    };
    for (const name of ['composer-context', 'composer-plus', 'composer-send', 'compose-action'])
      expect(geometry(name, 'dark'), name).toEqual(geometry(name, 'light'));
  });
});
