/**
 * i18n for the landing site (W-*, owner request 2026-12-12): English is the
 * default, Russian is the full mirror under /ru/. One dictionary, two
 * languages, same key tree — `i18n.test.ts` fails if the trees drift apart.
 *
 * Strings that embed markup (the install steps, FAQ answers) are HTML and are
 * rendered with set:html, exactly as the pre-i18n pages did. Placeholders in
 * {curly braces} are replaced by the components; "Winch" is written literally
 * — the site is brand-specific and brand.json's name is Winch in every
 * language.
 */

export type Lang = 'en' | 'ru';

export const LANGS: Lang[] = ['en', 'ru'];

/** The counterpart URL of a page: /x/ ↔ /ru/x/. `base` is Astro's BASE_URL
 * ('/winch-site/' in production, '/' in dev) — the /ru segment goes after it,
 * and the directory-style trailing slash is preserved. */
export function counterpart(pathname: string, to: Lang, base = '/'): string {
  const withSlash = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const rel = withSlash.startsWith(base) ? withSlash.slice(base.length) : withSlash;
  const noRu = rel.replace(/^ru\//, '');
  return to === 'ru' ? `${base}ru/${noRu}` : `${base}${noRu}`;
}

export const LANG_NAMES: Record<Lang, string> = { en: 'English', ru: 'Русский' };

/** Replaces {placeholder} tokens; unknown names are left as-is. */
export function fill(s: string, vars: Record<string, string>): string {
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}

/** A counted string in its three Slavic plural forms: one / few (2–4) / many. */
export type PluralForms = [string, string, string];

/** Picks the plural form for a count: 1 → 0, 2–4 (not 12–14) → 1, else 2. */
export function pluralForm(n: number): 0 | 1 | 2 {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 0;
  if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return 1;
  return 2;
}

/**
 * Russian translations of the changelog entries (title + highlights), keyed by
 * release tag. The manifest carries them in English only; a release missing
 * here simply shows the manifest's own text until an entry is added.
 */
export const RELEASES_RU: Record<string, { title: string; highlights: string[] }> = {
  'v0.1.0': {
    title: 'Winch v0.1.0: первый стабильный релиз',
    highlights: [
      'Очередь загрузок: добавляйте много ссылок, ставьте на паузу, продолжайте и повторяйте — очередь не теряется даже после перезапуска программы',
      'Предпросмотр ссылки: название, канал и превью видны ещё до скачивания',
      'YouTube, Instagram, VK и Rutube распознаются по ссылке, а ошибки объясняются по-человечески — с подсказкой, что делать',
      'История с поиском: открывайте файл, показывайте его в папке, скачивайте заново или отправляйте в корзину',
      'Шесть готовых пресетов, шаблоны имён файлов, поддержка прокси — и сразу для Linux, Windows и macOS',
    ],
  },
  'v0.1.2': {
    title: 'Winch v0.1.2: чиним обложки, имена файлов и зависания',
    highlights: [
      'Ссылки YouTube снова получают настоящее название и обложку, даже если анонимная проверка метаданных упирается в бот-защиту',
      'Скачанные файлы опять называются по названию ролика, а не по адресу ссылки',
      'Зависшая проверка метаданных больше не подвешивает приложение: сбор вывода ограничен по времени, а предпросмотр сам отменяется через 30 секунд с понятным сообщением',
      'Новые скриншоты в компактном окне 960×700 и автоматическая проверка свежести документации в CI',
    ],
  },
  'v0.1.4': {
    title:
      'Winch v0.1.4: русский интерфейс, окно «О программе», обновления и превью из буфера обмена',
    highlights: [
      'Интерфейс теперь на русском и английском: язык переключается сразу в разделе «Настройки → Интерфейс» или следует системному',
      'Окно «О Winch» с версией программы, строкой «Работает на yt-dlp», ссылками на сайт, Issues, релизы и сторонние лицензии и нейтральным дисклеймером',
      'Кнопка «Проверить обновления» читает манифест релизов только по нажатию и открывает страницу загрузки',
      'Необязательный наблюдатель буфера обмена (по умолчанию выключен) предлагает превью скопированной ссылки — сама загрузка не начинается',
    ],
  },
  'v0.1.3': {
    title: 'Winch v0.1.3: порядок в именах файлов и правовая информация',
    highlights: [
      'Загрузки из одного профиля Instagram больше не перезаписывают друг друга: файлы с одинаковым названием получают номера (1), (2) — как в Chrome — прямо в папке платформы',
      'Правовая информация живёт отдельно от маркетинга: LEGAL.md и LEGAL_CHANGELOG.md в репозитории и отдельные страницы /legal/ на английском и русском на сайте',
      'Формулировки в README и ответах на вопросы стали нейтральными, появились таблица лицензий зависимостей, шаблон ответа на претензию и журнал изменений правовых текстов',
      'Проверка доступности теперь охватывает обе правовые страницы (8 адресов); набор тестов прежний: cargo 287, vitest 160 и 42 теста сайта',
    ],
  },
  'v0.1.1': {
    title: 'Winch v0.1.1: исправляем то, что нашлось на ручном тестировании',
    highlights: [
      'Видео теперь скачивается в выбранном качестве: к лучшей видеодорожке до 1080p подключается отдельная аудиодорожка, а не случайный низкокачественный поток',
      'Куки больше не используются по умолчанию — Chrome открывается только тогда, когда вы сами выбрали его в настройках',
      'Новые ссылки встают в начало очереди, чтобы свежие загрузки были на виду, а у строк очереди появились обложки',
      'В истории на Windows заработала кнопка «Подробнее» с техническими деталями, а пустые консольные окна больше не мелькают при каждой загрузке',
      'Интерфейс стал чуть крупнее и тянется по ширине окна: ничего не сдвигается при наведении, значок темы по центру, а файлы на Windows по умолчанию сохраняются в папку «Видео»',
    ],
  },
};

export interface Strings {
  skip: string;
  langSwitchLabel: string;
  nav: {
    aria: string;
    download: string;
    faq: string;
    cookiesGuide: string;
    licences: string;
    source: string;
  };
  footer: {
    licence: string;
    thirdParty: string;
    legal: string;
    versions: string;
    source: string;
    siteSource: string;
    issues: string;
    /** Mirrors brand.json's disclaimer/attribution (EN kept in sync by test). */
    disclaimer: string;
    attribution: string;
  };
  home: {
    meta: { title: string; description: string };
    /** Mirrors brand.json's tagline/oneLiner (EN kept in sync by test). */
    heroTagline: string;
    heroOneLiner: string;
    downloadBtn: string;
    allDownloads: string;
    freeLine: string;
    heroAlt: string;
    downloadsTitle: string;
    downloadsLede: string;
    filesBadge: PluralForms;
    requirements: string;
    requirementsFor: Record<'linux' | 'windows' | 'macos', string>;
    install: Record<'linux' | 'windows' | 'macos', string[]>;
    noBuildYet: string;
    tableCaption: string;
    thFile: string;
    thSize: string;
    thSha: string;
    thMirror: string;
    notPublishedYet: string;
    mirrorLink: string;
    noMirror: string;
    checksumNotice: string;
    featuresTitle: string;
    featuresLede: string;
    otherPlatforms: string;
    card1: { title: string; body: string; alt: string };
    card2: { title: string; body: string };
    card3: { title: string; body: string; alt: string };
    cookiesTitle: string;
    cookiesLede: string;
    cookiesBtn: string;
    cookiesNotice: string;
    faqTitle: string;
    faq: [string, string][];
    changelogTitle: string;
    changelogLede: PluralForms;
    preRelease: string;
    notesOnGithub: string;
    downloadForPrefix: string;
    archiveLine: string;
    archiveLineFirst: string;
  };
  cookies: {
    meta: { title: string; description: string };
    badge: string;
    h1: string;
    oneLiner: string;
    toc: string[];
    howTitle: string;
    browsers: [string, string[]][];
    chromeNotice: string;
    incognitoNotice: string;
    sectionBody: string;
    /** `row` is the label in the app's (English) Authorization list. */
    sections: { id: string; platform: string; row: string; needsCookies: string; extra?: string }[];
  };
  licences: {
    meta: { title: string; description: string };
    badge: string;
    h1: string;
    oneLiner: string;
    mitTitle: string;
    mitLede: string;
    thirdTitle: string;
    thirdCaption: string;
    thComponent: string;
    thSource: string;
    thLicence: string;
    rows: [string, string, string, string][];
    notice: string;
  };
  legal: {
    meta: { title: string; description: string };
    badge: string;
    h1: string;
    oneLiner: string;
    aboutTitle: string;
    about: string[];
    purposeTitle: string;
    purpose: string;
    noServerTitle: string;
    noServer: string;
    termsTitle: string;
    terms: string;
    faqTitle: string;
    faq: [string, string][];
    platformsTitle: string;
    platforms: string[];
    licencesTitle: string;
    licencesLede: string;
    thComponent: string;
    thRepository: string;
    thLicence: string;
    thRequirements: string;
    /** [component, link label, link URL, licence type, requirements] */
    rows: [string, string, string, string, string][];
    licencesNotice: string;
    changesTitle: string;
    changesBody: string;
  };
  versions: {
    meta: { title: string; description: string };
    badge: string;
    h1: string;
    oneLiner: string;
    latest: string;
    superseded: string;
    prerelease: string;
    releasedOn: string;
    installersTitle: string;
    noBuild: string;
    incomplete: string;
    noInstallers: string;
    notes: string;
    checksums: string;
    regressionTitle: string;
    regressionBody: string[];
    regressionWhich: string;
  };
}

const en: Strings = {
  skip: 'Skip to content',
  langSwitchLabel: 'Language',
  nav: {
    aria: 'Site',
    download: 'Download',
    faq: 'FAQ',
    cookiesGuide: 'Cookies guide',
    licences: 'Licences',
    source: 'Source',
  },
  footer: {
    licence: 'Licence (MIT)',
    thirdParty: 'Third-party licences',
    legal: 'Legal information',
    versions: 'All versions',
    source: 'Source',
    siteSource: "This site's source",
    issues: 'Issue tracker',
    disclaimer: 'Not affiliated with or endorsed by YouTube, Instagram, Meta, VK or Rutube.',
    attribution: 'Powered by yt-dlp',
  },
  home: {
    meta: {
      title: 'Winch — Pull videos in. Keep them.',
      description:
        'A small desktop GUI around yt-dlp: paste a link from YouTube, Instagram, VK, Rutube or any other supported site, get the mp3 or video on your disk.',
    },
    heroTagline: 'Pull videos in. Keep them.',
    heroOneLiner:
      'A desktop downloader for YouTube, Instagram, VK and Rutube — and every other site yt-dlp supports. One link in, a file on your disk.',
    downloadBtn: 'Download',
    allDownloads: 'All downloads',
    freeLine:
      'Free · MIT licence · Windows, macOS and Linux · <code id="dl-version">{version}</code> is the latest release',
    heroAlt: 'The Winch download tab: a URL field, a format picker and a download button.',
    downloadsTitle: 'Downloads',
    downloadsLede:
      'Version <strong>{version}</strong>, published {date}. Sizes and checksums come straight from the release manifest; every link on this page was checked while the site was built. The release notes live on <a href="{notes}">GitHub</a>.',
    filesBadge: ['{n} file', '{n} files', '{n} files'],
    requirements: 'Requirements: {req}',
    requirementsFor: {
      linux: '64-bit glibc-based Linux (Debian/Ubuntu, Fedora, Arch …)',
      windows: '64-bit Windows 10 or later',
      macos: 'macOS 12 or later (Apple Silicon and Intel)',
    },
    install: {
      linux: [
        'AppImage: make it executable — <code>chmod +x winch_*.AppImage</code> — then run it by double-click or from the terminal. No installation needed.',
        '.deb (Debian/Ubuntu and derivatives): <code>sudo apt install ./winch_*.deb</code>',
      ],
      windows: [
        'Run the installer and follow the wizard.',
        'Windows SmartScreen shows "Windows protected your PC" for unsigned builds: choose <strong>More info → Run anyway</strong>.',
      ],
      macos: [
        'Open the .dmg and drag Winch to Applications.',
        'First launch: right-click the app → <strong>Open</strong> → Open (unsigned build).',
        'If Gatekeeper still refuses: <code>xattr -cr /Applications/Winch.app</code> and open the app again.',
      ],
    },
    noBuildYet:
      'No {os} build in {version} yet — see the <a href="{notes}">release page</a> for what was published.',
    tableCaption: '{os} files for Winch {version}',
    thFile: 'File',
    thSize: 'Size',
    thSha: 'SHA-256',
    thMirror: 'Mirror',
    notPublishedYet: 'not published yet',
    mirrorLink: 'mirror',
    noMirror: 'no mirror for this release',
    checksumNotice:
      "SHA-256 checksums appear here from the first release that publishes the download manifest (v0.1.0 on). Until then, GitHub's release page is the source of truth.",
    featuresTitle: 'Features and platforms',
    featuresLede:
      'Winch is a desktop app around <a href="https://github.com/yt-dlp/yt-dlp">yt-dlp</a>: paste a link, pick a format, get a file. Nothing to configure, nothing to install — the engine ships inside the app. The interface speaks English and Russian.',
    otherPlatforms: 'Everything else yt-dlp supports',
    card1: {
      title: 'Paste a link, get a file',
      body: 'Audio as mp3 or full video up to 1080p, named the way you want and placed in the folder you choose. A queue keeps bigger batches moving.',
      alt: 'The history tab listing previously downloaded videos.',
    },
    card2: {
      title: 'Platform support',
      body: 'Winch recognises links from YouTube, Instagram, VK and Rutube: preview, formats, per-platform hints and clear error messages. Every other site yt-dlp supports works too.',
    },
    card3: {
      title: 'Private content with cookies',
      body: 'For platforms that only serve logged-in users, hand Winch a cookies.txt exported from your browser — Chrome, Firefox and Edge. The path is stored locally; the file never leaves your machine.',
      alt: 'The settings tab open on the interface section: theme, language, clipboard watcher, update check and engine.',
    },
    cookiesTitle: 'How to get cookies',
    cookiesLede:
      'Some platforms (Instagram is the usual one) only show posts to a logged-in visitor. Export a <code>cookies.txt</code> from your browser, point Winch at it once, and downloads work as you. It takes about two minutes.',
    cookiesBtn: 'Open the cookies guide',
    cookiesNotice:
      'Treat cookies.txt like a password: anyone holding it can use your session. Export it into a private folder and never share the file.',
    faqTitle: 'FAQ',
    faq: [
      [
        'Is Winch free?',
        'Yes. Winch is free and open source under the MIT licence — no ads, no accounts, nothing to pay for. It stands on <a href="https://github.com/yt-dlp/yt-dlp">yt-dlp</a>, itself free software.',
      ],
      [
        'Why does Instagram ask for cookies?',
        'Instagram only serves posts to someone who is logged in. Winch does not have an account of its own, so it borrows your session: you export a cookies.txt from your browser once, and downloads then look like your own visits. The cookies guide shows how, step by step.',
      ],
      [
        'Can Winch download DRM-protected or paid content?',
        'No. Winch downloads only content your browser can already display for you as a signed-in user — nothing more. Content protected by DRM or requiring a subscription you do not have cannot be downloaded, by design.',
      ],
      [
        'Is anything collected or sent anywhere?',
        'No. Winch has no telemetry, no analytics and no update phone-home. The only network traffic is to the site you are downloading from (and nowhere else).',
      ],
    ],
    changelogTitle: 'Changelog',
    changelogLede: [
      'The latest release, straight from the release manifest.',
      'The last {n} releases, straight from the release manifest.',
      'The last {n} releases, straight from the release manifest.',
    ],
    preRelease: 'pre-release',
    notesOnGithub: 'Release notes on GitHub',
    downloadForPrefix: 'Download for',
    archiveLine:
      'Every published version stays downloadable in the <a href="{archive}">versions archive</a>; the previous release is <strong>{version}</strong> ({date}).',
    archiveLineFirst:
      'Every published version stays downloadable in the <a href="{archive}">versions archive</a>.',
  },
  cookies: {
    meta: {
      title: 'Cookies guide — Winch',
      description:
        'How to export a cookies.txt for Winch from Chrome, Firefox and Edge — per platform: YouTube, Instagram, VK, Rutube and everything else.',
    },
    badge: 'Guide',
    h1: 'Cookies for logged-in downloads',
    oneLiner:
      'Some platforms only show content to a logged-in visitor. Winch never asks for your password — you hand it a <code>cookies.txt</code> exported from your own browser, and downloads then look like your own visits.',
    toc: ['YouTube', 'Instagram', 'VK', 'Rutube', 'Other sites'],
    howTitle: 'Exporting cookies.txt: Chrome, Firefox, Edge',
    browsers: [
      [
        'Chrome (and any Chromium browser)',
        [
          'Install an extension that exports Netscape-format cookies, for example "Get cookies.txt LOCALLY" from the Chrome Web Store.',
          'Open the platform in a tab where you are logged in.',
          'Click the extension and export the cookies for this site only.',
          'Save the file somewhere private, for example ~/.config/winch/cookies.txt (Windows: %APPDATA%\\winch\\cookies.txt).',
        ],
      ],
      [
        'Firefox',
        [
          'Install the "cookies.txt" add-on from addons.mozilla.org.',
          'Open the platform while logged in and click the add-on\u2019s toolbar button.',
          'Export in Netscape format and save it to a private folder.',
        ],
      ],
      [
        'Edge',
        [
          'Edge uses the same extension store as Chrome: install "Get cookies.txt LOCALLY" from the Microsoft Edge Add-ons store.',
          'Open the platform while logged in and export the cookies for this site.',
          'Save the file somewhere private.',
        ],
      ],
    ],
    chromeNotice:
      'In Chrome, point the app at the exported file (Settings → authorization) — the newer <code>--cookies-from-browser chrome</code> route can fail while Chrome is running on Windows, because Chrome locks its cookie database while the browser is open. Close Chrome first, or use the exported file.',
    incognitoNotice:
      'Incognito and private windows: extensions usually do not run there (Chrome and Edge need "Allow in Incognito" per extension), and their cookies disappear the moment the window closes — export before you close it, or use a normal window.',
    sectionBody:
      'Export a cookies.txt from the browser you actually use the platform with (see <a href="#how">the steps above</a>), then choose it in Winch: <strong>Settings → Authorization → {platform}</strong>. One file is enough; re-export it when the session expires.',
    sections: [
      {
        id: 'youtube',
        row: 'YouTube',
        platform: 'YouTube',
        needsCookies:
          'Public videos and playlists need no cookies at all. Members-only or age-restricted videos do.',
        extra:
          'If yt-dlp reports "Sign in to confirm you are not a bot", a cookies.txt from a normal browsing session usually fixes it.',
      },
      {
        id: 'instagram',
        row: 'Instagram',
        platform: 'Instagram',
        needsCookies:
          'Instagram only serves posts to a logged-in visitor, so a cookies.txt is required for almost everything.',
        extra:
          'Export cookies while logged in to the account that can see the posts you want. If you use two-factor login often, do the export right after a fresh login.',
      },
      {
        id: 'vk',
        row: 'VK',
        platform: 'VK',
        needsCookies:
          'Public clips often work without cookies; private or age-gated ones need a logged-in cookies.txt.',
      },
      {
        id: 'rutube',
        row: 'Rutube',
        platform: 'Rutube',
        needsCookies:
          'Most Rutube content is public. A cookies.txt helps when a video is restricted or the site asks you to sign in.',
      },
      {
        id: 'other',
        row: 'Other site',
        platform: 'Other sites',
        needsCookies:
          'Winch downloads from every site yt-dlp supports; the same recipe applies wherever a site needs a login.',
        extra:
          'Supported-sites list: the yt-dlp project keeps the authoritative list at github.com/yt-dlp/yt-dlp/blob/master/supportedsites.md.',
      },
    ],
  },
  licences: {
    meta: {
      title: 'Licences — Winch',
      description:
        'Winch is MIT-licensed free software; the bundled yt-dlp, FFmpeg and deno binaries carry their own licences. Full texts and source-availability notes.',
    },
    badge: 'Licences',
    h1: 'Licences',
    oneLiner:
      'Winch is free software under the MIT licence. It runs yt-dlp and bundled FFmpeg builds as separate processes — those carry their own licences, listed below.',
    mitTitle: 'Winch — MIT licence',
    mitLede:
      "The same text ships with the app and lives in the repository's <code>LICENSE</code> file.",
    thirdTitle: 'Third-party licences',
    thirdCaption: 'Components bundled with Winch and their licences',
    thComponent: 'Component',
    thSource: 'Source',
    thLicence: 'Licence',
    rows: [
      [
        'yt-dlp (nightly builds)',
        'github.com/yt-dlp/yt-dlp-nightly-builds',
        'https://github.com/yt-dlp/yt-dlp-nightly-builds',
        'Unlicense — yt-dlp is dedicated to the public domain.',
      ],
      [
        'FFmpeg / ffprobe (bundled builds)',
        'FFmpeg — GPL-3.0-or-later',
        'https://github.com/FFmpeg/FFmpeg',
        'Built with --enable-gpl --enable-version3, run as a separate process; ffplay is not shipped. The complete corresponding source is the FFmpeg git tree at the revision each build was produced from — see the build repos (yt-dlp/FFmpeg-Builds for Linux and Windows; ffmpeg.martin-riedl.de for macOS). The GPL applies to the FFmpeg binaries, not to Winch itself.',
      ],
      [
        'deno',
        'github.com/denoland/deno',
        'https://github.com/denoland/deno',
        'MIT — © 2018–2026 the Deno authors. A JS runtime required by yt-dlp\u2019s YouTube challenge solver.',
      ],
    ],
    notice:
      'The complete third-party notice file, including checksum sources and installer scaffolding, ships in the app repository: <a href="https://github.com/auxfix/winch/blob/main/THIRD-PARTY-LICENSES.md">THIRD-PARTY-LICENSES.md</a>.',
  },
  legal: {
    meta: {
      title: 'Legal information — Winch',
      description:
        'How Winch is intended to be used: personal non-commercial purpose, responsibility for copyright and platform rules, no server side, no logs and dependency licences.',
    },
    badge: 'Legal information',
    h1: 'Legal information',
    oneLiner:
      'Plain-language terms of use, responsibility and licensing for the Winch desktop application.',
    aboutTitle: 'About Winch',
    about: [
      'Winch is a desktop application that provides support for downloading media content from popular video platforms and social networks. Paste a link, choose audio or video, and save the file to a folder on your computer.',
      'The app is fully client-side: it runs on your machine and has no server side. Winch uses the open-source yt-dlp engine and bundled media tools to process links locally, shows a preview before downloading, and keeps a queue and history on your device.',
      'Winch is intended for personal, non-commercial use. It is available for Linux, Windows and macOS.',
    ],
    purposeTitle: 'Purpose and responsibility',
    purpose:
      'Winch is intended for personal, non-commercial use only. You are responsible for how you use the app and for complying with copyright law and the rules of the platforms you download from. The developer does not control, host, review or store the content you download, and does not operate any server that receives your links or files. Download only content you have the right to use, and respect the terms of service of each platform. The app is provided as is, without warranties or guarantees regarding downloaded material.',
    noServerTitle: 'No server side, no logs',
    noServer:
      'Winch is a fully client-side application: all operations are performed locally on your device. It has no server side, does not collect usage data or personal information, and does not keep logs of your downloads or links. Your files and history stay on your computer.',
    termsTitle: 'Platform terms and copyright',
    terms:
      'Downloading content may conflict with the terms of use of some platforms. You are responsible for checking and following each platform’s user agreement, as well as applicable copyright law. Use Winch only for content you are allowed to download and do not redistribute material you do not own.',
    faqTitle: 'FAQ',
    faq: [
      [
        'What is the application for?',
        'Winch is for personal, non-commercial use: it helps you save media content from supported platforms to your own computer.',
      ],
      [
        'Does the application store downloaded files or logs?',
        'No. Winch is a fully client-side application: everything is processed locally on your device, it has no server, and it does not collect or store your downloaded files or logs remotely.',
      ],
      [
        'What should I do if content is protected by copyright?',
        'Do not distribute it and do not use it for commercial purposes. Keep it for personal use only and follow the platform’s terms and copyright law.',
      ],
    ],
    platformsTitle: 'How platform names are used',
    platforms: [
      'Platform names appear on this site only as technical information — to show which links the application can process. They are not advertising, recommendations or endorsements, and no marketing epithets are attached to them.',
      'This also reflects Russian legal specifics: we avoid wording that could be perceived as advertising or promoting organisations banned in Russia, and mention a platform only where the functionality requires it, in neutral technical context. We do not promise access to content contrary to platform rules or paid features.',
    ],
    licencesTitle: 'Dependency licences',
    licencesLede:
      'The Winch source code is open on GitHub at <a href="https://github.com/auxfix/winch">auxfix/winch</a> under the MIT licence. Every component keeps its own licence: the table lists where its source lives, its licence type and what the licence requires when you redistribute it.',
    thComponent: 'Component',
    thRepository: 'Repository',
    thLicence: 'Licence type',
    thRequirements: 'Licence requirements',
    rows: [
      [
        'Winch',
        'github.com/auxfix/winch',
        'https://github.com/auxfix/winch',
        'MIT',
        'Include the MIT copyright and permission notice in copies or substantial portions of the software.',
      ],
      [
        'yt-dlp',
        'github.com/yt-dlp/yt-dlp',
        'https://github.com/yt-dlp/yt-dlp',
        'Unlicense',
        'Public domain dedication; no attribution required.',
      ],
      [
        'FFmpeg / ffprobe',
        'github.com/FFmpeg/FFmpeg',
        'https://github.com/FFmpeg/FFmpeg',
        'GPL-3.0-or-later',
        'Bundled builds use --enable-gpl --enable-version3. If you redistribute the binaries, provide the corresponding source (FFmpeg at the build revision plus the build scripts listed in THIRD-PARTY-LICENSES.md) under GPL-3.0-or-later; the source is available from the FFmpeg and build repositories and on request under the project’s written offer.',
      ],
      [
        'deno',
        'github.com/denoland/deno',
        'https://github.com/denoland/deno',
        'MIT',
        'Include the MIT copyright and permission notice; the full text is in licenses/deno-MIT.txt.',
      ],
    ],
    licencesNotice:
      'Full texts, bundled build sources and the Rust crate inventory: <a href="https://github.com/auxfix/winch/blob/main/THIRD-PARTY-LICENSES.md">THIRD-PARTY-LICENSES.md</a>. The legal reference and complaint-response template live in <a href="https://github.com/auxfix/winch/blob/main/LEGAL.md">LEGAL.md</a>, and changes are recorded in <a href="https://github.com/auxfix/winch/blob/main/LEGAL_CHANGELOG.md">LEGAL_CHANGELOG.md</a>.',
    changesTitle: 'Changes to legal texts',
    changesBody:
      'Changes are recorded in <a href="https://github.com/auxfix/winch/blob/main/LEGAL_CHANGELOG.md">LEGAL_CHANGELOG.md</a>. Licence texts and bundled-component notices are on the <a href="{licences}">licences page</a>.',
  },
  versions: {
    meta: {
      title: 'All versions — Winch',
      description:
        'Every published Winch release, newest first, with installers for Linux, Windows and macOS, checksums and release notes — so a regression always has a way back.',
    },
    badge: 'Archive',
    h1: 'All versions',
    oneLiner:
      'Every Winch release stays here, newest first. If a newer version misbehaves, reinstall a previous one from this page and tell us what happened.',
    latest: 'Latest',
    superseded: 'Superseded',
    prerelease: 'Pre-release',
    releasedOn: 'Published {date}',
    installersTitle: 'Installers',
    noBuild: 'no verified installer',
    incomplete:
      'Some installers for this release could not be verified when this page was built — the <a href="{notes}">release page on GitHub</a> lists everything that was published.',
    noInstallers:
      'No installer link for this release could be verified when this page was built — see the <a href="{notes}">release page on GitHub</a>.',
    notes: 'Release notes on GitHub',
    checksums: 'SHA256SUMS (checksums)',
    regressionTitle: 'Hit a regression? Go back a version',
    regressionBody: [
      'If a new release breaks something that worked before, install the previous version from the list above: the download links, checksums and notes for every release are right here. Nothing is removed from this page when a newer version comes out.',
      'Then report the regression in the <a href="{issues}">issue tracker</a> — name the version that broke and the version you went back to, and describe what went wrong.',
    ],
    regressionWhich:
      'Which version to reinstall: the newest release above the one that broke, or simply the previous entry in the list. The latest release is marked <strong>Latest</strong>; every other one is <strong>Superseded</strong>.',
  },
};

const ru: Strings = {
  skip: 'Перейти к содержимому',
  langSwitchLabel: 'Язык',
  nav: {
    aria: 'Основная навигация',
    download: 'Скачать',
    faq: 'Вопросы и ответы',
    cookiesGuide: 'Инструкция по cookies',
    licences: 'Лицензии',
    source: 'Исходный код',
  },
  footer: {
    licence: 'Лицензия (MIT)',
    thirdParty: 'Лицензии сторонних компонентов',
    legal: 'Правовая информация',
    versions: 'Все версии',
    source: 'Исходный код',
    siteSource: 'Исходный код сайта',
    issues: 'Сообщить о проблеме',
    disclaimer: 'Проект Winch не связан с YouTube, Instagram, Meta, VK и Rutube и не одобрён ими.',
    attribution: 'Работает на yt-dlp',
  },
  home: {
    meta: {
      title: 'Winch — скачивайте видео и музыку на компьютер',
      description:
        'Бесплатная программа для Windows, macOS и Linux: вставьте ссылку с YouTube, Instagram, VK, Rutube или почти любого другого сайта — и видео или mp3 сохранится на ваш компьютер.',
    },
    heroTagline: 'Скачанное — ваше.',
    heroOneLiner:
      'Winch скачивает видео и музыку с YouTube, Instagram, VK, Rutube и сотен других сайтов. Вставили ссылку — получили файл. Для Windows, macOS и Linux.',
    downloadBtn: 'Скачать',
    allDownloads: 'Все загрузки',
    freeLine:
      'Бесплатно, с открытым исходным кодом · Windows, macOS и Linux · актуальная версия — <code id="dl-version">{version}</code>',
    heroAlt: 'Окно Winch: поле для ссылки, выбор формата и кнопка «Скачать».',
    downloadsTitle: 'Скачать Winch',
    downloadsLede:
      'Текущая версия — <strong>{version}</strong>, вышла {date}. Размеры и контрольные суммы взяты прямо из данных релиза, а каждую ссылку на этой странице мы проверяем при сборке сайта. Подробности о версии — на <a href="{notes}">GitHub</a>.',
    filesBadge: ['{n} файл', '{n} файла', '{n} файлов'],
    requirements: 'Системные требования: {req}',
    requirementsFor: {
      linux: '64-битный Linux (Debian, Ubuntu, Fedora, Arch и другие)',
      windows: 'Windows 10 или новее (64 бита)',
      macos: 'macOS 12 или новее (Apple Silicon и Intel)',
    },
    install: {
      linux: [
        'AppImage не требует установки: разрешите запуск командой <code>chmod +x winch_*.AppImage</code> и откройте файл двойным щелчком или из терминала.',
        'Для Debian, Ubuntu и родственных систем есть пакет .deb: <code>sudo apt install ./winch_*.deb</code>',
      ],
      windows: [
        'Запустите установщик и следуйте подсказкам.',
        'Сборка не подписана, поэтому Windows SmartScreen покажет окно «Windows защитила ваш компьютер». Нажмите <strong>Подробнее → Выполнить в любом случае</strong> (в английской версии — <strong>More info → Run anyway</strong>).',
      ],
      macos: [
        'Откройте файл .dmg и перетащите Winch в папку «Программы».',
        'При первом запуске щёлкните по приложению правой кнопкой и выберите <strong>Открыть</strong>, а затем ещё раз «Открыть» — так macOS пропускает неподписанные программы.',
        'Если macOS всё равно не запускает Winch, выполните в Терминале <code>xattr -cr /Applications/Winch.app</code> и откройте приложение снова.',
      ],
    },
    noBuildYet:
      'Для {os} в версии {version} сборки пока нет — что уже вышло, смотрите на <a href="{notes}">странице релиза</a>.',
    tableCaption: 'Файлы Winch {version} для {os}',
    thFile: 'Файл',
    thSize: 'Размер',
    thSha: 'SHA-256',
    thMirror: 'Зеркало',
    notPublishedYet: 'контрольная сумма ещё не опубликована',
    mirrorLink: 'зеркало',
    noMirror: 'зеркала пока нет',
    checksumNotice:
      'Контрольные суммы SHA-256 на этой странице взяты из манифеста релиза — он публикуется начиная с v0.1.0. Если суммы вдруг нет, сверяйтесь со страницей релиза на GitHub.',
    featuresTitle: 'Что умеет Winch',
    featuresLede:
      'Winch работает как настоящая лебёдка: цепляется за ссылку и тянет видео на ваш диск. Внутри — проверенный движок <a href="https://github.com/yt-dlp/yt-dlp">yt-dlp</a>, снаружи — простой интерфейс. Вставьте ссылку, выберите формат — и файл готов. Ничего настраивать и доустанавливать не нужно. Интерфейс — на русском и английском.',
    otherPlatforms: 'Все остальные сайты из списка yt-dlp',
    card1: {
      title: 'Вставили ссылку — получили файл',
      body: 'MP3 или видео в разрешении до 1080p. Имя файла и папку выбираете вы, а длинный список ссылок можно отдать очереди — Winch скачает всё по порядку.',
      alt: 'Вкладка «История» со списком скачанных видео.',
    },
    card2: {
      title: 'Поддержка платформ',
      body: 'Winch распознаёт ссылки с YouTube, Instagram, VK и Rutube: показывает превью, форматы, подсказки и понятные сообщения об ошибках. Остальные сайты из списка yt-dlp тоже работают.',
    },
    card3: {
      title: 'Закрытые видео — через cookies',
      body: 'Если сайт показывает видео только после входа в аккаунт, Winch воспользуется cookies вашего браузера — Chrome, Firefox или Edge. Файл cookies никуда не отправляется и остаётся на вашем компьютере.',
      alt: 'Вкладка «Настройки» на разделе «Интерфейс»: тема, язык, наблюдатель буфера обмена, проверка обновлений и движок.',
    },
    cookiesTitle: 'Откуда взять cookies',
    cookiesLede:
      'Некоторые сайты — чаще всего Instagram — отдают видео только зарегистрированным пользователям. Экспортируйте cookies.txt из своего браузера и один раз укажите файл в Winch: дальше всё скачается само. Займёт минуты две.',
    cookiesBtn: 'Читать инструкцию',
    cookiesNotice:
      'С файлом cookies.txt обращайтесь как с паролем: у кого он есть, тот может заходить на сайт от вашего имени. Храните его в надёжном месте и никому не пересылайте.',
    faqTitle: 'Вопросы и ответы',
    faq: [
      [
        'Winch правда бесплатный?',
        'Да, и полностью. Winch — программа с открытым исходным кодом под лицензией MIT: без рекламы, без регистрации и без платных функций. В основе — <a href="https://github.com/yt-dlp/yt-dlp">yt-dlp</a>: он тоже бесплатный и с открытым кодом.',
      ],
      [
        'Зачем Instagram cookies?',
        'Instagram показывает посты только тем, кто вошёл в аккаунт. Собственного аккаунта у Winch нет, поэтому он пользуется вашим: один раз сохраните cookies из браузера — и сайт воспринимает скачивание так, будто это вы зашли сами. Как это сделать, пошагово описано в инструкции.',
      ],
      [
        'Можно ли скачать контент с DRM или платной подпиской?',
        'Нет. Winch сохраняет только то, что вы и так можете посмотреть в браузере под своей учётной записью, — и ничего сверх этого. Контент с защитой DRM или по подписке, которой у вас нет, скачать не получится. Так и задумано.',
      ],
      [
        'Winch следит за мной или отправляет куда-то мои данные?',
        'Нет. В Winch нет ни телеметрии, ни аналитики, и даже обновления не «звонят домой». Единственное, к чему программа обращается в сети, — сайт, с которого вы скачиваете видео.',
      ],
    ],
    changelogTitle: 'Что нового',
    changelogLede: [
      'Последний релиз Winch.',
      'Последние {n} релиза Winch.',
      'Последние {n} релизов Winch.',
    ],
    preRelease: 'предварительная версия',
    notesOnGithub: 'Полный список изменений — на GitHub',
    downloadForPrefix: 'Скачать для',
    archiveLine:
      'Каждый выпуск остаётся доступным для скачивания в <a href="{archive}">архиве версий</a>; предыдущая версия — <strong>{version}</strong> ({date}).',
    archiveLineFirst:
      'Каждый выпуск остаётся доступным для скачивания в <a href="{archive}">архиве версий</a>.',
  },
  cookies: {
    meta: {
      title: 'Инструкция по cookies — Winch',
      description:
        'Как сохранить cookies.txt для Winch из Chrome, Firefox и Edge — для YouTube, Instagram, VK, Rutube и любых других сайтов.',
    },
    badge: 'Инструкция',
    h1: 'Cookies для закрытого контента',
    oneLiner:
      'Некоторые сайты отдают видео только тем, кто вошёл в аккаунт. Winch не спрашивает у вас пароль: достаточно файла <code>cookies.txt</code> из вашего браузера — и скачивание выглядит для сайта как обычный визит. Интерфейс Winch пока только на английском, поэтому пункты меню ниже названы так, как они выглядят в программе.',
    toc: ['YouTube', 'Instagram', 'VK', 'Rutube', 'Другие сайты'],
    howTitle: 'Как сохранить cookies.txt в Chrome, Firefox и Edge',
    browsers: [
      [
        'Chrome (и другие браузеры на Chromium)',
        [
          'Поставьте расширение, которое сохраняет cookies в формате Netscape, — например, Get cookies.txt LOCALLY из Chrome Web Store.',
          'Откройте нужный сайт и войдите в свой аккаунт.',
          'Нажмите на значок расширения и сохраните cookies только для этого сайта.',
          'Сохраните файл в надёжное место, например ~/.config/winch/cookies.txt (в Windows — %APPDATA%\\winch\\cookies.txt).',
        ],
      ],
      [
        'Firefox',
        [
          'Установите дополнение cookies.txt с сайта addons.mozilla.org.',
          'Откройте нужный сайт, войдите в аккаунт и нажмите кнопку дополнения на панели инструментов.',
          'Сохраните cookies в формате Netscape в надёжную папку.',
        ],
      ],
      [
        'Edge',
        [
          'В Edge тот же магазин расширений, что и в Chrome: установите Get cookies.txt LOCALLY из Microsoft Edge Add-ons.',
          'Откройте нужный сайт, войдите в аккаунт и сохраните cookies этого сайта.',
          'Сохраните файл в надёжное место.',
        ],
      ],
    ],
    chromeNotice:
      'Пользователям Chrome: укажите в Winch путь к сохранённому файлу (Settings → Authorization). Читать cookies прямо из браузера (в yt-dlp это <code>--cookies-from-browser chrome</code>) Winch тоже умеет, но в Windows это не сработает, пока Chrome открыт: браузер блокирует свою базу cookies. Либо закройте Chrome перед скачиванием, либо используйте файл.',
    incognitoNotice:
      'Режим инкогнито и приватные окна не подходят: расширения там по умолчанию отключены (в Chrome и Edge каждое нужно разрешить отдельно), а cookies исчезают, как только окно закрывается. Экспортируйте cookies из обычного окна.',
    sectionBody:
      'Сохраните cookies.txt из браузера, в котором вы обычно заходите на этот сайт (как это сделать — см. <a href="#how">выше</a>), и укажите файл в Winch: <strong>Settings → Authorization → {platform}</strong>. Одного файла хватит надолго; если сессия слетела, просто сохраните его заново.',
    sections: [
      {
        id: 'youtube',
        row: 'YouTube',
        platform: 'YouTube',
        needsCookies:
          'Для обычных видео и плейлистов cookies не нужны. А вот для видео «только для участников канала» или с возрастным ограничением — пригодятся.',
        extra:
          'Если YouTube отвечает «Sign in to confirm you are not a bot», cookies из обычной сессии браузера обычно решают проблему.',
      },
      {
        id: 'instagram',
        row: 'Instagram',
        platform: 'Instagram',
        needsCookies:
          'Instagram показывает посты только вошедшим в аккаунт, поэтому cookies здесь нужны почти всегда.',
        extra:
          'Сохраняйте cookies из того аккаунта, которому видны нужные посты. Если пользуетесь двухфакторной защитой, сохраните файл сразу после нового входа.',
      },
      {
        id: 'vk',
        row: 'VK',
        platform: 'VK',
        needsCookies:
          'Публичные ролики обычно скачиваются и без cookies. Для закрытых или видео с возрастным ограничением понадобится cookies.txt из вашего аккаунта.',
      },
      {
        id: 'rutube',
        row: 'Rutube',
        platform: 'Rutube',
        needsCookies:
          'Почти всё на Rutube доступно без входа. Cookies пригодятся, если видео ограничено в доступе или сайт просит войти в аккаунт.',
      },
      {
        id: 'other',
        row: 'Other site',
        platform: 'Другие сайты',
        needsCookies:
          'Winch скачивает со всех сайтов, которые поддерживает yt-dlp. Где нужен вход в аккаунт, работает та же схема с cookies.',
        extra:
          'Полный список сайтов ведёт сам проект yt-dlp: github.com/yt-dlp/yt-dlp/blob/master/supportedsites.md.',
      },
    ],
  },
  licences: {
    meta: {
      title: 'Лицензии — Winch',
      description:
        'Winch — свободная программа под лицензией MIT. В комплект входят yt-dlp, FFmpeg и deno, у них свои лицензии: здесь полные тексты и ссылки на исходный код.',
    },
    badge: 'Правовая информация',
    h1: 'Лицензии',
    oneLiner:
      'Winch — свободная программа под лицензией MIT. Она запускает yt-dlp и входящие в комплект сборки FFmpeg как отдельные процессы; у них свои лицензии, они перечислены ниже.',
    mitTitle: 'Лицензия Winch — MIT',
    mitLede: 'Тот же текст включён в программу и лежит в репозитории в файле <code>LICENSE</code>.',
    thirdTitle: 'Лицензии сторонних компонентов',
    thirdCaption: 'Компоненты, входящие в комплект Winch, и их лицензии',
    thComponent: 'Компонент',
    thSource: 'Источник',
    thLicence: 'Лицензия',
    rows: [
      [
        'yt-dlp (ночные сборки)',
        'github.com/yt-dlp/yt-dlp-nightly-builds',
        'https://github.com/yt-dlp/yt-dlp-nightly-builds',
        'Unlicense: yt-dlp передан в общественное достояние.',
      ],
      [
        'FFmpeg / ffprobe (входят в комплект)',
        'FFmpeg — GPL-3.0-or-later',
        'https://github.com/FFmpeg/FFmpeg',
        'Собран с опциями --enable-gpl --enable-version3 и запускается отдельным процессом; ffplay в комплект не входит. Полный исходный код — это git-репозиторий FFmpeg на том коммите, из которого собрана каждая сборка (репозитории сборок: yt-dlp/FFmpeg-Builds для Linux и Windows, ffmpeg.martin-riedl.de для macOS). Действие GPL распространяется на бинарники FFmpeg, а не на саму программу Winch.',
      ],
      [
        'deno',
        'github.com/denoland/deno',
        'https://github.com/denoland/deno',
        'MIT, © 2018–2026 авторы Deno. Среда выполнения JavaScript, которая нужна yt-dlp для прохождения проверок YouTube.',
      ],
    ],
    notice:
      'Полный список сторонних компонентов — вместе с источниками контрольных сумм и материалами установщика — есть в репозитории программы: <a href="https://github.com/auxfix/winch/blob/main/THIRD-PARTY-LICENSES.md">THIRD-PARTY-LICENSES.md</a>.',
  },
  legal: {
    meta: {
      title: 'Правовая информация — Winch',
      description:
        'Как можно использовать Winch: личное некоммерческое назначение, ответственность за авторские права и правила платформ, отсутствие сервера и журналов, лицензии зависимостей.',
    },
    badge: 'Правовая информация',
    h1: 'Правовая информация',
    oneLiner: 'Условия использования, ответственность и лицензии Winch простыми словами.',
    aboutTitle: 'О программе',
    about: [
      'Winch — настольная программа, которая поддерживает скачивание медиаконтента с популярных видеоплатформ и социальных сетей. Вставьте ссылку, выберите аудио или видео — и сохраните файл в папку на компьютере.',
      'Программа полностью клиентская: она работает на вашем устройстве и не имеет серверной части. Winch использует открытый движок yt-dlp и встроенные медиаинструменты, обрабатывает ссылки локально, показывает превью до скачивания, а очередь и история хранятся на вашем компьютере.',
      'Winch предназначен для личного некоммерческого использования. Доступен для Linux, Windows и macOS.',
    ],
    purposeTitle: 'Назначение и ответственность',
    purpose:
      'Winch предназначен только для личного некоммерческого использования. Вы сами отвечаете за то, как используете программу, и за соблюдение авторских прав и правил платформ, с которых скачиваете. Разработчик не контролирует, не размещает, не проверяет и не хранит скачанный вами контент и не содержит сервер, который получал бы ваши ссылки или файлы. Скачивайте только то, на что у вас есть право, и уважайте условия использования каждой платформы. Программа предоставляется как есть, без гарантий в отношении скачанных материалов.',
    noServerTitle: 'Без сервера и журналов',
    noServer:
      'Winch — полностью клиентское приложение: все операции выполняются локально на вашем устройстве. У программы нет серверной части, она не собирает данные об использовании и личную информацию и не хранит журналы скачиваний или ссылок. Ваши файлы и история остаются на вашем компьютере.',
    termsTitle: 'Условия платформ и авторские права',
    terms:
      'Скачивание контента может противоречить условиям использования некоторых платформ. Вы обязаны самостоятельно проверять и соблюдать пользовательское соглашение каждой платформы, а также действующее законодательство об авторском праве. Используйте Winch только для того контента, который вам разрешено скачивать, и не распространяйте чужой материал.',
    faqTitle: 'Вопросы и ответы',
    faq: [
      [
        'Для чего нужна программа?',
        'Winch предназначен для личного некоммерческого использования: он помогает сохранять медиаконтент с поддерживаемых платформ на ваш компьютер.',
      ],
      [
        'Программа хранит скачанные файлы или журналы?',
        'Нет. Winch — полностью клиентское приложение: всё обрабатывается локально на вашем устройстве, у программы нет сервера, и она не собирает и не хранит скачанные файлы или журналы.',
      ],
      [
        'Что делать, если контент защищён авторским правом?',
        'Не распространяйте его и не используйте в коммерческих целях. Оставьте его для личного использования и соблюдайте условия платформы и авторское право.',
      ],
    ],
    platformsTitle: 'Как мы упоминаем платформы',
    platforms: [
      'Названия платформ на сайте приводятся только как техническая информация — какие ссылки умеет обрабатывать программа. Это не реклама, не рекомендация и не одобрение, без маркетинговых эпитетов.',
      'Это учитывает и российские правовые особенности: мы избегаем формулировок, которые можно воспринять как рекламу или продвижение организаций, запрещённых в России, и называем платформу только там, где это нужно для описания работы программы, — нейтрально и по делу. Мы не обещаем доступ к контенту вопреки правилам платформы или платным функциям.',
    ],
    licencesTitle: 'Лицензии зависимостей',
    licencesLede:
      'Исходный код Winch открыт на GitHub: <a href="https://github.com/auxfix/winch">auxfix/winch</a>, лицензия MIT. У каждого компонента своя лицензия: в таблице указано, где лежит исходный код, тип лицензии и что она требует при распространении.',
    thComponent: 'Компонент',
    thRepository: 'Репозиторий',
    thLicence: 'Тип лицензии',
    thRequirements: 'Требования лицензии',
    rows: [
      [
        'Winch',
        'github.com/auxfix/winch',
        'https://github.com/auxfix/winch',
        'MIT (свободная лицензия)',
        'Сохраните текст лицензии и уведомление об авторских правах в копиях или существенных частях программы.',
      ],
      [
        'yt-dlp',
        'github.com/yt-dlp/yt-dlp',
        'https://github.com/yt-dlp/yt-dlp',
        'Unlicense (общественное достояние)',
        'Передан в общественное достояние; указание авторства не требуется.',
      ],
      [
        'FFmpeg / ffprobe',
        'github.com/FFmpeg/FFmpeg',
        'https://github.com/FFmpeg/FFmpeg',
        'GPL-3.0-or-later (копилефт)',
        'Сборки собраны с --enable-gpl --enable-version3. При распространении бинарников предоставьте соответствующий исходный код (FFmpeg на коммите сборки и скрипты сборки из THIRD-PARTY-LICENSES.md) на условиях GPL-3.0-or-later; исходники доступны в репозиториях FFmpeg и сборок, а также по письменному запросу согласно оферте проекта.',
      ],
      [
        'deno',
        'github.com/denoland/deno',
        'https://github.com/denoland/deno',
        'MIT (свободная лицензия)',
        'Сохраните текст лицензии и уведомление об авторских правах; полный текст — в licenses/deno-MIT.txt.',
      ],
    ],
    licencesNotice:
      'Полные тексты, исходники встроенных сборок и список Rust-крейтов: <a href="https://github.com/auxfix/winch/blob/main/THIRD-PARTY-LICENSES.md">THIRD-PARTY-LICENSES.md</a>. Правовая справка и шаблон ответа на жалобу — в <a href="https://github.com/auxfix/winch/blob/main/LEGAL.md">LEGAL.md</a>, история изменений — в <a href="https://github.com/auxfix/winch/blob/main/LEGAL_CHANGELOG.md">LEGAL_CHANGELOG.md</a>.',
    changesTitle: 'История изменений правовых текстов',
    changesBody:
      'Изменения фиксируются в <a href="https://github.com/auxfix/winch/blob/main/LEGAL_CHANGELOG.md">LEGAL_CHANGELOG.md</a>. Тексты лицензий и уведомления о сторонних компонентах — на <a href="{licences}">странице лицензий</a>.',
  },
  versions: {
    meta: {
      title: 'Все версии — Winch',
      description:
        'Все выпущенные версии Winch от новых к старым: установщики для Linux, Windows и macOS, контрольные суммы и заметки о релизе — чтобы при регрессии всегда можно было вернуться к стабильной версии.',
    },
    badge: 'Архив',
    h1: 'Все версии',
    oneLiner:
      'Здесь собраны все выпуски Winch — от новых к старым. Если новая версия ведёт себя странно, поставьте предыдущую с этой страницы и расскажите нам, что случилось.',
    latest: 'Актуальная',
    superseded: 'Заменена',
    prerelease: 'Предварительная версия',
    releasedOn: 'Вышла {date}',
    installersTitle: 'Установщики',
    noBuild: 'установщик не проверен',
    incomplete:
      'При сборке этой страницы не удалось проверить часть установщиков — полный список опубликованных файлов есть на <a href="{notes}">странице релиза на GitHub</a>.',
    noInstallers:
      'При сборке этой страницы не удалось проверить ни одной ссылки на установщик — смотрите <a href="{notes}">страницу релиза на GitHub</a>.',
    notes: 'Заметки о релизе на GitHub',
    checksums: 'SHA256SUMS (контрольные суммы)',
    regressionTitle: 'Что-то сломалось? Вернитесь на прошлую версию',
    regressionBody: [
      'Если новая версия сломала то, что раньше работало, поставьте предыдущую из списка выше: ссылки на скачивание, контрольные суммы и заметки есть у каждого релиза. Ни один выпуск с этой страницы не пропадает.',
      'А ещё расскажите о проблеме в <a href="{issues}">трекере задач</a>: укажите версию, в которой всё сломалось, версию, на которую вы вернулись, и что именно пошло не так.',
    ],
    regressionWhich:
      'Какую версию ставить: ту, что стоит в списке сразу над сломанной, или просто предыдущую строку. Актуальный релиз помечен как <strong>Актуальная</strong>, остальные — как <strong>Заменена</strong>.',
  },
};

export const STRINGS: Record<Lang, Strings> = { en, ru };

export function stringsFor(lang: Lang): Strings {
  return STRINGS[lang];
}
