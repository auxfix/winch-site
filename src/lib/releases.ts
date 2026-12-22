/*
 * Build-time release data for the Winch landing site (W-6, W-7; contract R-5, R-6).
 *
 * Resolution order:
 *   1. the manifest the app repo publishes on its `releases` branch
 *      (https://raw.githubusercontent.com/auxfix/winch/releases/latest.json),
 *      validated against schema 1 before use;
 *   2. if that is not published yet (it starts with the app's v0.1.0), the same
 *      shape is derived from the public GitHub releases API at build time;
 *   3. if even the API is unreachable, the committed
 *      data/releases.fallback.json is used and a warning is printed —
 *      a deploy never breaks.
 *
 * Every asset URL is then checked to answer at build time (HEAD, GET
 * fallback); links that do not answer are dropped with a warning. The site
 * never renders a download link that has not been checked.
 */

export type OSName = 'linux' | 'windows' | 'macos';
export type AssetKind = 'appimage' | 'deb' | 'nsis' | 'dmg';

export interface Asset {
  os: OSName;
  arch: string;
  kind: AssetKind;
  name: string;
  bytes: number;
  sha256: string | null;
  url: string;
  mirrors: string[];
}

export interface Requirements {
  windows?: string;
  macos?: string;
  linux?: string;
}

export interface Release {
  version: string;
  tag: string;
  title: string;
  publishedAt: string;
  prerelease: boolean;
  notesUrl: string;
  highlights: string[];
  requirements: Requirements;
  assets: Asset[];
}

export interface Manifest {
  schema: number;
  repository: string;
  generatedAt: string;
  latest: string;
  releases: Release[];
  source: 'manifest' | 'api' | 'fallback';
}

export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

const REPOSITORY = 'auxfix/winch';
export const MANIFEST_URL = `https://raw.githubusercontent.com/${REPOSITORY}/releases/latest.json`;
export const GITHUB_API_URL = `https://api.github.com/repos/${REPOSITORY}/releases`;

const OS_NAMES: OSName[] = ['linux', 'windows', 'macos'];
const KINDS: AssetKind[] = ['appimage', 'deb', 'nsis', 'dmg'];

function isStr(v: unknown): v is string {
  return typeof v === 'string' && v.length > 0;
}

function isHttpUrl(v: unknown): v is string {
  return isStr(v) && /^https?:\/\//.test(v);
}

function fail(why: string): never {
  throw new Error(`manifest invalid: ${why}`);
}

function validateAsset(raw: unknown, where: string): Asset {
  if (typeof raw !== 'object' || raw === null) fail(`${where} is not an object`);
  const a = raw as Record<string, unknown>;
  if (!OS_NAMES.includes(a.os as OSName)) fail(`${where}.os ${JSON.stringify(a.os)}`);
  if (!KINDS.includes(a.kind as AssetKind)) fail(`${where}.kind ${JSON.stringify(a.kind)}`);
  for (const k of ['arch', 'name'] as const) if (!isStr(a[k])) fail(`${where}.${k}`);
  if (typeof a.bytes !== 'number' || !Number.isFinite(a.bytes) || a.bytes < 0)
    fail(`${where}.bytes`);
  if (a.sha256 !== null && !isStr(a.sha256)) fail(`${where}.sha256`);
  if (!isHttpUrl(a.url)) fail(`${where}.url`);
  if (!Array.isArray(a.mirrors) || !a.mirrors.every(isHttpUrl)) fail(`${where}.mirrors`);
  return {
    os: a.os as OSName,
    arch: a.arch as string,
    kind: a.kind as AssetKind,
    name: a.name as string,
    bytes: a.bytes as number,
    sha256: a.sha256 as string | null,
    url: a.url as string,
    mirrors: a.mirrors as string[],
  };
}

