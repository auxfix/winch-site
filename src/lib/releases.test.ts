import { describe, expect, it, vi } from 'vitest';
import fallback from '../../data/releases.fallback.json';
import {
  assetKindFromName,
  deriveManifest,
  formatBytes,
  formatDate,
  groupByOS,
  latestRelease,
  loadReleases,
  previousRelease,
  releaseAssetUrl,
  urlAnswers,
  validateManifest,
  verifyAssets,
  versionArchive,
  type Asset,
  type FetchLike,
  type Manifest,
  type Release,
} from './releases';

const okManifest = {
  schema: 1,
  repository: 'auxfix/winch',
  generatedAt: '2026-12-13T10:00:00Z',
  latest: 'v0.1.0',
  source: 'manifest',
  releases: [
    {
      version: '0.1.0',
      tag: 'v0.1.0',
      title: 'v0.1.0 — first manifest release',
      publishedAt: '2026-12-13T10:00:00Z',
      prerelease: false,
      notesUrl: 'https://github.com/auxfix/winch/releases/tag/v0.1.0',
      highlights: ['First public release'],
      requirements: { linux: 'Any glibc-based Linux' },
      assets: [
        {
          os: 'linux',
          arch: 'x86_64',
          kind: 'appimage',
          name: 'winch_0.1.0_amd64.AppImage',
          bytes: 1000,
          sha256: 'ab'.repeat(32),
          url: 'https://example.com/winch.AppImage',
          mirrors: ['https://mirror.example/winch.AppImage'],
        },
      ],
    },
  ],
} satisfies Manifest;

const jsonResponse = (data: unknown): FetchLike =>
  (async () => ({ ok: true, status: 200, json: async () => data })) as unknown as FetchLike;
const statusResponse = (status: number): FetchLike =>
  (async () => ({ ok: status < 400, status, json: async () => null })) as unknown as FetchLike;

describe('validateManifest', () => {
  it('accepts a schema-1 manifest', () => {
    const m = validateManifest(okManifest);
    expect(m.source).toBe('manifest');
    expect(m.latest).toBe('v0.1.0');
    expect(m.releases[0].assets[0].name).toBe('winch_0.1.0_amd64.AppImage');
  });
  it('rejects an unsupported schema version', () => {
    expect(() => validateManifest({ ...okManifest, schema: 2 })).toThrow(/unsupported schema/);
  });
  it('rejects a bad repository', () => {
    expect(() => validateManifest({ ...okManifest, repository: 'nope' })).toThrow(/repository/);
  });
  it('rejects an empty release list', () => {
    expect(() => validateManifest({ ...okManifest, releases: [] })).toThrow(/releases is empty/);
  });
  it('rejects a bad asset kind', () => {
    const bad = JSON.parse(JSON.stringify(okManifest));
    bad.releases[0].assets[0].kind = 'zip';
    expect(() => validateManifest(bad)).toThrow(/releases\[0\].assets\[0\].kind/);
  });
  it('rejects a non-http asset URL', () => {
    const bad = JSON.parse(JSON.stringify(okManifest));
    bad.releases[0].assets[0].url = 'ftp://x/y';
    expect(() => validateManifest(bad)).toThrow(/releases\[0\].assets\[0\].url/);
  });
});

