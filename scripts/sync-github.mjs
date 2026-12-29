#!/usr/bin/env node
/**
 * Downloads public profile/repository metadata and README files from GitHub
 * into data/github-data.js. That local snapshot is the instant-loading fallback
 * for the site; in the browser the site also refreshes metadata from GitHub live.
 *
 * Usage:
 *   node scripts/sync-github.mjs
 *
 * Authentication (optional locally, recommended to avoid REST rate limits):
 *   Uses an existing `gh auth login` session, or GITHUB_TOKEN / GH_TOKEN env var.
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = join(ROOT, "data", "github-data.js");
const USERNAME = process.env.GITHUB_USERNAME || "nikzernyshkin";
const API_BASE = "https://api.github.com";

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
  PHP: "#4F5D95",
  Ruby: "#701516",
  Nix: "#7e7eff",
  Dockerfile: "#384d54",
  Vue: "#41b883",
  Svelte: "#ff3e00",
};

function readPreviousSnapshot() {
  try {
    const text = readFileSync(OUTPUT, "utf8");
    const match = text.match(/window\.GITHUB_SNAPSHOT\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
    return match ? JSON.parse(match[1]) : null;
  } catch {
    return null;
  }
}

function hasGhCli() {
  try {
    execFileSync("gh", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

const ghAvailable = hasGhCli();
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";

async function apiFetch(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}/${endpoint.replace(/^\//, "")}`, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "nikzernyshkin-portfolio-sync",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${endpoint}: HTTP ${response.status} ${body.slice(0, 160)}`);
  }
  return response.json();
}

async function ghJson(endpoint, flags = []) {
  const out = execFileSync("gh", ["api", endpoint, ...flags], {
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });
  return JSON.parse(out);
}

async function api(endpoint) {
  if (token) return apiFetch(endpoint);
  if (ghAvailable) {
    try {
      return await ghJson(endpoint);
    } catch {
      // Fall back to unauthenticated HTTPS below.
    }
  }
  return apiFetch(endpoint);
}

async function graphql(query) {
  if (token) {
    const data = await apiFetch("graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    if (data.errors) throw new Error(JSON.stringify(data.errors));
    return data.data;
  }
  if (ghAvailable) {
    return ghJson("graphql", ["-f", `query=${query}`]).then((r) => {
      if (r.errors) throw new Error(JSON.stringify(r.errors));
      return r.data;
    });
  }
  throw new Error("GraphQL needs GITHUB_TOKEN or authenticated gh CLI");
}

async function fetchRawMarkdown(fullName, branch, filePath) {
  const url = `https://raw.githubusercontent.com/${fullName}/${encodeURIComponent(branch)}/${encodePath(filePath)}`;
  const response = await fetch(url, {
    headers: { "User-Agent": "nikzernyshkin-portfolio-sync" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`raw ${fullName}/${filePath}: HTTP ${response.status}`);
  return response.text();
}

function encodePath(path) {
  return path.split("/").map(encodeURIComponent).join("/");
}

const README_RE = /^readme(?:[._-](?:ru|ru[-_]ru|en|en[-_]us))?\.(?:md|markdown)$/i;

function isIgnoredTreePath(path) {
  return /^(node_modules|vendor|build|dist|\.gradle|\.git|target)\//i.test(path) || /\/(node_modules|build|\.gradle)\//i.test(path);
}

function depth(path) {
  return path.split("/").length;
}

function sortReadmePaths(paths, preferred) {
  return [...new Set(paths)].sort((a, b) => {
    if (a === preferred) return -1;
    if (b === preferred) return 1;
    if (a.toLowerCase() === "readme.md") return -1;
    if (b.toLowerCase() === "readme.md") return 1;
    const d = depth(a) - depth(b);
    return d !== 0 ? d : a.localeCompare(b);
  });
}

async function collectRepoData(repo) {
  const fullName = repo.full_name;
  const branch = repo.default_branch || "main";
  let rootEntries = [];
  try {
    const contents = await api(`repos/${fullName}/contents?ref=${encodeURIComponent(branch)}`);
    if (Array.isArray(contents)) rootEntries = contents;
  } catch (error) {
    console.warn(`! Could not list root of ${fullName}: ${error.message}`);
  }

  let readmePaths = rootEntries
    .filter((entry) => entry.type === "file" && README_RE.test(entry.name))
    .map((entry) => entry.name);

  if (readmePaths.length === 0) {
    try {
      const tree = await api(`repos/${fullName}/git/trees/${encodeURIComponent(branch)}?recursive=1`);
      readmePaths = (tree.tree || [])
        .filter((item) => item.type === "blob" && README_RE.test(item.path.split("/").pop()) && !isIgnoredTreePath(item.path))
        .map((item) => item.path);
    } catch (error) {
      console.warn(`! Could not search tree of ${fullName}: ${error.message}`);
    }
  }

  readmePaths = sortReadmePaths(readmePaths, "README.md").slice(0, 6);
  if (readmePaths.length === 0) readmePaths = ["README.md"];

  const files = {};
  for (const path of readmePaths.slice(0, 4)) {
    try {
      files[path] = await fetchRawMarkdown(fullName, branch, path);
    } catch (error) {
      console.warn(`! README fetch failed (${fullName}/${path}): ${error.message}`);
    }
  }

  return {
    readme_files: sortReadmePaths(Object.keys(files), readmePaths[0]),
    files,
  };
}

async function mapPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await fn(items[index], index);
    }
  });
  await Promise.all(workers);
  return results;
}

function decodeHtmlEntities(text) {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function main() {
  const previous = readPreviousSnapshot();
  console.log(`Syncing GitHub profile @${USERNAME}…`);

  const [profile, rawRepos, socials, graph] = await Promise.all([
    api(`users/${encodeURIComponent(USERNAME)}`),
    api(`users/${encodeURIComponent(USERNAME)}/repos?per_page=100&sort=updated&type=all`),
    api(`users/${encodeURIComponent(USERNAME)}/social_accounts`).catch(() => []),
    graphql(`query { user(login: "${USERNAME}") { status { emoji emojiHTML message } } }`)
      .then((data) => data.user)
      .catch(() => null),
  ]);

  const publicRepos = (Array.isArray(rawRepos) ? rawRepos : []).filter(
    (repo) => !repo.private && repo.visibility !== "private" && !repo.disabled
  );

  console.log(`Found ${publicRepos.length} public repositories. Fetching README files…`);
  const details = await mapPool(publicRepos, 4, async (repo) => {
    try {
      return await collectRepoData(repo);
    } catch (error) {
      console.warn(`! Keeping cached details for ${repo.full_name}: ${error.message}`);
      return null;
    }
  });

  const previousReadmes = previous?.readmes || {};
  const previousRepos = new Map((previous?.repos || []).map((r) => [r.full_name, r]));

  const readmes = {};
  const repos = publicRepos.map((repo, index) => {
    const detail = details[index];
    const oldRepo = previousRepos.get(repo.full_name);
    const files = { ...(previousReadmes[repo.name] || {}), ...(detail?.files || {}) };
    // Remove README paths that no longer exist in the repository root listing.
    const currentPaths = detail ? detail.readme_files : oldRepo?.readme_files || Object.keys(files);
    const filteredFiles = {};
    for (const path of currentPaths) {
      if (files[path] !== undefined) filteredFiles[path] = files[path];
      else if (files[path.toLowerCase()] !== undefined) filteredFiles[path] = files[path.toLowerCase()];
    }
    readmes[repo.name] = filteredFiles;

    const license = typeof repo.license === "string" ? repo.license : repo.license?.spdx_id || null;
    return {
      name: repo.name,
      full_name: repo.full_name,
      description: repo.description || "",
      html_url: repo.html_url,
      homepage: repo.homepage || "",
      fork: Boolean(repo.fork),
      archived: Boolean(repo.archived),
      language: repo.language || "",
      language_color: LANGUAGE_COLORS[repo.language] || "#8b949e",
      stargazers_count: repo.stargazers_count || 0,
      forks_count: repo.forks_count || 0,
      open_issues_count: repo.open_issues_count || 0,
      topics: Array.isArray(repo.topics) ? repo.topics : [],
      license: license && license !== "NOASSERTION" ? license : null,
      default_branch: repo.default_branch || "main",
      pushed_at: repo.pushed_at,
      updated_at: repo.updated_at,
      created_at: repo.created_at,
      readme_files: currentPaths.length ? currentPaths : ["README.md"],
    };
  });

  const statusMessage = graph?.status?.message?.trim() || "";
  const statusEmoji = graph?.status?.emojiHTML
    ? decodeHtmlEntities(graph.status.emojiHTML.replace(/<[^>]*>/g, "").trim())
    : "";

  const snapshot = {
    version: 1,
    syncedAt: new Date().toISOString(),
    profile: {
      login: profile.login || USERNAME,
      name: profile.name || USERNAME,
      avatar_url: profile.avatar_url,
      html_url: profile.html_url || `https://github.com/${USERNAME}`,
      bio: profile.bio || "",
      location: profile.location || "",
      company: profile.company || "",
      blog: profile.blog || "",
      public_repos: profile.public_repos ?? repos.length,
      followers: profile.followers ?? 0,
      following: profile.following ?? 0,
      created_at: profile.created_at || null,
      updated_at: profile.updated_at || null,
      status: statusMessage ? { emoji: statusEmoji || "", message: statusMessage } : null,
    },
    socials: (Array.isArray(socials) ? socials : [])
      .filter((s) => typeof s?.url === "string" && /^https?:\/\//i.test(s.url))
      .map((s) => ({ provider: String(s.provider || "link"), url: s.url })),
    repos,
    readmes,
  };

  mkdirSync(dirname(OUTPUT), { recursive: true });
  const payload =
    "// Generated by scripts/sync-github.mjs — do not edit manually.\n" +
    "// Refresh with: node scripts/sync-github.mjs\n" +
    `window.GITHUB_SNAPSHOT = ${JSON.stringify(snapshot, null, 2).replace(/</g, "\\u003c")};\n`;

  const tmp = `${OUTPUT}.tmp`;
  writeFileSync(tmp, payload, "utf8");
  renameSync(tmp, OUTPUT);
  const readmeCount = Object.values(readmes).reduce((sum, files) => sum + Object.keys(files).length, 0);
  console.log(`Saved ${OUTPUT} (${repos.length} repos, ${readmeCount} README snapshots).`);
}

main().catch((error) => {
  console.error(`Sync failed: ${error.message}`);
  process.exitCode = 1;
});
