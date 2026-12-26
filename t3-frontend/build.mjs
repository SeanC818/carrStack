import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appResources = process.env.T3_APP_RESOURCES ?? join(process.env.LOCALAPPDATA, "Programs", "t3code", "resources");
const serverAsar = join(appResources, "server.asar");
const out = join(here, "frontend");
const tags = ['<script src="/limits-tap.js"></script>', '<script src="/commits.js" defer></script>'];

if (!existsSync(serverAsar)) throw new Error(`server.asar not found at ${serverAsar}`);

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