describe('deriveManifest', () => {
  const apiRelease = {
    tag_name: 'v0.2.0',
    name: 'v0.2.0',
    published_at: '2026-12-20T00:00:00Z',
    prerelease: false,
    draft: false,
    html_url: 'https://github.com/auxfix/winch/releases/tag/v0.2.0',
    body: '# v0.2.0\n\n- Queue with pause and resume\n- VK first-class\n',
    assets: [
      {
        name: 'winch_0.2.0_amd64.AppImage',
        size: 10,
        browser_download_url: 'https://example.com/a.AppImage',
      },
      {
        name: 'winch_0.2.0_x64-setup.exe',
        size: 20,
        browser_download_url: 'https://example.com/a.exe',
      },
      {
        name: 'winch_0.2.0_aarch64.dmg',
        size: 30,
        browser_download_url: 'https://example.com/a.dmg',
      },
      { name: 'SHA256SUMS', size: 5, browser_download_url: 'https://example.com/sums' },
      {
        name: 'winch_0.2.0_arm64.deb',
        size: 15,
        browser_download_url: 'https://example.com/arm.deb',
      },
    ],
  };
  it('maps file names to os/kind/arch and skips unknown kinds with a warning', () => {
    const log = vi.fn();
    const m = deriveManifest([apiRelease], '2026-12-21T00:00:00Z', log);
    expect(m.source).toBe('api');
    expect(m.latest).toBe('v0.2.0');
    expect(m.releases[0].version).toBe('0.2.0');
    expect(m.releases[0].assets.map((a) => [a.os, a.kind, a.arch])).toEqual([
      ['linux', 'appimage', 'x86_64'],
      ['windows', 'nsis', 'x86_64'],
      ['macos', 'dmg', 'aarch64'],
      ['linux', 'deb', 'aarch64'],
    ]);
    expect(m.releases[0].highlights).toEqual(['Queue with pause and resume', 'VK first-class']);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('SHA256SUMS'));
  });
  it('throws when nothing usable is left', () => {
    expect(() => deriveManifest([{ draft: true }, {}])).toThrow(/no published releases/);
  });
  it('sorts newest first and falls back to the title as highlight', () => {
    const m = deriveManifest([
      { tag_name: 'v0.0.9', published_at: '2026-01-01T00:00:00Z', name: 'old one', body: '' },
      apiRelease,
    ]);
    expect(m.releases.map((r) => r.tag)).toEqual(['v0.2.0', 'v0.0.9']);
    expect(m.releases[1].highlights).toEqual(['old one']);
  });
});

describe('loadReleases', () => {
  const apiList = [apiReleaseOf('v0.3.0')];
  function apiReleaseOf(tag: string) {
    return {
      tag_name: tag,
      name: tag,
      published_at: '2026-12-20T00:00:00Z',
      prerelease: false,
      html_url: `https://github.com/auxfix/winch/releases/tag/${tag}`,
      body: '',
      assets: [
        { name: 'winch_amd64.AppImage', size: 1, browser_download_url: 'https://example.com/x' },
      ],
    };
  }
  it('uses the manifest when it fetches and validates', async () => {
    const log = vi.fn();
    const f: FetchLike = async (url) => {
      if (String(url).includes('raw.githubusercontent')) return jsonResponse(okManifest)(url);
      throw new Error('wrong url');
    };
    const m = await loadReleases({ fetchImpl: f, log });
    expect(m.source).toBe('manifest');
    expect(m.latest).toBe('v0.1.0');
  });
  it('falls back to the GitHub API when the manifest is not there yet', async () => {
    const f: FetchLike = async (url) =>
      String(url).includes('api.github.com')
        ? jsonResponse(apiList)(url)
        : statusResponse(404)(url);
    const m = await loadReleases({ fetchImpl: f, fallback: okManifest, log: vi.fn() });
    expect(m.source).toBe('api');
    expect(m.latest).toBe('v0.3.0');
    expect(m.releases[0].assets[0].kind).toBe('appimage');
  });
  it('uses the committed fallback and warns when everything remote fails', async () => {
    const log = vi.fn();
    const m = await loadReleases({
      fetchImpl: statusResponse(500),
      fallback: fallback,
      log,
    });
    expect(m.source).toBe('fallback');
    expect(m.releases.length).toBeGreaterThan(0);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('fallback'));
  });
  it('throws when remote fails and no fallback is provided', async () => {
    await expect(loadReleases({ fetchImpl: statusResponse(500), log: vi.fn() })).rejects.toThrow(
      /no fallback/,
    );
  });
});

