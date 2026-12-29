(() => {
  "use strict";

  const Site = window.Site;
  const els = {
    avatar: document.getElementById("profile-avatar"),
    name: document.getElementById("profile-name"),
    handle: document.getElementById("profile-handle"),
    bio: document.getElementById("profile-bio"),
    status: document.getElementById("profile-status"),
    statusEmoji: document.getElementById("profile-status-emoji"),
    statusText: document.getElementById("profile-status-text"),
    links: document.getElementById("profile-links"),
    statRepos: document.getElementById("stat-repos"),
    statFollowers: document.getElementById("stat-followers"),
    statFollowing: document.getElementById("stat-following"),
    statReposLink: document.getElementById("stat-repos-link"),
    statFollowersLink: document.getElementById("stat-followers-link"),
    statFollowingLink: document.getElementById("stat-following-link"),
    search: document.getElementById("repo-search"),
    searchClear: document.getElementById("search-clear"),
    sort: document.getElementById("repo-sort"),
    languageFilters: document.getElementById("language-filter"),
    grid: document.getElementById("projects-grid"),
    countBadge: document.getElementById("projects-count"),
    resultsSummary: document.getElementById("results-summary"),
    empty: document.getElementById("empty-state"),
    resetFilters: document.getElementById("reset-filters"),
    syncStatus: document.getElementById("sync-status"),
    syncDot: document.getElementById("sync-dot"),
    syncText: document.getElementById("sync-text"),
    refresh: document.getElementById("refresh-data"),
    metaDescription: document.querySelector('meta[name="description"]'),
  };

  let data = Site.getInitialData();
  let searchQuery = "";
  let selectedLanguage = "ALL";
  let sortMode = "updated";
  let filterSignature = "";
  let isRefreshing = false;

  Site.initChrome();

  function updateMeta() {
    document.title = Site.t("metaTitleHome");
    if (els.metaDescription) els.metaDescription.setAttribute("content", Site.t("metaDescription"));
  }

  function makeTextLink(href, labelText, className = "text-link") {
    const link = document.createElement("a");
    link.href = href;
    link.className = className;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const label = document.createElement("span");
    label.textContent = labelText;
    const arrow = document.createElement("span");
    arrow.className = "link-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    link.append(label, arrow);
    return link;
  }

  function renderProfile() {
    const profile = data.profile || {};
    const login = profile.login || Site.CONFIG.username;
    const displayName = profile.name || "Nik Zernyshkin";
    const profileUrl = profile.html_url || `https://github.com/${login}`;

    if (profile.avatar_url) els.avatar.src = profile.avatar_url;
    els.avatar.alt = displayName;
    els.name.textContent = displayName;
    els.handle.textContent = `@${login}`;
    els.bio.textContent = profile.bio || 'echo "100 bad days made 100 good stories" > /dev/null';

    els.statRepos.textContent = Site.formatNumber(profile.public_repos ?? data.repos.length);
    els.statFollowers.textContent = Site.formatNumber(profile.followers ?? 0);
    els.statFollowing.textContent = Site.formatNumber(profile.following ?? 0);
    els.statReposLink.href = `${profileUrl}?tab=repositories`;
    els.statFollowersLink.href = `${profileUrl}?tab=followers`;
    els.statFollowingLink.href = `${profileUrl}?tab=following`;

    if (profile.status && profile.status.message) {
      els.status.hidden = false;
      els.statusEmoji.textContent = profile.status.emoji || "";
      els.statusEmoji.hidden = !profile.status.emoji;
      els.statusText.textContent = profile.status.message;
    } else {
      els.status.hidden = true;
    }

    els.links.replaceChildren();
    els.links.appendChild(makeTextLink(profileUrl, "GitHub"));

    const seenUrls = new Set([profileUrl.toLowerCase()]);
    for (const item of data.socials || []) {
      const info = Site.socialInfo(item);
      const normalized = item.url.toLowerCase().replace(/\/$/, "");
      if (seenUrls.has(normalized)) continue;
      seenUrls.add(normalized);
      els.links.appendChild(makeTextLink(item.url, info.label));
    }

    const blogUrl = Site.normalizeExternalUrl(profile.blog);
    if (blogUrl && !seenUrls.has(blogUrl.toLowerCase().replace(/\/$/, ""))) {
      els.links.appendChild(makeTextLink(blogUrl, Site.t("website")));
    }
  }

  function getLanguageCounts() {
    const counts = new Map();
    for (const repo of data.repos) {
      if (!repo.language) continue;
      counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }

  function renderLanguageFilters(force = false) {
    const entries = getLanguageCounts();
    const languages = new Set(entries.map(([name]) => name));
    if (selectedLanguage !== "ALL" && !languages.has(selectedLanguage)) {
      selectedLanguage = "ALL";
    }

    const signature = `${Site.getLanguage()}|${entries.map(([n, c]) => `${n}:${c}`).join(",")}`;
    if (!force && signature === filterSignature) {
      els.languageFilters.value = selectedLanguage;
      return;
    }

    filterSignature = signature;
    els.languageFilters.replaceChildren();

    const makeOption = (language, label) => {
      const option = document.createElement("option");
      option.value = language;
      option.textContent = label;
      return option;
    };

    els.languageFilters.appendChild(makeOption("ALL", `${Site.t("allLanguages")} (${data.repos.length})`));
    for (const [language, count] of entries) {
      els.languageFilters.appendChild(makeOption(language, `${language} (${count})`));
    }
    els.languageFilters.value = selectedLanguage;
  }

  function repoMatches(repo) {
    if (selectedLanguage !== "ALL" && repo.language !== selectedLanguage) return false;
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    const haystack = [
      repo.name,
      repo.full_name,
      repo.description || "",
      Site.getRepoDescription(repo),
      repo.language || "",
      ...(repo.topics || []),
    ].join(" ").toLowerCase();
    return query.split(/\s+/).every((word) => haystack.includes(word));
  }

  function getVisibleRepos() {
    const locale = Site.getLanguage() === "ru" ? "ru" : "en";
    const list = data.repos.filter(repoMatches);
    return list.sort((a, b) => {
      if (sortMode === "stars") {
        return (b.stargazers_count || 0) - (a.stargazers_count || 0)
          || String(b.pushed_at || "").localeCompare(String(a.pushed_at || ""))
          || a.name.localeCompare(b.name, locale, { sensitivity: "base", numeric: true });
      }
      if (sortMode === "name") {
        return a.name.localeCompare(b.name, locale, { sensitivity: "base", numeric: true });
      }
      return String(b.pushed_at || b.updated_at || "").localeCompare(String(a.pushed_at || a.updated_at || ""))
        || a.name.localeCompare(b.name, locale, { sensitivity: "base", numeric: true });
    });
  }

  function createRepoCard(repo) {
    const card = document.createElement("article");
    card.className = "repo-card";
    card.dataset.repoName = repo.name;

    const head = document.createElement("div");
    head.className = "repo-row-head";

    const title = document.createElement("h3");
    title.className = "repo-card-title";
    const link = document.createElement("a");
    link.className = "repo-card-link";
    link.href = Site.projectPageUrl(repo.name, null);
    link.textContent = repo.name;
    title.appendChild(link);

    const flagLabels = [];
    if (repo.fork) flagLabels.push(Site.t("forkBadge"));
    if (repo.archived) flagLabels.push(Site.t("archivedBadge"));
    for (const text of flagLabels) {
      const flag = document.createElement("span");
      flag.className = "repo-flag";
      flag.textContent = `[${text}]`;
      title.appendChild(flag);
    }
    head.appendChild(title);

    const meta = document.createElement("div");
    meta.className = "repo-meta";
    if (repo.language) {
      const language = document.createElement("span");
      language.className = "repo-language";
      language.textContent = repo.language;
      meta.appendChild(language);
    }

    const stars = document.createElement("span");
    stars.className = "repo-stars";
    stars.title = Site.t("starsLabel");
    stars.textContent = `★ ${Site.formatCompact(repo.stargazers_count || 0)}`;
    meta.appendChild(stars);

    if (repo.pushed_at) {
      const updated = document.createElement("span");
      updated.className = "repo-updated";
      updated.textContent = Site.relativeDate(repo.pushed_at);
      updated.title = `${Site.t("updatedLabel")}: ${Site.formatDate(repo.pushed_at)}`;
      meta.appendChild(updated);
    }
    head.appendChild(meta);
    card.appendChild(head);

    const description = document.createElement("p");
    description.className = "repo-card-desc";
    description.textContent = Site.getRepoDescription(repo);
    card.appendChild(description);

    const foot = document.createElement("div");
    foot.className = "repo-row-foot";

    const topics = document.createElement("div");
    topics.className = "repo-topics";
    const topicsList = Array.isArray(repo.topics) ? repo.topics : [];
    for (const topic of topicsList.slice(0, 5)) {
      const tag = document.createElement("span");
      tag.className = "repo-topic";
      tag.textContent = topic;
      topics.appendChild(tag);
    }
    if (topicsList.length > 5) {
      const more = document.createElement("span");
      more.className = "repo-topic more";
      more.textContent = `+${topicsList.length - 5}`;
      topics.appendChild(more);
    }
    foot.appendChild(topics);

    const externalLink = document.createElement("a");
    externalLink.className = "repo-external-link";
    externalLink.href = repo.html_url;
    externalLink.target = "_blank";
    externalLink.rel = "noopener noreferrer";
    externalLink.setAttribute("aria-label", `${repo.name} — ${Site.t("openRepoExternal")}`);
    externalLink.title = Site.t("openRepoExternal");
    externalLink.textContent = "GitHub ↗";
    foot.appendChild(externalLink);
    card.appendChild(foot);

    return card;
  }

  function renderRepos() {
    const visible = getVisibleRepos();
    els.grid.replaceChildren(...visible.map(createRepoCard));

    const total = data.repos.length;
    els.countBadge.textContent = visible.length === total ? String(total) : `${visible.length}/${total}`;
    const hasActiveFilters = searchQuery.trim() !== "" || selectedLanguage !== "ALL";
    els.resultsSummary.textContent = hasActiveFilters
      ? Site.t("shownOf", [visible.length, total])
      : Site.repoCountLabel(total);

    els.empty.hidden = visible.length !== 0;
    els.grid.hidden = visible.length === 0;
    els.searchClear.hidden = searchQuery.length === 0;
  }

  function updateSyncStatus(source = data.source) {
    els.syncStatus.dataset.status = source;
    const keyBySource = {
      live: "statusLive",
      cache: "statusCache",
      snapshot: "statusSnapshot",
      ratelimit: "statusLimited",
      offline: "statusOffline",
    };
    els.syncText.textContent = Site.t(keyBySource[source] || "statusSnapshot");
    const timestamp = data.updatedAt ? Site.formatDate(data.updatedAt, { dateStyle: "medium", timeStyle: "short" }) : "";
    els.syncStatus.title = timestamp
      ? `${Site.t(keyBySource[source] || "statusSnapshot")} · ${timestamp}`
      : Site.t(keyBySource[source] || "statusSnapshot");
    els.refresh.setAttribute("aria-label", Site.t("refreshGithub"));
    els.refresh.title = Site.t("refreshGithub");
  }

  function renderAll() {
    updateMeta();
    renderProfile();
    renderLanguageFilters(true);
    renderRepos();
    updateSyncStatus();
  }

  async function refreshFromGitHub(force) {
    if (isRefreshing) return;
    isRefreshing = true;
    els.refresh.classList.add("loading");
    els.refresh.disabled = true;
    try {
      data = await Site.refreshLiveData({ force });
      renderProfile();
      renderLanguageFilters();
      renderRepos();
      updateSyncStatus(data.source);
    } catch {
      updateSyncStatus("offline");
    } finally {
      isRefreshing = false;
      els.refresh.classList.remove("loading");
      els.refresh.disabled = false;
    }
  }

  els.search.addEventListener("input", () => {
    searchQuery = els.search.value;
    renderRepos();
  });

  els.search.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    if (els.search.value) {
      els.search.value = "";
      searchQuery = "";
      renderRepos();
    } else {
      els.search.blur();
    }
  });

  els.languageFilters.addEventListener("change", () => {
    selectedLanguage = els.languageFilters.value || "ALL";
    renderRepos();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable)
    ) {
      return;
    }
    event.preventDefault();
    els.search.focus();
    els.search.select();
  });

  els.searchClear.addEventListener("click", () => {
    els.search.value = "";
    searchQuery = "";
    renderRepos();
    els.search.focus();
  });

  els.sort.addEventListener("change", () => {
    sortMode = els.sort.value;
    renderRepos();
  });

  function resetFilters() {
    searchQuery = "";
    selectedLanguage = "ALL";
    els.search.value = "";
    renderLanguageFilters();
    renderRepos();
  }

  els.resetFilters.addEventListener("click", resetFilters);
  els.refresh.addEventListener("click", () => refreshFromGitHub(true));

  Site.onLanguageChange(() => {
    renderAll();
  });

  renderAll();
  // Update quietly in the background; never replace good snapshot data with nothing.
  refreshFromGitHub(false);
})();
