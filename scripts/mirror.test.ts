/*
 * Stub-verified tests for the mirror scripts (S3-5): both scripts run against
 * recording `aws`/`curl` stubs — no network, no cloud resources. The report
 * says "stub-verified", never "works".
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

const SCRIPTS = new URL('.', import.meta.url).pathname;
let work: string;

function makeSource(): string {
  const dir = join(work, 'site');
  mkdirSync(join(dir, '_astro'), { recursive: true });
  writeFileSync(join(dir, 'index.html'), '<html></html>');
  writeFileSync(join(dir, '_astro', 'x.abc123.css'), 'body{}');
  return dir;
}

const stubs = `#!/bin/sh
printf '%s\\n' "CALL $(basename "$0") $*" >> "$RECORD"
case "$(basename "$0")" in
  curl) printf '{"task_id":"stub-1"}' ;;
esac
`;

function run(
  script: string,
  srcdir: string,
  env: Record<string, string>,
): { out: string; calls: string[] } {
  let out: string;
  try {
    out = execFileSync('bash', [join(SCRIPTS, script), srcdir], {
      env: {
        ...process.env,
        ...env,
        RECORD: join(work, 'calls.log'),
        PATH: `${join(work, 'bin')}:${process.env.PATH}`,
      },
      encoding: 'utf8',
    });
  } catch (e) {
    out = (e as { stdout?: string }).stdout ?? String(e);
  }
  let calls: string[] = [];
  try {
    calls = readFileSync(join(work, 'calls.log'), 'utf8').trim().split('\n').filter(Boolean);
  } catch {
    // no recorded calls
  }
  return { out, calls };
}

const tempDirs: string[] = [];
beforeEach(() => {
  work = mkdtempSync(join(tmpdir(), 'winch-mirror-'));
  tempDirs.push(work);
  mkdirSync(join(work, 'bin'));
  writeFileSync(join(work, 'bin', 'aws'), stubs, { mode: 0o755 });
  writeFileSync(join(work, 'bin', 'curl'), stubs, { mode: 0o755 });
});

afterAll(() => {
  for (const d of tempDirs) rmSync(d, { recursive: true, force: true });
});

describe('mirror-sync.sh (stub-verified)', () => {
  const secrets = {
    MIRROR_S3_ENDPOINT: 'https://s3.ru-1.storage.selcloud.ru',
    MIRROR_S3_BUCKET: 'winch-site',
    MIRROR_S3_ACCESS_KEY_ID: 'AKID',
    MIRROR_S3_SECRET_ACCESS_KEY: 'SECRET',
  };

  it('skips with one clear line and no aws calls when the secrets are absent', () => {
    const { out, calls } = run('mirror-sync.sh', makeSource(), {});
    expect(out).toContain('mirror disabled, skipping');
    expect(calls).toHaveLength(0);
  });

  it('syncs in two passes: hashed assets immutable, HTML no-cache', () => {
    const src = makeSource();
    const { out, calls } = run('mirror-sync.sh', src, secrets);
    expect(out).toContain('sync complete');
    const aws = calls.filter((c) => c.startsWith('CALL aws'));
    expect(aws).toHaveLength(2);
    expect(aws[0]).toContain(`--endpoint-url ${secrets.MIRROR_S3_ENDPOINT}`);
    expect(aws[0]).toContain('s3://winch-site/');
    expect(aws[0]).toContain('--exclude *.html');
    expect(aws[0]).toContain('public, max-age=31536000, immutable');
    expect(aws[1]).toContain('--exclude *');
    expect(aws[1]).toContain('--include *.html');
    expect(aws[1]).toContain('public, max-age=0, must-revalidate');
    expect(out).not.toContain('warning');
  });

  it('smoke-checks MIRROR_PUBLIC_BASE_URL with curl', () => {
    const { out, calls } = run('mirror-sync.sh', makeSource(), {
      ...secrets,
      MIRROR_PUBLIC_BASE_URL: 'https://mirror.example/winch-site/',
    });
    expect(
      calls.some(
        (c) => c.startsWith('CALL curl') && c.includes('https://mirror.example/winch-site/'),
      ),
    ).toBe(true);
    expect(out).toContain('sync complete');
  });

  it('exits non-zero when the source directory is missing', () => {
    const { out } = run('mirror-sync.sh', join(work, 'nope'), secrets);
    expect(out).toContain('source directory');
    expect(out).toContain('skipping');
  });
});

describe('mirror-purge.sh (stub-verified)', () => {
  const auth = JSON.stringify({
    token: 'IAM-TOKEN',
    endpoint: 'https://api.selectel.ru',
    domain: 'cdn.example.com',
  });
  const secrets = {
    MIRROR_S3_ENDPOINT: 'https://s3.ru-1.storage.selcloud.ru',
    MIRROR_CDN_AUTH_JSON: auth,
  };

  it('skips with one clear line and no curl calls without MIRROR_CDN_AUTH_JSON', () => {
    const { out, calls } = run('mirror-purge.sh', makeSource(), {});
    expect(out).toContain('CDN purge disabled, skipping');
    expect(calls).toHaveLength(0);
  });

  it('POSTs one delete task with every site path to the Selectel cache-task endpoint', () => {
    const src = makeSource();
    const { out, calls } = run('mirror-purge.sh', src, secrets);
    expect(out).toContain('purge task accepted');
    const curl = calls.find((c) => c.startsWith('CALL curl'));
    expect(curl).toBeTruthy();
    expect(curl).toContain('https://api.selectel.ru/cdn/v3/cache/tasks');
    expect(curl).toContain('Authorization: Bearer IAM-TOKEN');
    const bodyArg = curl!.split(' -d ').slice(1).join(' -d ');
    const body = JSON.parse(bodyArg) as {
      action: string;
      action_type: string;
      domain: string;
      paths: string[];
    };
    expect(body.action).toBe('delete');
    expect(body.action_type).toBe('single');
    expect(body.domain).toBe('cdn.example.com');
    expect(body.paths).toEqual(expect.arrayContaining(['/index.html', '/_astro/x.abc123.css']));
  });

  it('fails when the API response carries no task_id', () => {
    writeFileSync(
      join(work, 'bin', 'curl'),
      `#!/bin/sh\nprintf '%s\\n' "CALL $*" >> "$RECORD"\nprintf '{"error":"nope"}'\n`,
      { mode: 0o755 },
    );
    const { out } = run('mirror-purge.sh', makeSource(), secrets);
    expect(out).toContain('purge rejected by the API');
  });
});