/** Validates a schema-1 manifest (R-6) and returns the normalized shape. */
export function validateManifest(raw: unknown): Manifest {
  if (typeof raw !== 'object' || raw === null) fail('not an object');
  const m = raw as Record<string, unknown>;
  if (m.schema !== 1) fail(`unsupported schema ${JSON.stringify(m.schema)}`);
  if (!isStr(m.repository) || !/^[^/\s]+\/[^/\s]+$/.test(m.repository)) fail('repository');
  if (!isStr(m.generatedAt)) fail('generatedAt');
  if (!isStr(m.latest)) fail('latest');
  if (!Array.isArray(m.releases) || m.releases.length === 0) fail('releases is empty');
  const releases = m.releases.map((r, i) => {
    if (typeof r !== 'object' || r === null) fail(`releases[${i}] is not an object`);
    const rel = r as Record<string, unknown>;
    for (const k of ['version', 'tag', 'title', 'publishedAt', 'notesUrl'] as const)
      if (!isStr(rel[k])) fail(`releases[${i}].${k}`);
    if (!isHttpUrl(rel.notesUrl)) fail(`releases[${i}].notesUrl`);
    if (typeof rel.prerelease !== 'boolean') fail(`releases[${i}].prerelease`);
    if (!Array.isArray(rel.highlights) || !rel.highlights.every(isStr))
      fail(`releases[${i}].highlights`);
    const reqSrc =
      typeof rel.requirements === 'object' && rel.requirements !== null
        ? (rel.requirements as Record<string, unknown>)
        : {};
    const requirements: Requirements = {};
    for (const os of OS_NAMES) if (isStr(reqSrc[os])) requirements[os] = reqSrc[os];
    if (!Array.isArray(rel.assets)) fail(`releases[${i}].assets`);
    return {
      version: rel.version as string,
      tag: rel.tag as string,
      title: rel.title as string,
      publishedAt: rel.publishedAt as string,
      prerelease: rel.prerelease as boolean,
      notesUrl: rel.notesUrl as string,
      highlights: rel.highlights as string[],
      requirements,
      assets: rel.assets.map((a, j) => validateAsset(a, `releases[${i}].assets[${j}]`)),
    } satisfies Release;
  });
  return {
    schema: 1,
    repository: m.repository,
    generatedAt: m.generatedAt,
    latest: m.latest,
    releases,
    source: 'manifest',
  };
}

/** Maps a release artifact file name to its target system, or null if unknown. */
export function assetKindFromName(
  name: string,
): { os: OSName; kind: AssetKind; arch: string } | null {
  const n = name.toLowerCase();
  const arch = /arm64|aarch64/.test(n)
    ? 'aarch64'
    : /x86_64|amd64|x64/.test(n)
      ? 'x86_64'
      : 'unknown';
  if (n.endsWith('.appimage')) return { os: 'linux', kind: 'appimage', arch };
  if (n.endsWith('.deb')) return { os: 'linux', kind: 'deb', arch };
  if (n.endsWith('.dmg')) return { os: 'macos', kind: 'dmg', arch };
  if (n.endsWith('.exe')) return { os: 'windows', kind: 'nsis', arch };
  return null;
}

interface ApiRelease {
  tag_name?: unknown;
  name?: unknown;
  published_at?: unknown;
  prerelease?: unknown;
  draft?: unknown;
  html_url?: unknown;
  body?: unknown;
  assets?: unknown;
}

/**
 * Builds manifest-shaped data from the GitHub releases API response
 * (W-7: before the first release that publishes a manifest). Warns and skips
 * artifacts whose names do not map to a known system.
 */
