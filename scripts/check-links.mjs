/*
 * Internal link check: walks the built HTML files under dist/, resolves every
 * internal href/src (including #fragments) to a file in dist, and fails on
 * anything missing.
 */
import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const BASE = '/winch-site/';

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) files.push(...(await walk(p)));
    else if (extname(e.name) === '.html') files.push(p);
  }
  return files;
}

const pages = await walk(DIST);
const idsByPage = new Map();
let failures = 0;
let checked = 0;

for (const page of pages) {
  const html = await readFile(page, 'utf8');
  idsByPage.set(page, new Set([...html.matchAll(/\sid=["']([^"']+)["']/g)].map((m) => m[1])));
}

for (const page of pages) {
  // Attributes only: the planning page builds its links in an inline script,
  // and `${…}` placeholders there are not URLs.
  const html = (await readFile(page, 'utf8')).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  for (const m of html.matchAll(/(?:href|src)=["']([^"']+)["']/g)) {
    const raw = m[1];
    checked++;
    if (
      !raw ||
      raw.startsWith('#') ||
      /^(mailto|tel|javascript|data):/.test(raw) ||
      /^https?:\/\//.test(raw) ||
      raw.startsWith('//')
    )
      continue;

    let path = raw;
    let fragment = '';
    const hashAt = raw.indexOf('#');
    if (hashAt >= 0) {
      fragment = raw.slice(hashAt + 1);
      path = raw.slice(0, hashAt);
    }
    if (path.startsWith(BASE)) path = path.slice(BASE.length);
    else if (/^[a-z0-9_-]/i.test(path) && !path.startsWith('/')) {
      // relative to the current page's directory
      path = join(page.slice(DIST.length), '..', path);
    }
    path = path.replace(/^\/+/, '');
    if (path === '' || path.endsWith('/')) path += 'index.html';

    const target = join(DIST, path);
    try {
      await readFile(target, 'utf8');
    } catch {
      failures++;
      console.error(`broken: ${raw} (on ${page.slice(DIST.length)}) — missing ${path}`);
      continue;
    }
    if (fragment) {
      const ids = idsByPage.get(target) ?? new Set();
      if (!ids.has(fragment)) {
        failures++;
        console.error(
          `broken: ${raw} (on ${page.slice(DIST.length)}) — no id="${fragment}" in ${path}`,
        );
      }
    }
  }
}

if (failures > 0) {
  console.error(`link check FAILED: ${failures} broken of ${checked} checked`);
  process.exit(1);
}
console.log(`link check OK: ${checked} hrefs/srcs on ${pages.length} pages`);
