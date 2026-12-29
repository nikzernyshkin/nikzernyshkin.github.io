(() => {
  "use strict";

  const Site = window.Site;
  const els = {
    backLink: document.getElementById("back-link"),
    brand: document.querySelector(".brand"),
    breadcrumbOwner: document.getElementById("breadcrumb-owner"),
    breadcrumbRepo: document.getElementById("breadcrumb-repo"),
    hero: document.getElementById("project-hero"),
    badges: document.getElementById("project-badges"),
    title: document.getElementById("project-title"),
    description: document.getElementById("project-description"),
    topics: document.getElementById("project-topics"),
    meta: document.getElementById("project-meta"),
    actions: document.getElementById("project-actions"),
    toolbar: document.getElementById("markdown-toolbar"),
    fileSelect: document.getElementById("markdown-select"),
    fileSelectWrap: document.getElementById("markdown-select-wrap"),
    fileSelectLabel: document.getElementById("markdown-select-label"),
    fileStatic: document.getElementById("markdown-file-static"),
    rawLink: document.getElementById("raw-file-link"),
    notice: document.getElementById("readme-lang-notice"),
    noticeText: document.getElementById("readme-lang-notice-text"),
    markdownCard: document.getElementById("markdown-card"),
    filePath: document.getElementById("markdown-file-path"),
    sourceLabel: document.getElementById("markdown-source"),
    content: document.getElementById("markdown-content"),
    backToTop: document.getElementById("back-to-top"),
    metaDescription: document.querySelector('meta[name="description"]'),
  };

  Site.initChrome();

  function makeElement(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function parseRoute() {
    const params = new URLSearchParams(window.location.search);
    const rawRepo = (params.get("repo") || "").trim();
    let owner = Site.snapshot.profile?.login || Site.CONFIG.username;
    let repoName = rawRepo;

    if (rawRepo.includes("/")) {
      const parts = rawRepo.split("/");
      if (parts.length !== 2) return { valid: false };
      owner = parts[0];
      repoName = parts[1];
    }

    const expectedOwner = (Site.snapshot.profile?.login || Site.CONFIG.username).toLowerCase();
    const validRepoName =
      /^[A-Za-z0-9_.-]+$/.test(repoName) &&
      repoName !== "." &&
      repoName !== ".." &&
      owner.toLowerCase() === expectedOwner.toLowerCase();

    if (!validRepoName) return { valid: false };

    const rawFile = params.get("file") || "";
    if (rawFile && !Site.isSafeMarkdownPath(rawFile)) return { valid: false };

    return {
      valid: true,
      repoName,
      fullName: `${owner}/${repoName}`,
      file: rawFile,
    };
  }

  let route = parseRoute();
  const snapshotRepo = route.valid ? Site.findRepoInSnapshot(route.repoName) : null;
  let repo = snapshotRepo || (route.valid
    ? Site.normalizeRepo(
        {
          name: route.repoName,
          full_name: route.fullName,
          description: "",
          html_url: `https://github.com/${route.fullName}`,
          default_branch: "main",
          topics: [],
        },
        {}
      )
    : null);
  let repoIsPlaceholder = !snapshotRepo;
  let resolvedBranch = repo?.default_branch || "main";
  let currentFile = route.valid ? route.file || Site.chooseDefaultReadme(repo, Site.getLanguage()) : "";
  let customFile = Boolean(route.valid && route.file);
  let currentMarkdownText = "";
  let currentSource = "";
  let loadCounter = 0;
  let activeAbort = null;
  let topicsExpanded = false;
  let profileName = Site.snapshot.profile?.name || "Nik Zernyshkin";

  function repoFullName() {
    return repo.full_name || route.fullName;
  }

  function externalAction(href, className, label, iconName) {
    const link = document.createElement("a");
    link.href = href;
    link.className = className;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.appendChild(makeElement("span", "", label));
    link.appendChild(makeElement("span", "link-arrow", "↗")).setAttribute("aria-hidden", "true");
    return link;
  }

  function updateContextLinks() {
    const lang = Site.getLanguage();
    const homeHref = `index.html?lang=${encodeURIComponent(lang)}`;
    els.backLink.href = homeHref;
    if (els.brand) els.brand.href = homeHref;

    const owner = Site.snapshot.profile?.login || Site.CONFIG.username;
    els.breadcrumbOwner.href = `https://github.com/${owner}`;
    els.breadcrumbOwner.textContent = owner;
    els.breadcrumbRepo.textContent = route.valid ? route.repoName : "…";

    const label = Site.t("backToTop");
    els.backToTop.setAttribute("aria-label", label);
    els.backToTop.title = label;
  }

  function renderBadges() {
    els.badges.replaceChildren();
    const items = [];
    if (repo.fork) items.push(["fork", Site.t("forkBadge")]);
    if (repo.archived) items.push(["archived", Site.t("archivedBadge")]);
    for (const [kind, text] of items) {
      els.badges.appendChild(makeElement("span", `repo-flag ${kind}`, `[${text}]`));
    }
  }

  function renderTopics() {
    els.topics.replaceChildren();
    const list = Array.isArray(repo.topics) ? repo.topics : [];
    const visibleTopics = topicsExpanded ? list : list.slice(0, 6);
    for (const topic of visibleTopics) {
      const chip = makeElement("span", "repo-topic", topic);
      els.topics.appendChild(chip);
    }
    if (list.length > 6) {
      const button = makeElement(
        "button",
        "topic-toggle",
        topicsExpanded ? Site.t("showLess") : `+${list.length - 6}`
      );
      button.type = "button";
      button.addEventListener("click", () => {
        topicsExpanded = !topicsExpanded;
        renderTopics();
      });
      els.topics.appendChild(button);
    }
  }

  function renderMeta() {
    els.meta.replaceChildren();

    const addMetaItem = (text, titleText = "") => {
      const item = makeElement("span", "project-meta-item", text);
      if (titleText) item.title = titleText;
      els.meta.appendChild(item);
    };

    if (repo.language) {
      addMetaItem(repo.language, Site.t("languageLabel"));
    }

    addMetaItem(`★ ${Site.formatCompact(repo.stargazers_count || 0)}`, Site.t("starsLabel"));

    if (repo.forks_count > 0 || repo.fork) {
      addMetaItem(`forks: ${Site.formatCompact(repo.forks_count || 0)}`, Site.t("forksLabel"));
    }

    if (repo.license) {
      addMetaItem(repo.license, Site.t("licenseLabel"));
    }

    if (repo.pushed_at) {
      addMetaItem(
        `${Site.t("updatedLabel")}: ${Site.relativeDate(repo.pushed_at)}`,
        `${Site.t("updatedLabel")}: ${Site.formatDate(repo.pushed_at, { dateStyle: "long", timeStyle: "short" })}`
      );
    }
  }

  function updatePageTitle() {
    if (!route.valid) {
      document.title = `${Site.t("markdownErrorTitle")} — ${profileName}`;
      return;
    }
    const base = Site.chooseDefaultReadme(repo, Site.getLanguage()).split("/").pop();
    const isDefaultReadme = !customFile && currentFile.split("/").pop() === base;
    document.title = isDefaultReadme
      ? `${repo.name} — README · ${profileName}`
      : `${repo.name} · ${currentFile.split("/").pop()}`;
  }

  function renderRepoMeta() {
    if (!route.valid || !repo) return;
    els.hero.hidden = false;
    els.title.textContent = repo.name;
    els.description.textContent = repoIsPlaceholder
      ? Site.t("loadingProject")
      : Site.getRepoDescription(repo);
    els.breadcrumbRepo.textContent = repo.name;

    renderBadges();
    renderTopics();
    renderMeta();

    els.actions.replaceChildren();
    els.actions.appendChild(
      externalAction(repo.html_url, "text-link", Site.t("viewOnGithub"), "github")
    );
    const homepage = Site.normalizeExternalUrl(repo.homepage);
    if (homepage) {
      els.actions.appendChild(externalAction(homepage, "text-link", Site.t("projectWebsite"), "globe"));
    }

    updatePageTitle();
    if (els.metaDescription) {
      els.metaDescription.setAttribute("content", Site.getRepoDescription(repo));
    }
  }

  function renderFileControls() {
    if (!route.valid || !repo) return;
    const fromSnapshot = Object.keys(Site.snapshot.readmes?.[repo.name] || {});
    const paths = [...new Set([...(repo.readme_files || []), ...fromSnapshot])];
    if (!paths.includes(currentFile)) paths.push(currentFile);
    if (!paths.length) paths.push("README.md");

    const signature = paths.map((p) => p).join("|");
    if (els.fileSelect.dataset.signature !== signature) {
      els.fileSelect.replaceChildren();
      for (const path of paths) {
        const option = document.createElement("option");
        option.value = path;
        option.textContent = path;
        els.fileSelect.appendChild(option);
      }
      els.fileSelect.dataset.signature = signature;
    }
    const singleFile = paths.length <= 1;
    els.fileSelect.disabled = singleFile;
    els.fileSelectWrap.hidden = singleFile;
    els.fileSelectLabel.hidden = singleFile;
    els.fileStatic.hidden = !singleFile;
    if (singleFile) els.fileStatic.textContent = currentFile;
    els.fileSelect.value = paths.includes(currentFile) ? currentFile : paths[0];

    els.rawLink.href = Site.rawGithubUrl(repoFullName(), resolvedBranch, currentFile);
    els.filePath.textContent = currentFile;
    els.sourceLabel.textContent = currentSource
      ? Site.t(currentSource === "live" ? "sourceLive" : "sourceSnapshot")
      : "";
    els.sourceLabel.dataset.source = currentSource || "";
  }

  function renderLoading() {
    els.content.setAttribute("aria-busy", "true");
    els.notice.hidden = true;
    els.sourceLabel.textContent = "";

    const wrapper = makeElement("div", "markdown-loading");
    const prompt = makeElement("span", "bio-prompt", "$ ");
    prompt.setAttribute("aria-hidden", "true");
    wrapper.append(prompt, document.createTextNode(Site.t("loadingMarkdown")));
    els.content.replaceChildren(wrapper);
  }

  function renderMarkdownError() {
    els.content.setAttribute("aria-busy", "false");
    els.notice.hidden = true;
    els.sourceLabel.textContent = "";

    const box = makeElement("div", "markdown-error");
    box.appendChild(makeElement("h2", "", Site.t("markdownErrorTitle")));
    box.appendChild(makeElement("p", "", Site.t("markdownErrorText")));

    const actions = makeElement("div", "links error-actions");
    const retry = makeElement("button", "btn btn-accent", Site.t("retry"));
    retry.type = "button";
    retry.addEventListener("click", () => loadCurrentFile({ scrollTop: false }));
    actions.appendChild(retry);
    actions.appendChild(
      externalAction(
        Site.githubBlobUrl(repoFullName(), resolvedBranch, currentFile),
        "btn",
        Site.t("openOnGithubInstead"),
        "github"
      )
    );
    box.appendChild(actions);
    els.content.replaceChildren(box);
  }

  function renderFatalError() {
    els.toolbar.hidden = true;
    els.notice.hidden = true;
    els.markdownCard.hidden = true;
    els.hero.hidden = false;
    els.badges.replaceChildren();
    els.topics.replaceChildren();
    els.meta.replaceChildren();
    els.title.textContent = Site.t("markdownErrorTitle");
    els.description.textContent = Site.t("invalidRepo");
    els.actions.replaceChildren();

    const home = document.createElement("a");
    home.href = `index.html?lang=${encodeURIComponent(Site.getLanguage())}`;
    home.className = "btn btn-accent";
    home.textContent = `← ${Site.t("backHome")}`;
    els.actions.appendChild(home);
    document.title = Site.t("markdownErrorTitle");
  }

  function transformBareAttachments(markdown) {
    return markdown.replace(
      /^[ \t]*(https:\/\/github\.com\/user-attachments\/assets\/[A-Za-z0-9-]+)[ \t]*$/gm,
      '<video src="$1" controls playsinline preload="metadata"></video>'
    );
  }

  function slugifyHeading(text, sluggerState) {
    // Exact github-slugger algorithm so Markdown anchors match GitHub.
    const lower = text.toLowerCase();
    const slug = window.GITHUB_SLUGGER_REGEX
      ? lower.replace(window.GITHUB_SLUGGER_REGEX, "").replace(/ /g, "-")
      : lower
          .replace(/[!"#$%&'()*+,./:;<=>?@[\\\]^`{|}~]/g, "")
          .replace(/\s+/g, "-");
    let result = slug;
    if (!Object.prototype.hasOwnProperty.call(sluggerState, result)) {
      sluggerState[result] = 0;
      return result;
    }
    const original = result;
    while (Object.prototype.hasOwnProperty.call(sluggerState, result)) {
      sluggerState[original] += 1;
      result = `${original}-${sluggerState[original]}`;
    }
    sluggerState[result] = 0;
    return result;
  }

  function isExternalHref(href) {
    return /^https?:\/\//i.test(href) || href.startsWith("//");
  }

  function rewriteLinks(baseDir, branch) {
    els.content.querySelectorAll("a[href]").forEach((link) => {
      const rawHref = (link.getAttribute("href") || "").trim();
      if (!rawHref) return;

      if (rawHref.startsWith("#")) {
        // Native hash links jump to headings that received GitHub-style ids below.
        return;
      }

      if (/^(mailto:|tel:)/i.test(rawHref)) return;

      if (isExternalHref(rawHref)) {
        if (rawHref.startsWith("//")) link.setAttribute("href", `https:${rawHref}`);
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
        return;
      }

      if (rawHref.startsWith("/")) {
        link.setAttribute("href", `https://github.com${rawHref}`);
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
        return;
      }

      const hashIndex = rawHref.indexOf("#");
      const hash = hashIndex >= 0 ? rawHref.slice(hashIndex + 1) : "";
      const pathPart = rawHref.split("#")[0].split("?")[0];
      if (!pathPart) return;

      const resolved = Site.normalizeRepoPath(baseDir, pathPart);
      if (!resolved) return;

      if (/\.(md|markdown)$/i.test(resolved) && Site.isSafeMarkdownPath(resolved)) {
        link.setAttribute("href", Site.projectPageUrl(repo.name, resolved, { hash }));
        link.dataset.internalMd = "1";
        link.dataset.mdPath = resolved;
      } else {
        const url = Site.githubBlobUrl(repoFullName(), branch, resolved);
        link.setAttribute("href", hash ? `${url}#${hash}` : url);
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      }
    });
  }

  function rewriteImages(baseDir, branch) {
    els.content.querySelectorAll("img").forEach((img) => {
      const src = img.getAttribute("src") || "";
      if (!src || src.startsWith("data:image/")) {
        img.setAttribute("loading", "lazy");
        img.setAttribute("decoding", "async");
        return;
      }

      if (/^https?:\/\//i.test(src)) {
        img.src = src.replace(/^http:\/\//i, "https://");
      } else if (src.startsWith("//")) {
        img.src = `https:${src}`;
      } else {
        const resolved = Site.normalizeRepoPath(baseDir, src);
        img.dataset.repoPath = resolved;
        img.src = Site.rawGithubUrl(repoFullName(), branch, resolved);
      }
      img.setAttribute("loading", "lazy");
      img.setAttribute("decoding", "async");
      img.setAttribute("referrerpolicy", "no-referrer");
    });
  }

  function prepareVideos(baseDir, branch) {
    els.content.querySelectorAll("video").forEach((video) => {
      video.setAttribute("controls", "");
      video.setAttribute("playsinline", "");
      video.setAttribute("preload", "metadata");
      video.removeAttribute("autoplay");
      const src = video.getAttribute("src") || "";
      if (src && !/^https?:\/\//i.test(src) && !src.startsWith("//") && !src.startsWith("data:")) {
        video.src = Site.rawGithubUrl(repoFullName(), branch, Site.normalizeRepoPath(baseDir, src));
      }

      // GitHub user-attachments links from READMEs are turned into <video>; when an
      // attachment is actually an image, our error handler swaps in an <img>.
      if (video.parentElement && !video.parentElement.classList.contains("media-frame")) {
        const frame = document.createElement("div");
        frame.className = "media-frame";
        const parent = video.parentElement;
        if (parent.tagName === "P" && parent.childElementCount === 1) {
          parent.replaceWith(frame);
        } else {
          parent.insertBefore(frame, video);
        }
        frame.appendChild(video);
      }
    });
  }

  function wrapTables() {
    els.content.querySelectorAll("table").forEach((table) => {
      if (table.parentElement.classList.contains("table-wrap")) return;
      const wrapper = makeElement("div", "table-wrap");
      wrapper.setAttribute("role", "region");
      wrapper.setAttribute("aria-label", "Table");
      wrapper.tabIndex = 0;
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });
  }

  function prepareCodeBlocks() {
    const aliases = {
      sh: "bash",
      shell: "bash",
      zsh: "bash",
      console: "bash",
      rs: "rust",
      kt: "kotlin",
      yml: "yaml",
      md: "markdown",
      toml: "ini",
    };

    els.content.querySelectorAll("pre").forEach((pre) => {
      if (pre.closest(".code-block")) return;
      const code = pre.querySelector("code") || pre;
      const className = code.className || "";
      const match = className.match(/(?:language-|lang-)([\w+#-]+)/i);
      const rawLang = match ? match[1].toLowerCase() : "";
      const mappedLang = aliases[rawLang] || rawLang;

      const wrapper = document.createElement("div");
      wrapper.className = "code-block";
      const header = makeElement("div", "code-header");
      header.appendChild(
        makeElement("span", "code-language", rawLang || Site.t("codeLabel"))
      );
      const copyButton = makeElement("button", "copy-code");
      copyButton.type = "button";
      copyButton.setAttribute("aria-label", Site.t("copyCode"));
      copyButton.appendChild(makeElement("span", "copy-label", Site.t("copyCode")));
      header.appendChild(copyButton);

      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.append(header, pre);

      if (
        window.hljs &&
        mappedLang &&
        typeof window.hljs.getLanguage === "function" &&
        window.hljs.getLanguage(mappedLang) &&
        code.textContent.length < 150_000
      ) {
        try {
          window.hljs.highlightElement(code);
        } catch {
          // Keep plain code if a language grammar fails.
        }
      }
    });
  }

  function prepareCheckboxes() {
    els.content.querySelectorAll('input[type="checkbox"]').forEach((input) => {
      input.disabled = true;
      const li = input.closest("li");
      if (li) li.classList.add("task-list-item");
    });
  }

  function detectMarkdownLanguage(markdown) {
    const prose = markdown
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/~~~[\s\S]*?~~~\n?/g, " ")
      .replace(/`[^`]*`/g, " ")
      .replace(/\]\([^)]+\)/g, "]")
      .replace(/https?:\/\/\S+/g, " ");
    const cyrillic = (prose.match(/[А-Яа-яЁё]/g) || []).length;
    const latin = (prose.match(/[A-Za-z]/g) || []).length;
    return cyrillic > 20 && cyrillic > latin * 0.2 ? "ru" : "en";
  }

  function updateLanguageNotice() {
    if (!currentMarkdownText) {
      els.notice.hidden = true;
      return;
    }
    const readmeLang = detectMarkdownLanguage(currentMarkdownText);
    const uiLang = Site.getLanguage();
    if (readmeLang !== uiLang) {
      els.noticeText.textContent = Site.t(
        uiLang === "ru" ? "readmeLangNoticeRu" : "readmeLangNoticeEn"
      );
      els.notice.hidden = false;
    } else {
      els.notice.hidden = true;
    }
  }

  function scrollAfterRender(targetHash, scrollTop) {
    const rawHash = targetHash || window.location.hash;
    const hash = rawHash.replace(/^#/, "");
    let decodedHash = hash;
    try {
      decodedHash = decodeURIComponent(hash);
    } catch {
      // Keep raw hash when URI encoding is malformed.
    }

    window.requestAnimationFrame(() => {
      if (decodedHash) {
        const target = document.getElementById(decodedHash);
        if (target) {
          target.scrollIntoView({ block: "start", behavior: "instant" });
          return;
        }
      }
      if (scrollTop) {
        const header = document.querySelector(".site-header");
        const toolbar = document.getElementById("markdown-toolbar");
        const stickyBottom = Math.max(
          header ? header.getBoundingClientRect().bottom : 0,
          toolbar ? toolbar.getBoundingClientRect().bottom : 0
        );
        const offset = stickyBottom + 16;
        const top = Math.max(0, els.markdownCard.getBoundingClientRect().top + window.scrollY - offset);
        window.scrollTo({ top, behavior: "instant" });
      }
    });
  }

  function renderMarkdown(markdown, filePath, branch, options = {}) {
    if (!window.marked || !window.DOMPurify) {
      renderMarkdownError();
      return;
    }

    currentMarkdownText = markdown;
    const preprocessed = transformBareAttachments(markdown);
    const dirtyHtml = window.marked.parse(preprocessed, { gfm: true, breaks: false });
    const cleanHtml = window.DOMPurify.sanitize(dirtyHtml, {
      FORBID_TAGS: ["style", "form", "iframe", "object", "embed", "base"],
      FORBID_ATTR: ["style", "autoplay", "srcset"],
      ADD_TAGS: ["video", "audio", "source", "picture"],
      ADD_ATTR: [
        "align",
        "width",
        "height",
        "controls",
        "muted",
        "loop",
        "playsinline",
        "preload",
        "loading",
        "type",
        "checked",
        "disabled",
      ],
    });

    els.content.innerHTML = cleanHtml;

    const sluggerState = Object.create(null);
    els.content.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((heading) => {
      const id = slugifyHeading(heading.textContent || "", sluggerState);
      heading.id = id;
      const anchor = document.createElement("a");
      anchor.className = "heading-anchor";
      anchor.href = `#${id}`;
      anchor.setAttribute("aria-label", Site.t("headingAnchor"));
      anchor.textContent = "#";
      heading.appendChild(anchor);
    });

    const baseDir = filePath.includes("/") ? filePath.slice(0, filePath.lastIndexOf("/")) : "";
    rewriteLinks(baseDir, branch);
    rewriteImages(baseDir, branch);
    prepareVideos(baseDir, branch);
    wrapTables();
    prepareCodeBlocks();
    prepareCheckboxes();
    updateLanguageNotice();

    els.content.setAttribute("aria-busy", "false");
    updatePageTitle();
    renderFileControls();
    scrollAfterRender(options.targetHash || "", options.scrollTop);
  }

  async function loadCurrentFile(options = {}) {
    if (!route.valid) return;
    const { pushHistory = false, targetHash = "", scrollTop = true } = options;

    if (!currentFile) currentFile = Site.chooseDefaultReadme(repo, Site.getLanguage());

    if (activeAbort) activeAbort.abort();
    activeAbort = new AbortController();
    const signal = activeAbort.signal;
    const token = ++loadCounter;

    if (pushHistory) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("repo", repo.name);
        url.searchParams.set("lang", Site.getLanguage());
        if (customFile) url.searchParams.set("file", currentFile);
        else url.searchParams.delete("file");
        url.hash = targetHash ? targetHash.replace(/^#/, "") : "";
        window.history.pushState({ file: currentFile }, "", url);
      } catch {
        // History updates are a convenience, never a blocker.
      }
    }

    currentSource = "";
    renderFileControls();
    renderLoading();

    try {
      const result = await Site.loadMarkdown({
        repo,
        branch: resolvedBranch,
        filePath: currentFile,
        signal,
        tryOtherBranches: repoIsPlaceholder,
      });
      if (token !== loadCounter || signal.aborted) return;

      resolvedBranch = result.branch || resolvedBranch;
      currentSource = result.source;
      renderMarkdown(result.text, result.filePath, resolvedBranch, { targetHash, scrollTop });
    } catch (error) {
      if (token !== loadCounter || signal.aborted) return;
      renderMarkdownError();
    }
  }

  function getMediaFallbackContainer(target) {
    return target.closest(".media-frame") || target.parentElement;
  }

  els.content.addEventListener(
    "error",
    (event) => {
      const target = event.target;
      if (!target || target.nodeType !== Node.ELEMENT_NODE) return;

      if (target.tagName === "VIDEO") {
        if (target.dataset.triedImage === "1") return;
        target.dataset.triedImage = "1";
        const src = target.getAttribute("src");
        if (!src) return;
        const img = document.createElement("img");
        img.src = src;
        img.alt = route.valid ? repo.name : "Preview";
        img.setAttribute("loading", "lazy");
        img.setAttribute("decoding", "async");
        img.setAttribute("referrerpolicy", "no-referrer");
        target.replaceWith(img);
        return;
      }

      if (target.tagName === "IMG") {
        if (target.dataset.failedHandled === "1") return;
        target.dataset.failedHandled = "1";
        const alt = (target.getAttribute("alt") || "").trim() || target.dataset.repoPath || "README";
        const fallback = makeElement("span", "broken-image");
        fallback.title = target.dataset.repoPath || target.src || alt;
        fallback.appendChild(makeElement("span", "", `${alt} · ${Site.t("imageUnavailable")}`));
        target.replaceWith(fallback);
      }
    },
    true
  );

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall back to execCommand below when clipboard permission is unavailable.
      }
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.className = "copy-textarea";
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    textarea.remove();
    return ok;
  }

  els.content.addEventListener("click", async (event) => {
    const copyButton = event.target.closest(".copy-code");
    if (copyButton) {
      const block = copyButton.closest(".code-block");
      const pre = block?.querySelector("pre");
      if (!pre) return;
      try {
        const ok = await copyText(pre.textContent || "");
        if (!ok) return;
        const label = copyButton.querySelector(".copy-label");
        copyButton.classList.add("copied");
        if (label) label.textContent = Site.t("copied");
        window.clearTimeout(copyButton._resetTimer);
        copyButton._resetTimer = window.setTimeout(() => {
          copyButton.classList.remove("copied");
          const currentLabel = copyButton.querySelector(".copy-label");
          if (currentLabel) currentLabel.textContent = Site.t("copyCode");
        }, 1800);
      } catch {
        // Clipboard permission denied — user can still select and copy manually.
      }
      return;
    }

    const link = event.target.closest("a[data-internal-md]");
    if (
      !link ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    const hrefAttr = link.getAttribute("href");
    const hashIndex = hrefAttr.indexOf("#");
    const hash = hashIndex >= 0 ? hrefAttr.slice(hashIndex + 1) : "";

    customFile = true;
    currentFile = link.dataset.mdPath;

    try {
      window.history.pushState({ file: currentFile }, "", hrefAttr);
    } catch {
      window.location.href = hrefAttr;
      return;
    }

    loadCurrentFile({ pushHistory: false, targetHash: hash, scrollTop: true });
  });

  els.fileSelect.addEventListener("change", () => {
    const nextFile = els.fileSelect.value;
    if (!nextFile || nextFile === currentFile) return;
    currentFile = nextFile;
    const defaultForLang = Site.chooseDefaultReadme(repo, Site.getLanguage());
    customFile = currentFile !== defaultForLang || /^(?:.*\/)?README\.(ru|en)/i.test(currentFile);
    loadCurrentFile({ pushHistory: true, targetHash: "", scrollTop: true });
  });

  els.backToTop.addEventListener("click", () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  window.addEventListener(
    "scroll",
    () => {
      els.backToTop.hidden = window.scrollY < 600;
    },
    { passive: true }
  );

  window.addEventListener("popstate", () => {
    if (!route.valid) return;
    const params = new URLSearchParams(window.location.search);
    const fileParam = params.get("file") || "";
    if (fileParam && Site.isSafeMarkdownPath(fileParam)) {
      customFile = true;
      currentFile = fileParam;
    } else {
      customFile = false;
      currentFile = Site.chooseDefaultReadme(repo, Site.getLanguage());
    }
    loadCurrentFile({ pushHistory: false, targetHash: window.location.hash, scrollTop: true });
  });

  Site.onLanguageChange(() => {
    updateContextLinks();
    if (!route.valid) {
      renderFatalError();
      return;
    }

    renderRepoMeta();
    renderFileControls();

    const preferred = Site.chooseDefaultReadme(repo, Site.getLanguage());
    if (!customFile && currentFile !== preferred) {
      currentFile = preferred;
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete("file");
        window.history.replaceState(window.history.state, "", url);
      } catch {
        // Ignore URL update restrictions.
      }
      loadCurrentFile({ pushHistory: false, targetHash: "", scrollTop: false });
      return;
    }

    // Re-render from the already loaded text so copy buttons and notices match the new UI language.
    if (currentMarkdownText && els.content.getAttribute("aria-busy") !== "true") {
      renderMarkdown(currentMarkdownText, currentFile, resolvedBranch, {
        targetHash: "",
        scrollTop: false,
      });
    } else if (els.content.getAttribute("aria-busy") === "true") {
      renderLoading();
    } else {
      updateLanguageNotice();
    }
  });

  // Initial render from the local snapshot — instant, works offline and over file://.
  updateContextLinks();
  if (!route.valid) {
    renderFatalError();
  } else {
    renderRepoMeta();
    renderFileControls();
    loadCurrentFile({ pushHistory: false, targetHash: window.location.hash, scrollTop: false });

    if (repoIsPlaceholder) {
      Site.fetchRepoMetadata(route.repoName, route.fullName)
        .then((metadata) => {
          if (!metadata || metadata.name.toLowerCase() !== route.repoName.toLowerCase()) return;
          repo = metadata;
          repoIsPlaceholder = false;
          resolvedBranch = repo.default_branch || resolvedBranch;
          renderRepoMeta();
          renderFileControls();
        })
        .catch(() => {
          // README loading already tries both main and master branches without the API.
        });
    }

    // Refresh metadata/stars/list of READMEs quietly when API budget allows.
    Site.refreshLiveData({ force: false })
      .then((liveData) => {
        if (liveData.profile?.name) profileName = liveData.profile.name;
        const found = (liveData.repos || []).find(
          (item) => item.name.toLowerCase() === route.repoName.toLowerCase()
        );
        if (found) {
          const branchChanged = found.default_branch && found.default_branch !== resolvedBranch;
          repo = found;
          repoIsPlaceholder = false;
          if (branchChanged) {
            resolvedBranch = found.default_branch;
            if (!customFile) currentFile = Site.chooseDefaultReadme(repo, Site.getLanguage());
            renderRepoMeta();
            renderFileControls();
            loadCurrentFile({ pushHistory: false, targetHash: window.location.hash, scrollTop: false });
          } else {
            renderRepoMeta();
            renderFileControls();
            updatePageTitle();
          }
        } else {
          updatePageTitle();
        }
      })
      .catch(() => {
        updatePageTitle();
      });
  }
})();
