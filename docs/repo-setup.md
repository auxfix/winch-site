# Repository setup (W-12)

Three settings, applied once by the repository owner (Settings → General for
the first two, Settings → Pages for the third):

1. **Description**: `Landing site for Winch — https://auxfix.github.io/winch-site/`
2. **Topics** (lowercase, comma/newline separated):
   `yt-dlp`, `downloader`, `landing-page`, `github-pages`, `astro`
3. **Pages**: Build and deployment → Source = **GitHub Actions**.
   (`.github/workflows/deploy.yml` then publishes on every push to `main`,
   on demand, hourly, and on `repository_dispatch`.)
4. **Live data for the development-status page (optional).** The default
   Actions token cannot read project-board fields. For `/planning/` to show
   live status on every deploy, create a classic personal access token with
   the single scope `read:project`
   (https://github.com/settings/tokens) and store it as the repository
   secret `PLANNING_TOKEN` (Settings → Secrets and variables → Actions, or
   `gh secret set PLANNING_TOKEN --repo auxfix/winch-site`, which prompts
   for the value). Without it the page shows the committed
   `data/planning-snapshot.json` and says so. Tokens expire: renew it
   before the date on the token's page, or the page silently stays on the
   snapshot.
