# Repository setup (W-12)

Three settings, applied once by the repository owner (Settings → General for
the first two, Settings → Pages for the third):

1. **Description**: `Landing site for Winch — https://auxfix.github.io/winch-site/`
2. **Topics** (lowercase, comma/newline separated):
   `yt-dlp`, `downloader`, `landing-page`, `github-pages`, `astro`
3. **Pages**: Build and deployment → Source = **GitHub Actions**.
   (`.github/workflows/deploy.yml` then publishes on every push to `main`,
   on demand, hourly, and on `repository_dispatch`.)
