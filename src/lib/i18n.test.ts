import { describe, expect, it } from 'vitest';
import brand from '../brand/brand.json';
import { counterpart, fill, LANGS, STRINGS, type Lang, type Strings } from './i18n';

/**
 * The i18n dictionary's guard rails (W-*): the two languages must have the
 * exact same key tree, the same placeholder sets, and the EN strings that
 * mirror brand.json must stay byte-identical to it.
 */

type DictNode = string | string[] | Record<string, unknown> | unknown[];

/** Collects the paths of all string leaves (arrays are walked, not keyed). */
function leafPaths(node: unknown, prefix: string, out: Map<string, string>) {
  if (typeof node === 'string') {
    out.set(prefix, node);
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((child, i) => leafPaths(child, `${prefix}[${i}]`, out));
    return;
  }
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) leafPaths(v, `${prefix}.${k}`, out);
  }
}

const PLACEHOLDER = /\{(\w+)\}/g;
const placeholders = (s: string) => [...s.matchAll(PLACEHOLDER)].map((m) => m[1]).sort();

describe('dictionary parity (en ↔ ru)', () => {
  it('has the same string leaves, including array lengths', () => {
    for (const lang of LANGS) {
      const dict = STRINGS[lang];
      // The type guarantees the shape; this walk is what catches a missed
      // translation when a new key lands in one language only.
      expect(Object.keys(dict).sort()).toEqual(Object.keys(STRINGS.en).sort());
    }
    const en = new Map<string, string>();
    const ru = new Map<string, string>();
    leafPaths(STRINGS.en, '', en);
    leafPaths(STRINGS.ru, '', ru);
    expect([...ru.keys()].sort()).toEqual([...en.keys()].sort());
    // Proper nouns, codes and URLs ("SHA-256", "Firefox", "YouTube") are the
    // same string in both languages; anything with spaces must be translated.
    // The one sanctioned exception: the SPDX licence label, which does not
    // translate ("FFmpeg — GPL-3.0-or-later").
    const identicalOk = new Set(['.licences.rows[1][1]']);
    const isNameLike = (s: string) => !s.includes(' ');
    for (const [path, value] of en) {
      expect(ru.get(path), `ru is missing or extra at ${path}`).toBeTruthy();
      expect(ru.get(path), `ru leaf is empty at ${path}`).not.toBe('');
      if (!isNameLike(value) && !identicalOk.has(path)) {
        expect(ru.get(path), `ru leaf untranslated at ${path}`).not.toBe(value);
      }
    }
  });

  it('uses the same {placeholders} in both languages', () => {
    const en = new Map<string, string>();
    const ru = new Map<string, string>();
    leafPaths(STRINGS.en, '', en);
    leafPaths(STRINGS.ru, '', ru);
    for (const [path, value] of en) {
      expect(placeholders(ru.get(path) ?? ''), `placeholder drift at ${path}`).toEqual(
        placeholders(value),
      );
    }
  });

  it('keeps the EN brand mirrors byte-identical to brand.json', () => {
    const en: Strings = STRINGS.en;
    expect(en.home.heroTagline).toBe(brand.tagline);
    expect(en.home.heroOneLiner).toBe(brand.oneLiner);
    expect(en.home.meta.title).toBe(`${brand.name} — ${brand.tagline}`);
    expect(en.footer.disclaimer).toBe(brand.disclaimer);
    expect(en.footer.attribution).toBe(brand.attribution);
  });

  it('keeps the cookies guide in step: toc ↔ sections, ids unique', () => {
    for (const lang of LANGS as Lang[]) {
      const c = STRINGS[lang].cookies;
      expect(c.toc).toHaveLength(c.sections.length);
      const ids = c.sections.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const [browser, steps] of c.browsers) {
        expect(steps.length, `${lang}: ${browser} has steps`).toBeGreaterThan(0);
      }
    }
  });
});

describe('counterpart', () => {
  it('maps each page between / and /ru/ (base path included)', () => {
    expect(counterpart('/', 'ru', '/')).toBe('/ru/');
    expect(counterpart('/ru/', 'en', '/')).toBe('/');
    expect(counterpart('/winch-site/', 'ru', '/winch-site/')).toBe('/winch-site/ru/');
    expect(counterpart('/winch-site/ru/', 'en', '/winch-site/')).toBe('/winch-site/');
    expect(counterpart('/winch-site/cookies-guide/', 'ru', '/winch-site/')).toBe(
      '/winch-site/ru/cookies-guide/',
    );
    expect(counterpart('/winch-site/ru/licences/', 'en', '/winch-site/')).toBe(
      '/winch-site/licences/',
    );
  });
});

describe('fill', () => {
  it('replaces known placeholders and leaves unknown ones alone', () => {
    expect(fill('a {x} b {y}', { x: '1' })).toBe('a 1 b {y}');
    expect(fill('no tokens', {})).toBe('no tokens');
  });
});
