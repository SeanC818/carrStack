import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { DatabaseSync } from "node:sqlite";

const PORT = Number(process.env.T3_COMMITS_PORT ?? 47321);
const DB_PATH = join(process.env.T3CODE_HOME ?? join(homedir(), ".t3"), "userdata", "statev2.sqlite");
const ALLOWED_ORIGINS = new Set(["t3code://app", "http://127.0.0.1:3773", "http://localhost:3773"]);
const CACHE_MS = 5 * 60 * 1000;

let cache = { at: 0, value: null, pending: null };

function projectFolders() {
  const db = new DatabaseSync(DB_PATH, { readOnly: true });
  try {
    return db
      .prepare("select workspace_root from projection_projects where deleted_at is null and archived_at is null")
      .all()
      .map((row) => row.workspace_root)
      .filter((folder) => folder && existsSync(folder));
  } finally {
    db.close();
  }
}

function git(cwd, args) {
  return new Promise((resolve, reject) => {
    execFile("git", args, { cwd, windowsHide: true, maxBuffer: 16 * 1024 * 1024, timeout: 30000 }, (error, stdout) =>
      error ? reject(error) : resolve(stdout.trim()),
    );
  });
}

async function repoContributions(folder) {
  const root = await git(folder, ["rev-parse", "--show-toplevel"]).catch(() => null);
  if (!root) return null;
  const email = await git(root, ["config", "user.email"]).catch(() => "");
  if (!email) return { root, lines: [] };
  const log = await git(root, [
    "log",
    "--all",
    "--since=1.year.ago",
    `--author=${email}`,
    "--regexp-ignore-case",
    "--fixed-strings",
    "--format=%H %ad",
    "--date=short",
  ]).catch(() => "");
  return { root, lines: log ? log.split("\n") : [] };
}

async function computeContributions() {
  const results = await Promise.all(projectFolders().map(repoContributions));
  const seenRoots = new Set();
  const seenCommits = new Set();
  const days = {};
  let repos = 0;
  for (const result of results) {
    if (!result || seenRoots.has(result.root.toLowerCase())) continue;
    seenRoots.add(result.root.toLowerCase());
    repos++;
    for (const line of result.lines) {
      const [hash, day] = line.split(" ");
      if (!hash || !day || seenCommits.has(hash)) continue;
      seenCommits.add(hash);
      days[day] = (days[day] ?? 0) + 1;
    }
  }
  return { total: seenCommits.size, repos, days, generatedAt: new Date().toISOString() };
}

async function contributions(force) {
  if (!force && cache.value && Date.now() - cache.at < CACHE_MS) return cache.value;
  cache.pending ??= computeContributions()
    .then((value) => {
      cache = { at: Date.now(), value, pending: null };
      return value;
    })
    .catch((error) => {
      cache.pending = null;
      throw error;
    });
  return cache.pending;
}

function send(res, origin, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": origin ?? "*",
    "Access-Control-Allow-Private-Network": "true",
    Vary: "Origin",
  });
  res.end(JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    res.writeHead(403, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ error: "origin not allowed" }));
  }
  if (req.method === "OPTIONS") return send(res, origin, 204, {});
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (req.method !== "GET" || url.pathname !== "/contributions") return send(res, origin, 404, { error: "not found" });
  try {
    send(res, origin, 200, await contributions(url.searchParams.get("refresh") === "1"));
  } catch {
    send(res, origin, 500, { error: "could not read git history" });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`t3 contributions helper on http://127.0.0.1:${PORT}`);
  contributions(true).catch(() => {});
});