describe('verifyAssets', () => {
  const asset = okManifest.releases[0].assets[0];
  it('keeps assets and mirrors whose URLs answer HEAD', async () => {
    const f: FetchLike = (async () => ({ status: 200 })) as unknown as FetchLike;
    const kept = await verifyAssets([asset], f, vi.fn());
    expect(kept).toHaveLength(1);
    expect(kept[0].mirrors).toEqual(asset.mirrors);
  });
  it('falls back to GET when HEAD is not allowed (405)', async () => {
    const methods: string[] = [];
    const f: FetchLike = (async (_url: string, init?: RequestInit) => {
      methods.push(init?.method ?? '');
      return { status: methods[methods.length - 1] === 'HEAD' ? 405 : 200 };
    }) as unknown as FetchLike;
    const bare = { ...asset, mirrors: [] };
    const kept = await verifyAssets([bare], f, vi.fn());
    expect(kept).toHaveLength(1);
    expect(methods).toEqual(['HEAD', 'GET']);
  });
  it('drops assets whose URL answers 404 and warns', async () => {
    const log = vi.fn();
    const kept = await verifyAssets([asset], statusResponse(404), log);
    expect(kept).toHaveLength(0);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('does not answer'));
  });
  it('keeps an asset but drops a dead mirror', async () => {
    const f: FetchLike = async (_url: string, init?: RequestInit) =>
      ({
        status: init?.method === 'HEAD' && String(_url).includes('mirror') ? 404 : 200,
      }) as Response;
    const log = vi.fn();
    const kept = await verifyAssets([asset], f, log);
    expect(kept).toHaveLength(1);
    expect(kept[0].mirrors).toEqual([]);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('mirror dropped'));
  });
});

describe('helpers', () => {
  it('assetKindFromName maps the known kinds and rejects the rest', () => {
    expect(assetKindFromName('winch_0.1.0_amd64.AppImage')).toEqual({
      os: 'linux',
      kind: 'appimage',
      arch: 'x86_64',
    });
    expect(assetKindFromName('winch_x64-setup.exe')).toMatchObject({ os: 'windows', kind: 'nsis' });
    expect(assetKindFromName('SHA256SUMS')).toBeNull();
  });
  it('groupByOS gives every system an array', () => {
    const g = groupByOS(okManifest.releases[0].assets);
    expect(g.linux).toHaveLength(1);
    expect(g.windows).toEqual([]);
    expect(g.macos).toEqual([]);
  });
  it('latestRelease picks the first release', () => {
    expect(latestRelease(validateManifest(okManifest)).tag).toBe('v0.1.0');
  });
  it('formatBytes formats decimal MB', () => {
    expect(formatBytes(294_861_304)).toBe('295 MB');
    expect(formatBytes(0)).toBe('—');
    expect(formatBytes(48_000_000)).toBe('48.0 MB');
    expect(formatBytes(1_000_000_000)).toBe('1000 MB');
  });
  it('formatDate renders a UTC long date', () => {
    expect(formatDate('2026-12-09T16:54:20Z')).toBe('9 December 2026');
  });
  it('formatDate renders Russian without the trailing "г." marker', () => {
    // "…2026 г." would double the full stop inside a sentence.
    expect(formatDate('2026-12-12T16:20:20Z', 'ru-RU')).toBe('12 декабря 2026');
  });
});

describe('committed fallback', () => {
  it('validates against schema 1 so the site can always build', () => {
    const m = validateManifest(fallback);
    expect(m.releases.length).toBeGreaterThan(0);
    expect(m.latest).toBe(m.releases[0].tag);
    for (const r of m.releases) {
      for (const a of r.assets) {
        expect(a.url).toMatch(/^https:/);
        expect(a.bytes).toBeGreaterThan(0);
      }
    }
  });
});

