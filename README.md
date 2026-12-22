# winch-site

Landing page for **Winch** (https://github.com/auxfix/winch) — a desktop
downloader for YouTube, Instagram, VK and Rutube, powered by yt-dlp.

Static site; its own CI; deploys to GitHub Pages. Built from the release
manifest that the app repository publishes.

## What it is

- Astro, static output, zero client-side framework code. The only JavaScript
  on the home page is a tiny inline script that picks the primary Download
  button per visitor system.
- Every version number, file name, size, checksum and date on the site comes
  from release data resolved at **build** time (never typed into a page):
  1. the app repo's manifest `https://raw.githubusercontent.com/auxfix/winch/releases/latest.json`
     (schema 1, validated);
  2. if it is not published yet, the public GitHub releases API (unauthenticated)
     is queried at build time and the same shape is derived;
  3. if even that fails, the committed `data/releases.fallback.json` is used
     and the build prints a warning.
- Every download link is checked to answer while the site is built (HEAD with
  a GET fallback); links that do not answer are dropped with a warning.
- No analytics, no cookies, no trackers, no webfonts, no API calls at runtime.
  Dark and light follow the system.
- A separate legal page (`/legal/`, `/ru/legal/`) holds the plain-language
  legal information, FAQ and dependency licences, linked from the footer and
  kept apart from the marketing home page.
- The previous-versions archive (`/versions/`, `/ru/versions/`) lists every
  published release with its installers, checksums and notes so a regression
  always has a way back; the home page links it and names the previous release.

## Build and check locally

```bash
npm ci                 # install (Google Chrome is used by a11y/Lighthouse)
npm run build          # astro build → dist/
npm test               # vitest: manifest loader unit tests
npm run typecheck      # astro check
npm run format:check   # prettier
npm run check:links    # internal links incl. #fragments
npm run check:html     # html-validate on dist/
npm run check:a11y     # pa11y-ci (WCAG 2.2 AA), serves dist/ itself
npm run lighthouse     # Lighthouse CI on the home page
```

`data/releases.fallback.json` is regenerated from the GitHub API with
`npm run sync:fallback` (needs network) and committed.

## Secrets the deploy can use

The deploy workflow (`.github/workflows/deploy.yml`) works with **zero
secrets**: it builds, publishes to GitHub Pages and runs the post-deploy
check. Everything below is optional and only enables the S3 mirror; nothing
fails when a secret is absent — each step skips with one log line.

| Secret                            | Required for              | Where to get it                                                                                                                                                                                                                    |
| --------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MIRROR_S3_ENDPOINT`              | mirror sync               | Your S3-compatible storage endpoint, e.g. `https://s3.ru-1.storage.selcloud.ru` (Selectel: control panel → Object storage → endpoints; the pool is part of the host).                                                              |
| `MIRROR_S3_BUCKET`                | mirror sync               | The bucket name you created for the site (Selectel: Object storage → Buckets).                                                                                                                                                     |
| `MIRROR_S3_ACCESS_KEY_ID`         | mirror sync               | S3 access key (Selectel: Object storage → Access keys).                                                                                                                                                                            |
| `MIRROR_S3_SECRET_ACCESS_KEY`     | mirror sync               | The matching secret key, shown once when the key is created.                                                                                                                                                                       |
| `MIRROR_PUBLIC_BASE_URL`          | mirror sync (smoke check) | The public URL the bucket is served from, e.g. `https://<bucket>.s3.ru-1.storage.selcloud.ru` or the CDN domain.                                                                                                                   |
| `MIRROR_CDN_AUTH_JSON` (optional) | CDN purge                 | A JSON object for the CDN purge call: `{"token": "<project-scoped IAM token>", "endpoint": "https://api.selectel.ru", "domain": "<cdn-domain>"}`. Selectel: IAM token from the control panel; the CDN domain from CDN → resources. |

Add them in GitHub → Settings → Secrets and variables → Actions, with the
same names in both repos (`auxfix/winch` uses them for artifact uploads).

### Switching the mirror on (five steps)

1. Create the bucket and an access key at your S3 provider; note endpoint,
   bucket, keys and the public URL.
2. Add the six secrets above to **this** repository's Actions secrets.
3. Push to `main` (or run the Deploy workflow by hand) — the sync and purge
   steps activate automatically; check their log lines.
4. Verify `MIRROR_PUBLIC_BASE_URL/winch-site/` answers and looks right.
5. The app repo mirrors release artifacts with the same secret names; links
   enter its manifest only after they are checked to answer (S3-4).

## Repository setup (W-12)

See `docs/repo-setup.md` — the three settings applied once by hand.

## Project planning

Website work is tracked on the shared GitHub project
<https://github.com/users/auxfix/projects/3/> together with the application,
using the same labels and fields (type, area, platform, priority, queue, size,
risk, decision). The programme, execution queues, agent work units and the
decision and risk registers live in the application repository under
`docs/planning/` (`auxfix/winch`). Every planned issue carries a stable
`<!-- winch-work-id: ID -->`; `docs/planning/inventory.json` is the
machine-readable list. Website changes never block an application release
unless the release issue says so.
