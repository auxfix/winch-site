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
    filesBadge: string;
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
    changelogLede: string;
    preRelease: string;
    notesOnGithub: string;
    downloadForPrefix: string;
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
    sections: { id: string; platform: string; needsCookies: string; extra?: string }[];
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
    filesBadge: 'file(s)',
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
      'Winch is a desktop app around <a href="https://github.com/yt-dlp/yt-dlp">yt-dlp</a>: paste a link, pick a format, get a file. Nothing to configure, nothing to install — the engine ships inside the app.',
    otherPlatforms: 'Everything else yt-dlp supports',
    card1: {
      title: 'Paste a link, get a file',
      body: 'Audio as mp3 or full video up to 1080p, named the way you want and placed in the folder you choose. A queue keeps bigger batches moving.',
      alt: 'The history tab listing previously downloaded videos.',
    },
    card2: {
      title: 'YouTube, Instagram, VK, Rutube — first-class',
      body: 'These four are treated as first-class platforms: link preview, formats, per-platform hints and error messages that say what actually went wrong. And under the hood, every other site yt-dlp supports works too.',
    },
    card3: {
      title: 'Private content with cookies',
      body: 'For platforms that only serve logged-in users, hand Winch a cookies.txt exported from your browser — Chrome, Firefox and Edge. The path is stored locally; the file never leaves your machine.',
      alt: 'The settings tab with folders, naming and theme options.',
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
        'Does it remove DRM or get around paywalls?',
        'No. Winch downloads only what your browser could already show you as you — nothing more. Streams protected by DRM or content behind a login you do not have stay out of reach, by design.',
      ],
      [
        'Is anything collected or sent anywhere?',
        'No. Winch has no telemetry, no analytics and no update phone-home. The only network traffic is to the site you are downloading from (and nowhere else).',
      ],
    ],
    changelogTitle: 'Changelog',
    changelogLede: 'The last {n} release(s), straight from the release manifest.',
    preRelease: 'pre-release',
    notesOnGithub: 'Release notes on GitHub',
    downloadForPrefix: 'Download for',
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
      'Export a cookies.txt from the browser you actually use the platform with (see <a href="#how">the steps above</a>), then choose it in Winch\u2019s settings under authorization for {platform}. One file is enough; re-export it when the session expires.',
    sections: [
      {
        id: 'youtube',
        platform: 'YouTube',
        needsCookies:
          'Public videos and playlists need no cookies at all. Members-only or age-restricted videos do.',
        extra:
          'If yt-dlp reports "Sign in to confirm you are not a bot", a cookies.txt from a normal browsing session usually fixes it.',
      },
      {
        id: 'instagram',
        platform: 'Instagram',
        needsCookies:
          'Instagram only serves posts to a logged-in visitor, so a cookies.txt is required for almost everything.',
        extra:
          'Export cookies while logged in to the account that can see the posts you want. If you use two-factor login often, do the export right after a fresh login.',
      },
      {
        id: 'vk',
        platform: 'VK',
        needsCookies:
          'Public clips often work without cookies; private or age-gated ones need a logged-in cookies.txt.',
      },
      {
        id: 'rutube',
        platform: 'Rutube',
        needsCookies:
          'Most Rutube content is public. A cookies.txt helps when a video is restricted or the site asks you to sign in.',
      },
      {
        id: 'other',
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
};

const ru: Strings = {
  skip: 'Перейти к содержимому',
  langSwitchLabel: 'Язык сайта',
  nav: {
    aria: 'Навигация по сайту',
    download: 'Скачать',
    faq: 'Вопросы и ответы',
    cookiesGuide: 'Гайд по cookies',
    licences: 'Лицензии',
    source: 'Исходный код',
  },
  footer: {
    licence: 'Лицензия (MIT)',
    thirdParty: 'Лицензии сторонних компонентов',
    source: 'Исходный код',
    siteSource: 'Исходный код этого сайта',
    issues: 'Трекер задач',
    disclaimer: 'Не связано с YouTube, Instagram, Meta, VK или Rutube и не одобрено ими.',
    attribution: 'Работает на yt-dlp',
  },
  home: {
    meta: {
      title: 'Winch — Скачивай видео. Оставляй себе.',
      description:
        'Небольшое настольное приложение вокруг yt-dlp: вставьте ссылку с YouTube, Instagram, VK, Rutube или любого другого поддерживаемого сайта — и получите mp3 или видео на свой диск.',
    },
    heroTagline: 'Скачивай видео. Оставляй себе.',
    heroOneLiner:
      'Настольный загрузчик для YouTube, Instagram, VK и Rutube — и любого другого сайта, который поддерживает yt-dlp. Одна ссылка на входе — файл на вашем диске.',
    downloadBtn: 'Скачать',
    allDownloads: 'Все загрузки',
    freeLine:
      'Бесплатно · лицензия MIT · Windows, macOS и Linux · <code id="dl-version">{version}</code> — последний релиз',
    heroAlt: 'Окно загрузки Winch: поле ссылки, выбор формата и кнопка скачивания.',
    downloadsTitle: 'Загрузки',
    downloadsLede:
      'Версия <strong>{version}</strong>, опубликована {date}. Размеры и контрольные суммы берутся прямо из манифеста релиза; каждая ссылка на этой странице была проверена при сборке сайта. Заметки к релизу — на <a href="{notes}">GitHub</a>.',
    filesBadge: 'шт.',
    requirements: 'Системные требования: {req}',
    requirementsFor: {
      linux: '64-битный Linux на glibc (Debian/Ubuntu, Fedora, Arch и другие)',
      windows: '64-битная Windows 10 или новее',
      macos: 'macOS 12 или новее (Apple Silicon и Intel)',
    },
    install: {
      linux: [
        'AppImage: сделайте файл исполняемым — <code>chmod +x winch_*.AppImage</code> — и запустите двойным кликом или из терминала. Установка не требуется.',
        '.deb (Debian/Ubuntu и производные): <code>sudo apt install ./winch_*.deb</code>',
      ],
      windows: [
        'Запустите установщик и следуйте шагам мастера.',
        'Для неподписанных сборок Windows SmartScreen показывает «Windows protected your PC»: выберите <strong>More info → Run anyway</strong>.',
      ],
      macos: [
        'Откройте .dmg и перетащите Winch в «Программы».',
        'Первый запуск: правый клик по приложению → <strong>Открыть</strong> → Открыть (сборка неподписана).',
        'Если Gatekeeper всё равно отказывает: <code>xattr -cr /Applications/Winch.app</code> и откройте приложение снова.',
      ],
    },
    noBuildYet:
      'Сборки для {os} в версии {version} пока нет — что именно опубликовано, смотрите на <a href="{notes}">странице релиза</a>.',
    tableCaption: 'Файлы {os} для Winch {version}',
    thFile: 'Файл',
    thSize: 'Размер',
    thSha: 'SHA-256',
    thMirror: 'Зеркало',
    notPublishedYet: 'пока не опубликовано',
    mirrorLink: 'зеркало',
    noMirror: 'зеркала для этого релиза нет',
    checksumNotice:
      'Контрольные суммы SHA-256 появляются здесь начиная с первого релиза, опубликовавшего манифест загрузок (с v0.1.0). До тех пор источник истины — страница релиза на GitHub.',
    featuresTitle: 'Возможности и платформы',
    featuresLede:
      'Winch — настольное приложение вокруг <a href="https://github.com/yt-dlp/yt-dlp">yt-dlp</a>: вставил ссылку, выбрал формат, получил файл. Настраивать ничего не нужно, устанавливать тоже — движок едет внутри приложения.',
    otherPlatforms: 'Все остальные сайты, которые поддерживает yt-dlp',
    card1: {
      title: 'Вставил ссылку — получил файл',
      body: 'Аудио в mp3 или видео до 1080p, с именем, каким вы хотите, и в папке, которую вы выбрали. Очередь не даёт застревать большим пакетам ссылок.',
      alt: 'Вкладка истории со списком ранее скачанных видео.',
    },
    card2: {
      title: 'YouTube, Instagram, VK, Rutube — на первом месте',
      body: 'Эти четыре платформы — первого класса: предпросмотр ссылки, форматы, подсказки по каждой из них и сообщения об ошибках, которые говорят, что именно сломалось. А под капотом работает и любой другой сайт, который поддерживает yt-dlp.',
    },
    card3: {
      title: 'Закрытый контент через cookies',
      body: 'Платформам, которые показывают контент только залогиненным, передайте файл cookies.txt, экспортированный из вашего браузера, — Chrome, Firefox или Edge. Путь к нему хранится локально; сам файл не покидает ваш компьютер.',
      alt: 'Вкладка настроек: папки, шаблон имени и тема.',
    },
    cookiesTitle: 'Как получить cookies',
    cookiesLede:
      'Некоторые платформы (Instagram — самый частый случай) показывают посты только залогиненным. Экспортируйте <code>cookies.txt</code> из своего браузера, укажите его в Winch один раз — и скачивания работают от вашего имени. Это займёт около двух минут.',
    cookiesBtn: 'Открыть гайд по cookies',
    cookiesNotice:
      'Обращайтесь с cookies.txt как с паролем: кто держит файл, тот может пользоваться вашей сессией. Экспортируйте его в приватную папку и никому не передавайте.',
    faqTitle: 'Вопросы и ответы',
    faq: [
      [
        'Winch бесплатный?',
        'Да. Winch — бесплатный open source под лицензией MIT: без рекламы, без аккаунтов и без того, за что нужно платить. В его основе <a href="https://github.com/yt-dlp/yt-dlp">yt-dlp</a> — тоже свободное ПО.',
      ],
      [
        'Почему Instagram просит cookies?',
        'Instagram показывает посты только тем, кто вошёл в аккаунт. У Winch нет собственного аккаунта, поэтому он берёт вашу сессию: один раз экспортируйте cookies.txt из браузера — и скачивания выглядят как ваши обычные визиты. Пошагово это описано в гайде по cookies.',
      ],
      [
        'Он снимает DRM или обходит платный доступ?',
        'Нет. Winch скачивает только то, что ваш браузер и так может показать вам как вам, — и ничего больше. Потоки с защитой DRM и контент за логином, которого у вас нет, недоступны — так задумано.',
      ],
      [
        'Winch что-то собирает или куда-то отправляет?',
        'Нет. В Winch нет телеметрии, аналитики и «звонков домой» при обновлениях. Единственный сетевой трафик — к сайту, с которого вы скачиваете (и больше никуда).',
      ],
    ],
    changelogTitle: 'Что нового',
    changelogLede: 'Последние {n} релизов — прямо из манифеста релизов.',
    preRelease: 'предрелиз',
    notesOnGithub: 'Заметки к релизу на GitHub',
    downloadForPrefix: 'Скачать для',
  },
  cookies: {
    meta: {
      title: 'Гайд по cookies — Winch',
      description:
        'Как экспортировать cookies.txt для Winch из Chrome, Firefox и Edge — по платформам: YouTube, Instagram, VK, Rutube и все остальные.',
    },
    badge: 'Гайд',
    h1: 'Cookies для скачивания из-под логина',
    oneLiner:
      'Некоторые платформы показывают контент только залогиненным. Winch никогда не просит ваш пароль — вы даёте ему <code>cookies.txt</code>, экспортированный из вашего собственного браузера, и скачивания выглядят как ваши обычные визиты.',
    toc: ['YouTube', 'Instagram', 'VK', 'Rutube', 'Другие сайты'],
    howTitle: 'Экспорт cookies.txt: Chrome, Firefox, Edge',
    browsers: [
      [
        'Chrome (и любой браузер на Chromium)',
        [
          'Установите расширение, которое экспортирует cookies в формате Netscape, — например «Get cookies.txt LOCALLY» из Chrome Web Store.',
          'Откройте платформу во вкладке, где вы залогинены.',
          'Нажмите на расширение и экспортируйте cookies только для этого сайта.',
          'Сохраните файл в приватном месте, например ~/.config/winch/cookies.txt (Windows: %APPDATA%\\winch\\cookies.txt).',
        ],
      ],
      [
        'Firefox',
        [
          'Установите дополнение «cookies.txt» с addons.mozilla.org.',
          'Откройте платформу, будучи залогиненным, и нажмите кнопку дополнения на панели инструментов.',
          'Экспортируйте в формате Netscape и сохраните файл в приватную папку.',
        ],
      ],
      [
        'Edge',
        [
          'Edge использует тот же магазин расширений, что и Chrome: установите «Get cookies.txt LOCALLY» из магазина Microsoft Edge Add-ons.',
          'Откройте платформу, будучи залогиненным, и экспортируйте cookies этого сайта.',
          'Сохраните файл в приватном месте.',
        ],
      ],
    ],
    chromeNotice:
      'В Chrome укажите приложению путь к экспортированному файлу (Настройки → авторизация) — более новый путь <code>--cookies-from-browser chrome</code> может не сработать, пока Chrome запущен в Windows: Chrome блокирует свою базу cookies, пока браузер открыт. Закройте Chrome или используйте экспортированный файл.',
    incognitoNotice:
      'Инкогнито и приватные окна: расширения там обычно не работают (в Chrome и Edge нужно разрешить каждый расширению «Использовать в режиме инкогнито»), а их cookies исчезают в момент закрытия окна — экспортируйте до закрытия или работайте в обычном окне.',
    sectionBody:
      'Экспортируйте cookies.txt из браузера, которым вы реально пользуетесь с этой платформой (см. <a href="#how">шаги выше</a>), затем выберите файл в настройках Winch, в разделе авторизации для {platform}. Одного файла достаточно; когда сессия истечёт — экспортируйте заново.',
    sections: [
      {
        id: 'youtube',
        platform: 'YouTube',
        needsCookies:
          'Публичным видео и плейлистам cookies не нужны вовсе. А вот видео «только для участников» или с возрастным ограничением — нужны.',
        extra:
          'Если yt-dlp пишет «Sign in to confirm you are not a bot», cookies.txt из обычной сессии браузера обычно решает проблему.',
      },
      {
        id: 'instagram',
        platform: 'Instagram',
        needsCookies:
          'Instagram показывает посты только залогиненным, поэтому cookies.txt нужен почти для всего.',
        extra:
          'Экспортируйте cookies, будучи залогиненным в тот аккаунт, который видит нужные посты. Если вы часто входите с двухфакторной аутентификацией, экспортируйте сразу после свежего входа.',
      },
      {
        id: 'vk',
        platform: 'VK',
        needsCookies:
          'Публичные клипы часто работают без cookies; приватным или с возрастным ограничением нужен cookies.txt из-под логина.',
      },
      {
        id: 'rutube',
        platform: 'Rutube',
        needsCookies:
          'Большая часть контента Rutube публична. cookies.txt помогает, когда видео ограничено или сайт просит войти.',
      },
      {
        id: 'other',
        platform: 'Другие сайты',
        needsCookies:
          'Winch скачивает со всех сайтов, которые поддерживает yt-dlp; тот же рецепт работает везде, где сайту нужен логин.',
        extra:
          'Список поддерживаемых сайтов: авторитетный список ведёт проект yt-dlp — github.com/yt-dlp/yt-dlp/blob/master/supportedsites.md.',
      },
    ],
  },
  licences: {
    meta: {
      title: 'Лицензии — Winch',
      description:
        'Winch — свободное ПО под лицензией MIT; входящие в комплект yt-dlp, FFmpeg и deno несут собственные лицензии. Полные тексты и ссылки на исходники.',
    },
    badge: 'Лицензии',
    h1: 'Лицензии',
    oneLiner:
      'Winch — свободное ПО под лицензией MIT. Он запускает yt-dlp и поставляемые сборки FFmpeg отдельными процессами — у них свои лицензии, перечисленные ниже.',
    mitTitle: 'Winch — лицензия MIT',
    mitLede:
      'Тот же текст идёт вместе с приложением и лежит в файле <code>LICENSE</code> репозитория.',
    thirdTitle: 'Лицензии сторонних компонентов',
    thirdCaption: 'Компоненты в комплекте Winch и их лицензии',
    thComponent: 'Компонент',
    thSource: 'Источник',
    thLicence: 'Лицензия',
    rows: [
      [
        'yt-dlp (ночные сборки)',
        'github.com/yt-dlp/yt-dlp-nightly-builds',
        'https://github.com/yt-dlp/yt-dlp-nightly-builds',
        'Unlicense — yt-dlp передан в общественное достояние.',
      ],
      [
        'FFmpeg / ffprobe (сборки в комплекте)',
        'FFmpeg — GPL-3.0-or-later',
        'https://github.com/FFmpeg/FFmpeg',
        'Собрано с --enable-gpl --enable-version3, запускается отдельным процессом; ffplay не поставляется. Полные соответствующие исходники — git-дерево FFmpeg на том коммите, из которого собрана каждая сборка (репозитории сборок: yt-dlp/FFmpeg-Builds для Linux и Windows; ffmpeg.martin-riedl.de для macOS). GPL относится к бинарникам FFmpeg, а не к самому Winch.',
      ],
      [
        'deno',
        'github.com/denoland/deno',
        'https://github.com/denoland/deno',
        'MIT — © 2018–2026 авторы Deno. JS-рантайм, нужный решателю YouTube-челленджей в yt-dlp.',
      ],
    ],
    notice:
      'Полное уведомление о сторонних компонентах, включая источники контрольных сумм и каркас установщика, едет в репозитории приложения: <a href="https://github.com/auxfix/winch/blob/main/THIRD-PARTY-LICENSES.md">THIRD-PARTY-LICENSES.md</a>.',
  },
};

export const STRINGS: Record<Lang, Strings> = { en, ru };

export function stringsFor(lang: Lang): Strings {
  return STRINGS[lang];
}
