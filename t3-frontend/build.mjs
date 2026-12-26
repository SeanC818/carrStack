import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { homedir, tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
// Windows keeps the client in server.asar; macOS keeps it in the .app's app.asar.
function defaultResources() {
  if (process.platform === "win32") return join(process.env.LOCALAPPDATA, "Programs", "t3code", "resources");
  if (process.platform === "darwin") {
    for (const dir of ["/Applications", join(homedir(), "Applications")]) {
      if (!existsSync(dir)) continue;
      const app = readdirSync(dir).filter((name) => /^T3 Code.*\.app$/.test(name)).sort()[0];
      if (app) return join(dir, app, "Contents", "Resources");
    }
  }
  throw new Error("T3 Code not found: set T3_APP_RESOURCES to the app's resources folder");
}
const appResources = process.env.T3_APP_RESOURCES ?? defaultResources();
const serverAsar = ["server.asar", "app.asar"].map((name) => join(appResources, name)).find(existsSync);
const out = join(here, "frontend");
const tags = ['<script src="/limits-tap.js"></script>', '<script src="/commits.js" defer></script>'];

if (!serverAsar) throw new Error(`server.asar or app.asar not found in ${appResources}`);

const work = mkdtempSync(join(tmpdir(), "t3-frontend-"));
try {
  execFileSync("npx", ["-y", "@electron/asar", "extract", `"${serverAsar}"`, `"${work}"`], { stdio: "inherit", shell: true });
  const client = join(work, "apps", "server", "dist", "client");
  rmSync(out, { recursive: true, force: true });
  cpSync(client, out, { recursive: true });
} finally {
  rmSync(work, { recursive: true, force: true });
}

cpSync(join(here, "commits.js"), join(out, "commits.js"));
cpSync(join(here, "limits-tap.js"), join(out, "limits-tap.js"));
cpSync(join(here, "icons"), join(out, "icons"), { recursive: true });
const indexPath = join(out, "index.html");
const html = readFileSync(indexPath, "utf8");
if (!html.includes("</head>")) throw new Error("index.html has no </head>");
writeFileSync(indexPath, html.replace("</head>", `  ${tags.join("\n    ")}\n  </head>`));
console.log(`Custom frontend ready: ${out}`);