export function deriveManifest(
  apiReleases: unknown,
  generatedAt = new Date().toISOString(),
  log: (msg: string) => void = (m) => console.warn(`[releases] ${m}`),
): Manifest {
  if (!Array.isArray(apiReleases)) throw new Error('GitHub API response is not a list');
  const releases: Release[] = [];
  for (const raw of apiReleases) {
    if (typeof raw !== 'object' || raw === null) continue;
    const r = raw as ApiRelease;
    if (r.draft === true) continue;
    if (!isStr(r.tag_name) || !isStr(r.published_at)) continue;
    const highlights: string[] = [];
    for (const line of isStr(r.body) ? r.body.split('\n') : []) {
      const bullet = /^[-*]\s+(.+)$/.exec(line.trim());
      if (bullet && bullet[1].trim()) highlights.push(bullet[1].trim().replace(/\s+$/, ''));
      if (highlights.length >= 5) break;
    }
    if (highlights.length === 0) highlights.push(isStr(r.name) && r.name ? r.name : r.tag_name);
    const assets: Asset[] = [];
    for (const a of Array.isArray(r.assets) ? r.assets : []) {
      if (typeof a !== 'object' || a === null) continue;
      const aa = a as Record<string, unknown>;
      if (!isStr(aa.name) || !isHttpUrl(aa.browser_download_url)) continue;
      const mapped = assetKindFromName(aa.name);
      if (!mapped) {
        log(`skipping asset with unknown kind: ${aa.name}`);
        continue;
      }
      assets.push({
        ...mapped,
        name: aa.name,
        bytes: typeof aa.size === 'number' && aa.size >= 0 ? aa.size : 0,
        sha256: null,
        url: aa.browser_download_url,
        mirrors: [],
      });
    }
    releases.push({
      version: r.tag_name.replace(/^v/, ''),
      tag: r.tag_name,
      title: isStr(r.name) && r.name ? r.name : r.tag_name,
      publishedAt: r.published_at,
      prerelease: r.prerelease === true,
      notesUrl: isHttpUrl(r.html_url)
        ? r.html_url
        : `https://github.com/${REPOSITORY}/releases/tag/${r.tag_name}`,
      highlights,
      requirements: {},
      assets,
    });
  }
  if (releases.length === 0) throw new Error('no published releases');
  releases.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return {
    schema: 1,
    repository: REPOSITORY,
    generatedAt,
    latest: releases[0].tag,
    releases,
    source: 'api',
  };
}