describe('previous-versions archive (SITE-VERSIONS-01)', () => {
  const asset = (os: Asset['os'], name: string): Asset => ({
    os,
    arch: os === 'macos' ? 'aarch64' : 'x86_64',
    kind: os === 'linux' ? 'appimage' : os === 'windows' ? 'nsis' : 'dmg',
    name,
    bytes: 1_000_000,
    sha256: 'ab'.repeat(32),
    url: `https://example.com/${name}`,
    mirrors: [],
  });
  const release = (tag: string, publishedAt: string, assets: Asset[]): Release => ({
    version: tag.replace(/^v/, ''),
    tag,
    title: tag,
    publishedAt,
    prerelease: false,
    notesUrl: `https://github.com/auxfix/winch/releases/tag/${tag}`,
    highlights: [],
    requirements: {},
    assets,
  });
  const manifest = (releases: Release[], latest: string): Manifest => ({
    schema: 1,
    repository: 'auxfix/winch',
    generatedAt: '2026-12-22T00:00:00Z',
    latest,
    releases,
    source: 'manifest',
  });
  const full = (tag: string) => [
    asset('linux', `Winch_${tag}_amd64.AppImage`),
    asset('windows', `Winch_${tag}_x64-setup.exe`),
    asset('macos', `Winch_${tag}_universal.dmg`),
  ];

  it('lists every release newest first with latest/superseded status from manifest.latest', () => {
    const m = manifest(
      [
        release('v0.1.1', '2026-12-14T00:00:00Z', full('0.1.1')),
        release('v0.1.2', '2026-12-15T00:00:00Z', full('0.1.2')),
        release('v0.1.0', '2026-12-13T00:00:00Z', full('0.1.0')),
      ],
      'v0.1.2',
    );
    const rows = versionArchive(m);
    expect(rows.map((r) => r.release.tag)).toEqual(['v0.1.2', 'v0.1.1', 'v0.1.0']);
    expect(rows.map((r) => r.status)).toEqual(['latest', 'superseded', 'superseded']);
    expect(rows.every((r) => r.missingOS.length === 0)).toBe(true);
    expect(rows[0].byOS.linux.map((a) => a.name)).toEqual(['Winch_0.1.2_amd64.AppImage']);
  });

  it('keeps a release with missing assets and flags the missing systems', () => {
    const m = manifest(
      [
        release('v0.1.1', '2026-12-14T00:00:00Z', [asset('linux', 'Winch_0.1.1_amd64.AppImage')]),
        release('v0.1.0', '2026-12-13T00:00:00Z', []),
      ],
      'v0.1.1',
    );
    const rows = versionArchive(m);
    expect(rows.map((r) => r.release.tag)).toEqual(['v0.1.1', 'v0.1.0']);
    expect(rows[0].missingOS).toEqual(['windows', 'macos']);
    expect(rows[0].byOS.linux).toHaveLength(1);
    expect(rows[1].missingOS).toEqual(['linux', 'windows', 'macos']);
    expect(rows[1].byOS).toEqual({ linux: [], windows: [], macos: [] });
  });

  it('uses build-time verified assets when given and treats an empty list as none answering', () => {
    const m = manifest(
      [
        release('v0.1.1', '2026-12-14T00:00:00Z', full('0.1.1')),
        release('v0.1.0', '2026-12-13T00:00:00Z', full('0.1.0')),
      ],
      'v0.1.1',
    );
    const rows = versionArchive(m, {
      'v0.1.1': [asset('linux', 'Winch_0.1.1_amd64.AppImage')],
      'v0.1.0': [],
    });
    expect(rows[0].missingOS).toEqual(['windows', 'macos']);
    expect(rows[1].missingOS).toEqual(['linux', 'windows', 'macos']);
  });

  it('previousRelease returns the release before latest, or null with one release', () => {
    const two = manifest(
      [
        release('v0.1.1', '2026-12-14T00:00:00Z', full('0.1.1')),
        release('v0.1.0', '2026-12-13T00:00:00Z', full('0.1.0')),
      ],
      'v0.1.1',
    );
    expect(previousRelease(two)?.tag).toBe('v0.1.0');
    const one = manifest([release('v0.1.1', '2026-12-14T00:00:00Z', full('0.1.1'))], 'v0.1.1');
    expect(previousRelease(one)).toBeNull();
  });

  it('releaseAssetUrl builds the GitHub download URL for a release asset', () => {
    const r = release('v0.1.4', '2026-12-17T00:00:00Z', []);
    expect(releaseAssetUrl(r, 'SHA256SUMS')).toBe(
      'https://github.com/auxfix/winch/releases/download/v0.1.4/SHA256SUMS',
    );
  });

  it('urlAnswers accepts HEAD, falls back to GET on 405 and rejects 404', async () => {
    const methods: string[] = [];
    const ok: FetchLike = (async (_url: string, init?: RequestInit) => {
      methods.push(init?.method ?? '');
      return { status: 200 };
    }) as unknown as FetchLike;
    expect(await urlAnswers('https://example.com/a', ok)).toBe(true);
    expect(methods).toEqual(['HEAD']);

    const fallbackMethods: string[] = [];
    const head405: FetchLike = (async (_url: string, init?: RequestInit) => {
      fallbackMethods.push(init?.method ?? '');
      return { status: init?.method === 'HEAD' ? 405 : 200 };
    }) as unknown as FetchLike;
    expect(await urlAnswers('https://example.com/a', head405)).toBe(true);
    expect(fallbackMethods).toEqual(['HEAD', 'GET']);

    expect(await urlAnswers('https://example.com/a', statusResponse(404))).toBe(false);
  });
});
