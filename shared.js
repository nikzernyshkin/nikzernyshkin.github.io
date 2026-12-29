(() => {
  "use strict";

  const CONFIG = {
    username: "nikzernyshkin",
    tags: ["Rust", "Linux", "Wayland"],
    languageStorageKey: "portfolio-language",
    themeStorageKey: "portfolio-theme",
    apiCacheKey: "portfolio-github-api-v1",
    rateLimitKey: "portfolio-github-rate-limit",
    apiCacheTtlMs: 10 * 60 * 1000,
  };

  const LANGUAGE_COLORS = {
    HTML: "#e34c26",
    CSS: "#563d7c",
    JavaScript: "#f1e05a",
    TypeScript: "#3178c6",
    Kotlin: "#A97BFF",
    Java: "#b07219",
    Rust: "#dea584",
    QML: "#44a51c",
    Python: "#3572A5",
    Go: "#00ADD8",
    C: "#555555",
    "C++": "#f34b7d",
    "C#": "#178600",
    Shell: "#89e051",
    Lua: "#000080",
    Dart: "#00B4AB",
    Swift: "#F05138",
    Nix: "#7e7eff",
  };

  // Russian summaries for the current projects. Everything else (stars, topics,
  // branches, dates, READMEs) always comes from GitHub. Unknown repos fall back
  // to their GitHub description.
  const REPO_DESCRIPTIONS_RU = {
    kernix: "Системный монитор для Android с Shizuku API.",
    ripidle: "IDLE демон для linux",
    files: "Файловый менеджер для Linux с Material 3 на Kotlin и Compose Multiplatform.",
    expressivedots: "Персональный rice для Linux на Hyprland и Quickshell, вдохновлённый Material 3 Expressive.",
    singularity: "Менеджер паролей для Android с локальным хранением и шифрованием.",
    "nikzernyshkin.github.io": "Этот сайт",
  };

  const I18N = {
    ru: {
      metaTitleHome: "Nik Zernyshkin — проекты на GitHub",
      metaDescription: "Профиль и публичные репозитории Nik Zernyshkin (@nikzernyshkin) на GitHub.",
      langSwitchLabel: "Язык интерфейса",
      themeToLight: "Включить светлую тему",
      themeToDark: "Включить тёмную тему",
      profileTagsAria: "Технологии",
      reposStat: "Репозитории",
      followersStat: "Подписчики",
      followingStat: "Подписки",
      githubProfile: "GitHub",
      website: "Сайт",
      projectsEyebrow: "Open source",
      projectsTitle: "Проекты",
      projectsLead: "Репозитории загружаются с GitHub. Открой проект, чтобы прочитать его README.",
      searchLabel: "Поиск по репозиториям",
      searchPlaceholder: "Название, описание или тег…",
      clearSearch: "Очистить поиск",
      sortLabel: "Сортировка репозиториев",
      sortUpdated: "По дате обновления",
      sortStars: "По звёздам",
      sortName: "По названию",
      allLanguages: "Все языки",
      filterByLanguage: "Фильтр по языку программирования",
      statusLive: "обновлено с GitHub",
      statusCache: "из кэша GitHub",
      statusSnapshot: "сохранённый снимок",
      statusLimited: "лимит API — снимок",
      statusOffline: "офлайн — снимок",
      refreshShort: "Обновить",
      refreshGithub: "Обновить данные с GitHub",
      repoCountOne: "проект",
      repoCountFew: "проекта",
      repoCountMany: "проектов",
      shownOf: (shown, total) => `Показано ${shown} из ${total}`,
      noDescription: "Описание пока не добавлено.",
      forkBadge: "Форк",
      archivedBadge: "Архив",
      publicBadge: "Public",
      readReadme: "Читать README",
      openRepoExternal: "Открыть репозиторий на GitHub в новой вкладке",
      emptyTitle: "Репозитории не найдены",
      emptyText: "Попробуй изменить поисковый запрос или сбросить фильтры.",
      resetFilters: "Сбросить фильтры",
      footerData: "Профиль, репозитории и README — с GitHub.",
      sourceCode: "Код сайта",
      backToProjects: "Все проекты",
      repository: "Репозиторий",
      viewOnGithub: "Открыть на GitHub",
      projectWebsite: "Сайт проекта",
      updatedLabel: "Обновлено",
      licenseLabel: "Лицензия",
      languageLabel: "Язык",
      starsLabel: "Звёзд",
      forksLabel: "Форков",
      markdownFileLabel: "Markdown-файл",
      rawFile: "Оригинал .md",
      loadingMarkdown: "Загружаю Markdown с GitHub…",
      markdownErrorTitle: "Не удалось открыть файл",
      markdownErrorText: "Файл не найден в репозитории или GitHub сейчас недоступен.",
      openOnGithubInstead: "Открыть на GitHub",
      retry: "Повторить попытку",
      sourceLive: "с GitHub",
      sourceSnapshot: "сохранённая копия",
      readmeLangNoticeRu: "Этот README опубликован на английском языке — ниже оригинальный текст из репозитория.",
      readmeLangNoticeEn: "This README is written in Russian — below is the original text from the repository.",
      imageUnavailable: "Изображение недоступно",
      copyCode: "Копировать",
      copied: "Скопировано",
      codeLabel: "Код",
      invalidRepo: "Некорректная или неизвестная ссылка на репозиторий.",
      backHome: "На главную",
      backToTop: "Наверх",
      headingAnchor: "Ссылка на раздел",
      loadingProject: "Загрузка…",
      closeMenu: "Закрыть",
      skipToProjects: "Перейти к проектам",
      skipToReadme: "Перейти к README",
      showLess: "Свернуть теги",
      backToTopLabel: "Вернуться наверх",
    },
    en: {
      metaTitleHome: "Nik Zernyshkin — GitHub projects",
      metaDescription: "Profile and public GitHub repositories of Nik Zernyshkin (@nikzernyshkin).",
      langSwitchLabel: "Interface language",
      themeToLight: "Switch to light theme",
      themeToDark: "Switch to dark theme",
      profileTagsAria: "Technologies",
      reposStat: "Repositories",
      followersStat: "Followers",
      followingStat: "Following",
      githubProfile: "GitHub",
      website: "Website",
      projectsEyebrow: "Open source",
      projectsTitle: "Projects",
      projectsLead: "Repositories are loaded from GitHub. Open a project to read its README.",
      searchLabel: "Search repositories",
      searchPlaceholder: "Name, description, or topic…",
      clearSearch: "Clear search",
      sortLabel: "Sort repositories",
      sortUpdated: "Recently updated",
      sortStars: "By stars",
      sortName: "By name",
      allLanguages: "All languages",
      filterByLanguage: "Filter by programming language",
      statusLive: "updated from GitHub",
      statusCache: "from GitHub cache",
      statusSnapshot: "saved snapshot",
      statusLimited: "API rate limit — snapshot",
      statusOffline: "offline — snapshot",
      refreshShort: "Refresh",
      refreshGithub: "Refresh GitHub data",
      repoCountOne: "project",
      repoCountFew: "projects",
      repoCountMany: "projects",
      shownOf: (shown, total) => `Showing ${shown} of ${total}`,
      noDescription: "No description yet.",
      forkBadge: "Fork",
      archivedBadge: "Archived",
      publicBadge: "Public",
      readReadme: "Read README",
      openRepoExternal: "Open repository on GitHub in a new tab",
      emptyTitle: "No repositories found",
      emptyText: "Try a different search query or reset the filters.",
      resetFilters: "Reset filters",
      footerData: "Profile, repositories, and READMEs come from GitHub.",
      sourceCode: "Site source",
      backToProjects: "All projects",
      repository: "Repository",
      viewOnGithub: "Open on GitHub",
      projectWebsite: "Project website",
      updatedLabel: "Updated",
      licenseLabel: "License",
      languageLabel: "Language",
      starsLabel: "Stars",
      forksLabel: "Forks",
      markdownFileLabel: "Markdown file",
      rawFile: "Raw .md",
      loadingMarkdown: "Loading Markdown from GitHub…",
      markdownErrorTitle: "Could not open this file",
      markdownErrorText: "The file was not found in the repository or GitHub is currently unreachable.",
      openOnGithubInstead: "Open on GitHub",
      retry: "Try again",
      sourceLive: "live from GitHub",
      sourceSnapshot: "saved snapshot",
      readmeLangNoticeRu: "This README is published in English — below is the original text from the repository.",
      readmeLangNoticeEn: "This README is written in Russian — below is the original text from the repository.",
      imageUnavailable: "Image unavailable",
      copyCode: "Copy",
      copied: "Copied",
      codeLabel: "Code",
      invalidRepo: "Invalid or unknown repository link.",
      backHome: "Back home",
      backToTop: "Back to top",
      headingAnchor: "Link to this section",
      loadingProject: "Loading…",
      closeMenu: "Close",
      skipToProjects: "Skip to projects",
      skipToReadme: "Skip to README",
      showLess: "Show fewer topics",
      backToTopLabel: "Back to top",
    },
  };

  const ICONS = {
    github: '<path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.26 10.26 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z" fill="currentColor" stroke="none"/>',
    telegram: '<path d="m21.5 3.5-18 7c-1 .4-1 1.4.1 1.7l4.6 1.4 1.8 5.4c.3.8 1.1.9 1.7.3l2.6-2.6 4.8 3.5c.8.6 1.8.1 2-.9l3-14.2c.2-1-.6-1.9-1.6-1.6Z"/><path d="m8.2 13.6 11.6-9.4-8.5 10.9-.3 4"/>',
    reddit: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 1.2 5.2 1.2 7 0M9 11h.01M15 11h.01M14 7.5c.8-1.5 2-2 3.5-1.5"/><circle cx="18" cy="5.5" r="1.5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14.5 14.5 0 0 1 0 18M12 3a14.5 14.5 0 0 0 0 18"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    fork: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v2a4 4 0 0 0 4 4h4a4 4 0 0 0 4-4V7M12 13v4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/>',
    arrowLeft: '<path d="m15 18-6-6 6-6"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7M7 7h10v10"/>',
    arrowUp: '<path d="m18 15-6-6-6 6"/>',
    repo: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/><path d="M8 7h8M8 11h5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    license: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5a3 3 0 1 0 0 5"/>',
  };

  const snapshot =
    typeof window.GITHUB_SNAPSHOT === "object" && window.GITHUB_SNAPSHOT
      ? window.GITHUB_SNAPSHOT
      : { profile: {}, repos: [], socials: [], readmes: {}, syncedAt: null };

  let currentLanguage = "en";
  let currentTheme = "dark";
  const languageListeners = new Set();
  const themeListeners = new Set();

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Storage may be disabled (private browsing / strict settings); site still works.
    }
  }

  function icon(name, size = 18, className = "") {
    const body = ICONS[name] || ICONS.link;
    const cls = className ? `icon ${className}` : "icon";
    return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  function detectLanguage() {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (fromUrl === "ru" || fromUrl === "en") return fromUrl;
    const saved = storageGet(CONFIG.languageStorageKey);
    if (saved === "ru" || saved === "en") return saved;
    const candidates = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || "en"];
    const primary = String(candidates[0] || "en").toLowerCase();
    return primary === "ru" || primary.startsWith("ru-") || primary.startsWith("ru_") ? "ru" : "en";
  }

  function detectTheme() {
    const saved = storageGet(CONFIG.themeStorageKey);
    return saved === "light" || saved === "dark" ? saved : "dark";
  }

  function t(key, vars) {
    const dict = I18N[currentLanguage] || I18N.en;
    let value = dict[key];
    if (value === undefined) value = I18N.en[key];
    if (typeof value === "function") return value(...(Array.isArray(vars) ? vars : []));
    if (typeof value !== "string") return key;
    if (vars && typeof vars === "object") {
      for (const [name, replacement] of Object.entries(vars)) {
        value = value.replaceAll(`{${name}}`, String(replacement));
      }
    }
    return value;
  }

  function localeCode() {
    return currentLanguage === "ru" ? "ru-RU" : "en-US";
  }

  function formatNumber(value) {
    return new Intl.NumberFormat(localeCode(), { maximumFractionDigits: 0 }).format(Number(value) || 0);
  }

  function formatCompact(value) {
    const num = Number(value) || 0;
    return new Intl.NumberFormat(localeCode(), {
      notation: num >= 1000 ? "compact" : "standard",
      maximumFractionDigits: 1,
    }).format(num);
  }

  function formatDate(iso, options) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat(
      localeCode(),
      options || { day: "numeric", month: "short", year: "numeric" }
    ).format(date);
  }

  function relativeDate(iso) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
    const rtf = new Intl.RelativeTimeFormat(currentLanguage, { numeric: "auto" });
    const abs = Math.abs(diffSeconds);
    if (abs < 60) return rtf.format(diffSeconds, "second");
    if (abs < 3600) return rtf.format(Math.round(diffSeconds / 60), "minute");
    if (abs < 86400) return rtf.format(Math.round(diffSeconds / 3600), "hour");
    if (abs < 2592000) return rtf.format(Math.round(diffSeconds / 86400), "day");
    if (abs < 31536000) return rtf.format(Math.round(diffSeconds / 2592000), "month");
    return rtf.format(Math.round(diffSeconds / 31536000), "year");
  }

  function repoCountLabel(count) {
    if (currentLanguage !== "ru") return `${count} ${count === 1 ? "project" : "projects"}`;
    const n = Math.abs(count) % 100;
    const n1 = n % 10;
    if (n > 10 && n < 20) return `${count} ${t("repoCountMany")}`;
    if (n1 === 1) return `${count} ${t("repoCountOne")}`;
    if (n1 >= 2 && n1 <= 4) return `${count} ${t("repoCountFew")}`;
    return `${count} ${t("repoCountMany")}`;
  }

  function getRepoDescription(repo) {
    if (currentLanguage === "ru") {
      const translated = REPO_DESCRIPTIONS_RU[String(repo.name || "").toLowerCase()];
      if (translated) return translated;
    }
    return repo.description || t("noDescription");
  }

  function languageColor(language) {
    if (language && LANGUAGE_COLORS[language]) return LANGUAGE_COLORS[language];
    return "#8b949e";
  }

  function normalizeProfile(raw, fallback = {}) {
    if (!raw || typeof raw !== "object") return fallback;
    return {
      login: raw.login || fallback.login || CONFIG.username,
      name: raw.name || fallback.name || raw.login || "Nik Zernyshkin",
      avatar_url: raw.avatar_url || fallback.avatar_url || "",
      html_url: raw.html_url || fallback.html_url || `https://github.com/${CONFIG.username}`,
      bio: raw.bio !== undefined ? raw.bio : fallback.bio || "",
      location: raw.location || "",
      company: raw.company || "",
      blog: raw.blog || "",
      public_repos: Number.isFinite(raw.public_repos) ? raw.public_repos : fallback.public_repos,
      followers: Number.isFinite(raw.followers) ? raw.followers : fallback.followers,
      following: Number.isFinite(raw.following) ? raw.following : fallback.following,
      created_at: raw.created_at || fallback.created_at || null,
      updated_at: raw.updated_at || fallback.updated_at || null,
      status: fallback.status || null,
    };
  }

  function normalizeRepo(raw, existing) {
    const previous = existing || {};
    let license = null;
    if (typeof raw.license === "string" && raw.license && raw.license !== "NOASSERTION") {
      license = raw.license;
    } else if (raw.license && typeof raw.license === "object") {
      license = raw.license.spdx_id && raw.license.spdx_id !== "NOASSERTION" ? raw.license.spdx_id : null;
    } else if (!("license" in raw)) {
      license = previous.license || null;
    }
    return {
      name: raw.name,
      full_name: raw.full_name || `${CONFIG.username}/${raw.name}`,
      description: raw.description || "",
      html_url: raw.html_url || `https://github.com/${CONFIG.username}/${raw.name}`,
      homepage: raw.homepage || "",
      fork: Boolean(raw.fork),
      archived: Boolean(raw.archived),
      language: raw.language || "",
      language_color: raw.language_color || languageColor(raw.language),
      stargazers_count: Number(raw.stargazers_count) || 0,
      forks_count: Number(raw.forks_count) || 0,
      open_issues_count: Number(raw.open_issues_count) || 0,
      topics: Array.isArray(raw.topics) ? raw.topics : [],
      license,
      default_branch: raw.default_branch || previous.default_branch || "main",
      pushed_at: raw.pushed_at || previous.pushed_at || raw.updated_at || null,
      updated_at: raw.updated_at || previous.updated_at || null,
      created_at: raw.created_at || previous.created_at || null,
      readme_files: Array.isArray(previous.readme_files) && previous.readme_files.length
        ? previous.readme_files
        : ["README.md"],
    };
  }

  function readApiCache() {
    const raw = storageGet(CONFIG.apiCacheKey);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.savedAt || !parsed.profile || !Array.isArray(parsed.repos)) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function writeApiCache(value) {
    storageSet(CONFIG.apiCacheKey, JSON.stringify(value));
  }

  function getRateLimitReset() {
    return Number(storageGet(CONFIG.rateLimitKey)) || 0;
  }

  function setRateLimitReset(ms) {
    storageSet(CONFIG.rateLimitKey, String(ms));
  }

  function readJsonWithRateCheck(response, label) {
    if (response.status === 403 || response.status === 429) {
      const remaining = response.headers.get("x-ratelimit-remaining");
      const resetHeader = Number(response.headers.get("x-ratelimit-reset"));
      if (remaining === "0" || response.status === 429) {
        const resetMs = resetHeader > 0 ? resetHeader * 1000 + 10_000 : Date.now() + 15 * 60 * 1000;
        setRateLimitReset(resetMs);
        const error = new Error(`${label}: rate limited`);
        error.kind = "ratelimit";
        throw error;
      }
    }
    if (!response.ok) {
      const error = new Error(`${label}: HTTP ${response.status}`);
      error.kind = `http-${response.status}`;
      throw error;
    }
    return response.json();
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs = 12_000) {
    const controller = new AbortController();
    const externalSignal = options.signal;
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    const forwardAbort = () => controller.abort(externalSignal.reason);
    if (externalSignal) {
      if (externalSignal.aborted) controller.abort(externalSignal.reason);
      else externalSignal.addEventListener("abort", forwardAbort, { once: true });
    }
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      window.clearTimeout(timer);
      if (externalSignal) externalSignal.removeEventListener("abort", forwardAbort);
    }
  }

  let liveRequestPromise = null;

  function mergeSnapshotAndApi(apiData, status, sourceLabel) {
    const baseRepos = snapshot.repos || [];
    const byFullName = new Map(baseRepos.map((r) => [r.full_name.toLowerCase(), r]));
    let repos = baseRepos;
    if (apiData && Array.isArray(apiData.repos)) {
      repos = apiData.repos
        .filter((r) => r && r.name && !r.private && r.visibility !== "private")
        .map((raw) => {
          const key = String(raw.full_name || `${CONFIG.username}/${raw.name}`).toLowerCase();
          return normalizeRepo(raw, byFullName.get(key));
        });
    }
    const profile = apiData && apiData.profile
      ? normalizeProfile(apiData.profile, snapshot.profile)
      : snapshot.profile;
    return {
      profile,
      repos,
      socials: snapshot.socials || [],
      source: sourceLabel || status || "snapshot",
      updatedAt: apiData?.savedAt || snapshot.syncedAt || null,
    };
  }

  /**
   * Returns immediately usable data (snapshot or fresh cached API data) and can
   * refresh live from GitHub in the background. Rate limits and offline errors
   * never wipe out the local snapshot.
   */
  function getInitialData() {
    const cached = readApiCache();
    if (cached && Date.now() - cached.savedAt < CONFIG.apiCacheTtlMs) {
      return mergeSnapshotAndApi(cached, "cache", "cache");
    }
    return mergeSnapshotAndApi(null, "snapshot", "snapshot");
  }

  function refreshLiveData({ force = false } = {}) {
    const cached = readApiCache();
    if (!force && cached && Date.now() - cached.savedAt < CONFIG.apiCacheTtlMs) {
      return Promise.resolve(mergeSnapshotAndApi(cached, "cache", "cache"));
    }

    const rateReset = getRateLimitReset();
    if (Date.now() < rateReset) {
      return Promise.resolve(mergeSnapshotAndApi(cached, "ratelimit", "ratelimit"));
    }

    if (liveRequestPromise) return liveRequestPromise;

    const userUrl = `https://api.github.com/users/${encodeURIComponent(CONFIG.username)}`;
    const reposUrl = `https://api.github.com/users/${encodeURIComponent(CONFIG.username)}/repos?per_page=100&sort=updated&type=all`;

    liveRequestPromise = (async () => {
      const [profileResult, reposResult] = await Promise.allSettled([
        fetchWithTimeout(userUrl, {
          headers: { Accept: "application/vnd.github+json" },
          cache: "no-cache",
        }).then((r) => readJsonWithRateCheck(r, "profile")),
        fetchWithTimeout(reposUrl, {
          headers: { Accept: "application/vnd.github+json" },
          cache: "no-cache",
        }).then((r) => readJsonWithRateCheck(r, "repos")),
      ]);

      const prevCache = readApiCache();
      const hasProfile = profileResult.status === "fulfilled";
      const hasRepos = reposResult.status === "fulfilled";

      if (hasProfile || hasRepos) {
        const now = Date.now();
        const nextCache = {
          savedAt: now,
          profile: hasProfile ? profileResult.value : prevCache?.profile || snapshot.profile,
          repos: hasRepos
            ? reposResult.value
            : prevCache?.repos || (snapshot.repos || []).map((r) => normalizeRepo(r, r)),
        };
        writeApiCache(nextCache);

        // Merge each half independently so a partial outage never discards fresh data.
        const merged = mergeSnapshotAndApi(
          { savedAt: now, profile: nextCache.profile, repos: nextCache.repos },
          hasProfile && hasRepos ? "live" : "cache",
          hasProfile && hasRepos ? "live" : "cache"
        );
        return merged;
      }

      const reasons = [profileResult.reason, reposResult.reason].filter(Boolean);
      const limited = reasons.some((err) => err && err.kind === "ratelimit");
      return mergeSnapshotAndApi(prevCache, limited ? "ratelimit" : "offline", limited ? "ratelimit" : "offline");
    })().finally(() => {
      liveRequestPromise = null;
    });

    return liveRequestPromise;
  }

  function encodePath(path) {
    return String(path)
      .split("/")
      .filter(Boolean)
      .map((part) => encodeURIComponent(part))
      .join("/");
  }

  function encodeRef(ref) {
    return encodeURIComponent(String(ref || "main"));
  }

  function rawGithubUrl(fullName, branch, filePath) {
    return `https://raw.githubusercontent.com/${fullName}/${encodeRef(branch)}/${encodePath(filePath)}`;
  }

  function githubBlobUrl(fullName, branch, filePath) {
    return `https://github.com/${fullName}/blob/${encodeRef(branch)}/${encodePath(filePath)}`;
  }

  function normalizeRepoPath(baseDir, relativePath) {
    const clean = relativePath.split("#")[0].split("?")[0];
    let decoded = clean;
    try {
      decoded = decodeURIComponent(clean);
    } catch {
      // Keep original characters if the path has an unmatched percent sign.
    }
    const parts = baseDir ? baseDir.split("/") : [];
    for (const part of decoded.replace(/\\/g, "/").split("/")) {
      if (!part || part === ".") continue;
      if (part === "..") {
        if (parts.length) parts.pop();
      } else {
        parts.push(part);
      }
    }
    return parts.join("/");
  }

  function isSafeMarkdownPath(filePath) {
    if (typeof filePath !== "string" || !filePath || filePath.length > 240) return false;
    if (filePath.startsWith("/") || filePath.includes("\\") || filePath.includes("\0")) return false;
    if (!/\.(md|markdown)$/i.test(filePath)) return false;
    return filePath.split("/").every((part) => part && part !== "." && part !== "..");
  }

  function projectPageUrl(repoName, filePath, options = {}) {
    const params = new URLSearchParams();
    params.set("repo", repoName);
    if (filePath) params.set("file", filePath);
    if (options.includeLang !== false) params.set("lang", currentLanguage);
    const query = `project.html?${params.toString()}`;
    return options.hash ? `${query}#${options.hash.replace(/^#/, "")}` : query;
  }

  function chooseDefaultReadme(repo, lang = currentLanguage) {
    const files = [
      ...new Set([
        ...(Array.isArray(repo?.readme_files) ? repo.readme_files : []),
        ...Object.keys(snapshot.readmes?.[repo?.name] || {}),
      ]),
    ];
    const ordered = [...files, "README.md"];
    const preferredPrefixes = lang === "ru"
      ? ["readme.ru", "readme_ru", "readme-ru", "readme"]
      : ["readme.en", "readme_en", "readme-en", "readme"];

    for (const prefix of preferredPrefixes) {
      const match = ordered.find((file) => {
        const lower = file.toLowerCase();
        if (prefix === "readme") return lower === "readme.md" || lower === "readme.markdown";
        return lower.startsWith(`${prefix}.`) || lower.startsWith(`${prefix}_`) || lower.startsWith(`${prefix}-`);
      });
      if (match) return match;
    }
    return files.find((file) => /^readme\.md$/i.test(file)) || files[0] || "README.md";
  }

  function getSnapshotReadme(repoName, filePath) {
    const files = snapshot.readmes?.[repoName] || {};
    if (files[filePath] !== undefined) return files[filePath];
    const key = Object.keys(files).find((k) => k.toLowerCase() === String(filePath).toLowerCase());
    return key ? files[key] : null;
  }

  function findRepoInSnapshot(repoName) {
    return (snapshot.repos || []).find((r) => r.name.toLowerCase() === String(repoName).toLowerCase()) || null;
  }

  async function fetchRepoMetadata(repoName, fullName, signal) {
    const [owner, name] = fullName.split("/");
    const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;
    const data = await fetchWithTimeout(url, {
      headers: { Accept: "application/vnd.github+json" },
      signal,
    }, 10_000).then((response) => readJsonWithRateCheck(response, "repo"));
    return normalizeRepo(data, findRepoInSnapshot(repoName) || {});
  }

  /**
   * Loads a Markdown file from raw.githubusercontent.com (no REST API rate limit),
   * falling back to the local snapshot and, for network failures, the contents API.
   */
  async function loadMarkdown({ repo, branch, filePath, signal, tryOtherBranches = false }) {
    const fullName = repo.full_name || `${CONFIG.username}/${repo.name}`;
    const allBranches = [...new Set([branch || repo.default_branch || "main", "main", "master"].filter(Boolean))];
    const branches = tryOtherBranches ? allBranches : allBranches.slice(0, 1);
    let sawNetworkError = false;

    for (const ref of branches) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      try {
        const response = await fetchWithTimeout(
          rawGithubUrl(fullName, ref, filePath),
          { cache: "no-cache", signal: signal || undefined },
          11_000
        );
        if (response.ok) {
          return {
            text: await response.text(),
            source: "live",
            branch: ref,
            filePath,
          };
        }
        if (response.status !== 404) sawNetworkError = true;
      } catch (error) {
        if (error?.name === "AbortError" && signal?.aborted) throw error;
        sawNetworkError = true;
      }
    }

    const snapshotText = getSnapshotReadme(repo.name, filePath);
    if (snapshotText !== null) {
      return {
        text: snapshotText,
        source: "snapshot",
        branch: branch || repo.default_branch || "main",
        filePath,
      };
    }

    if (sawNetworkError) {
      // Last-resort API call (only for non-404 paths to avoid pointless requests).
      try {
        const pathPart = filePath.toLowerCase().startsWith("readme")
          ? "readme"
          : `contents/${encodePath(filePath)}`;
        const apiUrl = `https://api.github.com/repos/${fullName}/${pathPart}?ref=${encodeURIComponent(branch || "main")}`;
        const response = await fetchWithTimeout(apiUrl, {
          headers: { Accept: "application/vnd.github.raw+json" },
        }, 10_000);
        if (response.ok) {
          return {
            text: await response.text(),
            source: "live",
            branch: branch || repo.default_branch || "main",
            filePath,
          };
        }
      } catch {
        // Fall through to the error below.
      }
    }

    throw new Error(`Markdown not found: ${filePath}`);
  }

  function applyStaticTranslations() {
    document.documentElement.lang = currentLanguage;
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      element.textContent = t(element.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      element.setAttribute("placeholder", t(element.getAttribute("data-i18n-placeholder")));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
      element.setAttribute("aria-label", t(element.getAttribute("data-i18n-aria")));
    });
    document.querySelectorAll("[data-i18n-title]").forEach((element) => {
      element.setAttribute("title", t(element.getAttribute("data-i18n-title")));
    });

    document.querySelectorAll(".lang-btn[data-lang]").forEach((button) => {
      const active = button.dataset.lang === currentLanguage;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    const group = document.querySelector("[data-lang-switch]");
    if (group) group.setAttribute("aria-label", t("langSwitchLabel"));

    renderThemeToggle();
  }

  function renderThemeToggle() {
    const button = document.querySelector("[data-theme-toggle]");
    if (!button) return;
    const toLight = currentTheme === "dark";
    const label = toLight ? t("themeToLight") : t("themeToDark");
    button.innerHTML = icon(toLight ? "sun" : "moon", 19);
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
  }

  function applyTheme(theme) {
    currentTheme = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = currentTheme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", currentTheme === "dark" ? "#131417" : "#f5f6f8");
    renderThemeToggle();
  }

  function setLanguage(language, options = {}) {
    const next = language === "ru" ? "ru" : "en";
    const changed = next !== currentLanguage;
    currentLanguage = next;
    storageSet(CONFIG.languageStorageKey, next);

    if (!options.fromUrl) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("lang", next);
        window.history.replaceState(window.history.state, "", url);
      } catch {
        // file:// history restrictions in some browsers — localStorage still saves it.
      }
    }

    applyStaticTranslations();
    if (changed || options.forceNotify) {
      for (const listener of languageListeners) listener(next);
    }
  }

  function syncLanguageFromUrl() {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param === "ru" || param === "en") setLanguage(param, { fromUrl: true });
  }

  function onLanguageChange(listener) {
    languageListeners.add(listener);
    return () => languageListeners.delete(listener);
  }

  function onThemeChange(listener) {
    themeListeners.add(listener);
    return () => themeListeners.delete(listener);
  }

  function initChrome() {
    currentLanguage = detectLanguage();
    applyTheme(detectTheme());
    applyStaticTranslations();

    document.querySelectorAll(".lang-btn[data-lang]").forEach((button) => {
      button.addEventListener("click", () => setLanguage(button.dataset.lang));
    });

    const themeButton = document.querySelector("[data-theme-toggle]");
    if (themeButton) {
      themeButton.addEventListener("click", () => {
        const next = currentTheme === "dark" ? "light" : "dark";
        storageSet(CONFIG.themeStorageKey, next);
        applyTheme(next);
        for (const listener of themeListeners) listener(next);
      });
    }

    window.addEventListener("popstate", syncLanguageFromUrl);
  }

  function socialInfo(item) {
    let host = "";
    try {
      host = new URL(item.url).hostname.toLowerCase();
    } catch {
      host = "";
    }
    const provider = String(item.provider || "").toLowerCase();
    if (host.includes("t.me") || host.includes("telegram") || provider === "telegram") {
      return { label: "Telegram", icon: "telegram" };
    }
    if (host.includes("reddit") || provider === "reddit") {
      return { label: "Reddit", icon: "reddit" };
    }
    if (host.includes("github")) {
      return { label: "GitHub", icon: "github" };
    }
    return { label: provider && provider !== "generic" ? provider : "Link", icon: "link" };
  }

  function normalizeExternalUrl(value) {
    if (!value || typeof value !== "string") return "";
    const trimmed = value.trim();
    if (!trimmed) return "";
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const url = new URL(withProtocol);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch {
      return "";
    }
  }

  window.Site = {
    CONFIG,
    snapshot,
    icon,
    t,
    getLanguage: () => currentLanguage,
    getTheme: () => currentTheme,
    setLanguage,
    onLanguageChange,
    onThemeChange,
    initChrome,
    formatNumber,
    formatCompact,
    formatDate,
    relativeDate,
    repoCountLabel,
    getRepoDescription,
    languageColor,
    normalizeRepo,
    getInitialData,
    refreshLiveData,
    rawGithubUrl,
    githubBlobUrl,
    encodePath,
    encodeRef,
    normalizeRepoPath,
    isSafeMarkdownPath,
    projectPageUrl,
    chooseDefaultReadme,
    loadMarkdown,
    findRepoInSnapshot,
    fetchRepoMetadata,
    socialInfo,
    normalizeExternalUrl,
  };
})();