function messageOf(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

async function fetchJson(f: FetchLike, url: string): Promise<unknown> {
  const res = await f(url, {
    headers: { accept: 'application/vnd.github+json, application/json' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export interface LoadOptions {
  manifestUrl?: string;
  apiUrl?: string;
  fetchImpl?: FetchLike;
  /** Committed data/releases.fallback.json, imported by the caller. */
  fallback?: unknown;
  log?: (msg: string) => void;
}

/** Loads release data at build time: manifest → GitHub API → committed fallback (W-7). */
export async function loadReleases(opts: LoadOptions = {}): Promise<Manifest> {
  const log = opts.log ?? ((m: string) => console.warn(`[releases] ${m}`));
  const f = opts.fetchImpl ?? fetch;
  try {
    const m = validateManifest(await fetchJson(f, opts.manifestUrl ?? MANIFEST_URL));
    log(`release manifest loaded (${m.releases.length} release(s)), latest ${m.latest}`);
    return m;
  } catch (e) {
    log(`no release manifest (${messageOf(e)}) — deriving from the GitHub API`);
  }
  try {
    const m = deriveManifest(await fetchJson(f, opts.apiUrl ?? GITHUB_API_URL), undefined, log);
    log(`derived ${m.releases.length} release(s) from the GitHub API, latest ${m.latest}`);
    return m;
  } catch (e) {
    log(
      `GitHub API unavailable (${messageOf(e)}) — using the committed fallback data/releases.fallback.json`,
    );
  }
  if (opts.fallback === undefined)
    throw new Error('no release data available and no fallback provided');
  const m = validateManifest(opts.fallback);
  m.source = 'fallback';
  log(`using the committed fallback (${m.releases.length} release(s)), latest ${m.latest}`);
  return m;
}

/** Checks one URL to answer at build time (HEAD, GET fallback for 405/501). */
export async function urlAnswers(
  url: string,
  f: FetchLike = fetch,
  timeoutMs = 10_000,
): Promise<boolean> {
  for (const method of ['HEAD', 'GET'] as const) {
    try {
      const res = await f(url, {
        method,
        redirect: 'follow',
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.status >= 200 && res.status < 400) return true;
      if (method === 'HEAD' && (res.status === 405 || res.status === 501)) continue;
      return false;
    } catch {
      if (method === 'GET') return false;
    }
  }
  return false;
}

/**
 * Checks every asset URL (and mirror URL) to answer at build time; drops
 * failures with a warning so a dead download link never reaches the page.
 */
export async function verifyAssets(
  assets: Asset[],
  f: FetchLike = fetch,
  log: (msg: string) => void = (m) => console.warn(`[releases] ${m}`),
  timeoutMs = 10_000,
): Promise<Asset[]> {
  const kept: Asset[] = [];
  for (const a of assets) {
    if (!(await urlAnswers(a.url, f, timeoutMs))) {
      log(`asset dropped, URL does not answer: ${a.name} (${a.url})`);
      continue;
    }
    const mirrors: string[] = [];
    for (const m of a.mirrors) {
      if (await urlAnswers(m, f, timeoutMs)) mirrors.push(m);
      else log(`mirror dropped, URL does not answer: ${m}`);
    }
    kept.push({ ...a, mirrors });
  }
  return kept;
}

export const OS_LABELS: Record<OSName, string> = {
  linux: 'Linux',
  windows: 'Windows',
  macos: 'macOS',
};

/** Groups assets by target system; every system gets an array (possibly empty). */
export function groupByOS(assets: Asset[]): Record<OSName, Asset[]> {
  const out: Record<OSName, Asset[]> = { linux: [], windows: [], macos: [] };
  for (const a of assets) out[a.os].push(a);
  return out;
}

export function latestRelease(manifest: Manifest): Release {
  return manifest.releases.find((r) => r.tag === manifest.latest) ?? manifest.releases[0];
}

/** Releases sorted newest first (manifest order is kept as a tie-break). */
function newestFirst(manifest: Manifest): Release[] {
  return [...manifest.releases].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** The release just before the latest one, or null when only one is published. */
export function previousRelease(manifest: Manifest): Release | null {
  return newestFirst(manifest).find((r) => r.tag !== manifest.latest) ?? null;
}

/** Download URL of a named asset on a GitHub release (e.g. SHA256SUMS). */
export function releaseAssetUrl(release: Release, name: string): string {
  return `https://github.com/${REPOSITORY}/releases/download/${release.tag}/${name}`;
}

export interface VersionRow {
  release: Release;
  status: 'latest' | 'superseded';
  byOS: Record<OSName, Asset[]>;
  /** Systems with no verified installer for this release (empty = complete). */
  missingOS: OSName[];
}

/**
 * Rows for the previous-versions archive (SITE-VERSIONS-01): every published
 * release, newest first, `latest` taken from the manifest. `verified` maps a
 * release tag to the assets whose URLs answered the build-time check (the
 * manifest's own list when a tag is absent). A release with missing assets is
 * kept and flagged through `missingOS` — the archive never hides a version.
 */
export function versionArchive(
  manifest: Manifest,
  verified: Record<string, Asset[]> = {},
): VersionRow[] {
  return newestFirst(manifest).map((release) => {
    const byOS = groupByOS(verified[release.tag] ?? release.assets);
    const missingOS = (Object.keys(byOS) as OSName[]).filter((os) => byOS[os].length === 0);
    return {
      release,
      status: release.tag === manifest.latest ? 'latest' : 'superseded',
      byOS,
      missingOS,
    };
  });
}

/** 294861304 → "294.9 MB" (decimal MB, as installers are conventionally shown). */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  const mb = bytes / 1_000_000;
  return mb >= 100 ? `${Math.round(mb)} MB` : `${mb.toFixed(1)} MB`;
}

/** "2026-12-09T16:54:20Z" → "9 December 2026" (UTC); pass a locale for the
 * translated pages (the RU site uses "ru-RU" → "9 декабря 2026"). */
export function formatDate(iso: string, locale = 'en-GB'): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  // Russian ends the date with a "г." year marker; drop it so the sentence can
  // end in its own full stop ("…, вышла 12 декабря 2026.").
  return d
    .toLocaleDateString(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    })
    .replace(/\s*г\.$/, '');
}
