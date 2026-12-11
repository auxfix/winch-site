/*
 * Post-deploy check (W-10): fetch the live Pages URL and fail when
 *   - it is not HTTP 200,
 *   - the current version string from the local build is missing on the
 *     live page (i.e. Pages serves a stale build),
 *   - any download link on the live page does not answer.
 */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const LIVE_URL = process.env.LIVE_URL ?? 'https://auxfix.github.io/winch-site/';
const DIST_INDEX = fileURLToPath(new URL('../dist/index.html', import.meta.url));
const TIMEOUT_MS = 20_000;

function fail(why) {
  console.error(`check-live FAILED: ${why}`);
  process.exit(1);
}

async function answers(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, {
        method,
        redirect: 'follow',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.status >= 200 && res.status < 400) {
        if (method === 'GET') await res.body?.cancel().catch(() => {});
        return true;
      }
      if (method === 'HEAD' && (res.status === 405 || res.status === 501)) continue;
      return false;
    } catch {
      if (method === 'GET') return false;
    }
  }
  return false;
}

const live = await fetch(LIVE_URL, { redirect: 'follow' }).catch((e) => {
  fail(`live URL unreachable: ${e}`);
});
if (live.status !== 200) fail(`${LIVE_URL} returned HTTP ${live.status}`);
const liveHtml = await live.text();

const localHtml = await readFile(DIST_INDEX, 'utf8');
const version = /id="dl-version">([^<]+)</.exec(localHtml)?.[1];
if (!version) fail('local dist/index.html has no version string (id="dl-version") — build output?');
if (!liveHtml.includes(version)) fail(`live page does not contain the current version ${version}`);

const links = [
  ...new Set([...liveHtml.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1])),
].filter((u) => u.includes('/releases/download/'));
console.log(
  `check-live: ${LIVE_URL} answered 200; version ${version} present; checking ${links.length} download link(s)…`,
);

const dead = [];
for (const url of links) {
  if (!(await answers(url))) dead.push(url);
  else console.log(`  ok: ${url}`);
}
if (dead.length > 0) fail(`download link(s) do not answer: ${dead.join(', ')}`);
console.log('check-live OK');
