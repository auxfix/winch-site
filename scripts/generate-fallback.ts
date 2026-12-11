/*
 * Regenerates data/releases.fallback.json from the public GitHub releases API
 * (unauthenticated). Run: npm run sync:fallback — needs network access.
 * The file is committed so a deploy never breaks when both the manifest and
 * the API are unreachable (W-7).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deriveManifest, GITHUB_API_URL } from '../src/lib/releases';

const here = dirname(fileURLToPath(import.meta.url));

const res = await fetch(GITHUB_API_URL, { headers: { accept: 'application/vnd.github+json' } });
if (!res.ok) {
  console.error(`GitHub API returned HTTP ${res.status} — nothing written`);
  process.exit(1);
}
const api = await res.json();
const manifest = deriveManifest(api);

const out = resolve(here, '../data/releases.fallback.json');
mkdirSync(dirname(out), { recursive: true });
const { source: _source, ...persisted } = manifest;
writeFileSync(out, `${JSON.stringify(persisted, null, 2)}\n`);
console.log(`wrote ${out}: ${manifest.releases.length} release(s), latest ${manifest.latest}`);
for (const r of manifest.releases)
  console.log(`  ${r.tag} — ${r.assets.map((a) => a.name).join(', ') || 'no known assets'}`);
