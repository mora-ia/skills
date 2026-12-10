// Mora authoring + public-safety rules, on top of the Agent Skills spec check.
// Pure function over a repo root so tests can run it against fixtures.
// See docs/AUTHORING.md for the reasoning behind each rule.
import { readdir, readFile, access } from "node:fs/promises";
import { join, dirname, resolve, relative, sep } from "node:path";
import { execFileSync } from "node:child_process";
import yaml from "js-yaml";

export const MAX_BODY_LINES = 150;
export const MAX_DESCRIPTION = 1024;
export const DOMAIN_SECTIONS = ["Before you start", "Tools", "Workflow", "Rules", "Output", "Related skills"];
export const PUBLIC_ENDPOINT = "https://api.mora.mobi/v1/mcp";
const TOOL_RE = /mora\.core\.[a-z0-9_]+/g;
const CAMEL_RE = /`([a-z]+[A-Z][A-Za-z0-9]*)(?=`|:)/g;

// This repo is public: no secrets, internal service names, internal hosts/ports, or private auth headers.
export const SECRET_PATTERNS = [
  [/\bsk-[A-Za-z0-9_-]{16,}/, "API secret key"],
  [/\bgh[pousr]_[A-Za-z0-9]{20,}/, "GitHub token"],
  [/\bAKIA[0-9A-Z]{16}\b/, "AWS access key"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
  [/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./, "JWT"],
  [/\b(password|passwd|secret|api[_-]?key)\s*[:=]\s*["']?[^\s"'`]{8,}/i, "credential assignment"],
  [/postgres(ql)?:\/\/[^\s]+@/i, "database URL with credentials"],
];
export const INTERNAL_TERMS = [
  /core-api/i, /ia-mora/i, /onrender\.com/i, /\brender\.yaml\b/i, /cms-manager/i,
  /\blocalhost\b/i, /\b127\.0\.0\.1\b/, /\b0\.0\.0\.0\b/,
  /:(8080|10000|5432|54330|6379|8108)\b/, /\bX-(Api-Key|Actor-Id|Organization-Id)\b/i,
  /\b(typesense|redis|supabase|neon\.tech)\b/i, /\bpostgres(ql)?\b/i,
];
// Files that must contain the patterns above in order to detect them.
const SAFETY_SKIP = new Set(["package-lock.json", "scripts/lib/lint.mjs"]);
const TEXT_EXT = /\.(md|mdx|ya?ml|json|mjs|js|ts|txt|sh)$|(^|\/)(\.gitignore|\.npmrc|LICENSE)$/;

const exists = (p) => access(p).then(() => true, () => false);
const posix = (p) => p.split(sep).join("/");

async function walk(dir, filter) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".git") continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p, filter)));
    else if (filter(p)) out.push(p);
  }
  return out;
}

async function repoFiles(root) {
  try {
    const out = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
      cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"],
    });
    // Only trust git when root is the repo top level (fixtures inside the repo are not).
    const top = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: root, encoding: "utf8" }).trim();
    if (resolve(top) === resolve(root)) return out.split("\n").filter(Boolean);
  } catch {}
  return (await walk(root, () => true)).map((p) => posix(relative(root, p)));
}

export function parseSkill(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return null;
  return { frontmatter: yaml.load(m[1]), body: m[2] };
}

export function section(body, title) {
  const part = body.split(/\n## /).find((s) => s.startsWith(`${title}\n`));
  return part ?? "";
}

export async function lint(root) {
  const errors = [];
  const fail = (scope, msg) => errors.push(`${scope}: ${msg}`);
  const skillsRoot = join(root, "skills");
  const catalogDoc = JSON.parse(await readFile(join(root, "catalog/tools.json"), "utf8"));
  const catalog = catalogDoc.tools;
  const fields = new Set(catalogDoc.fields ?? []);
  // Keys of the bodies sent inside `bodyJson` (PropertyBody, DevelopmentBody): valid names, never tool params.
  const bodyFields = new Set(Object.values(catalogDoc.bodyFields ?? {}).flat());
  const allParams = new Set(Object.values(catalog).flatMap((t) => t.params ?? []));
  const byShort = new Map(Object.keys(catalog).map((id) => [id.split(".").pop(), id]));
  const dirs = (await readdir(skillsRoot, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  const referenced = new Set();

  for (const name of dirs) {
    const dir = join(skillsRoot, name);
    if (!(await exists(join(dir, "SKILL.md")))) { fail(name, "missing SKILL.md"); continue; }
    const parsed = parseSkill(await readFile(join(dir, "SKILL.md"), "utf8"));
    if (!parsed) { fail(name, "missing frontmatter"); continue; }
    const { frontmatter: fm, body } = parsed;
    const desc = String(fm.description ?? "").trim();

    // Routing: hosts pick skills from name + description only.
    if (desc.length > MAX_DESCRIPTION) fail(name, `description is ${desc.length} chars (max ${MAX_DESCRIPTION})`);
    if (!/\bUse when\b/.test(desc)) fail(name, 'description must contain "Use when"');
    if (!/\bDo not use\b/.test(desc)) fail(name, 'description must contain "Do not use"');
    if (/^(I|You|We)\b/.test(desc)) fail(name, "description must be third person");
    if (!/^\d+\.\d+\.\d+$/.test(String(fm.metadata?.version ?? ""))) fail(name, "metadata.version must be semver");
    if (!String(fm.compatibility ?? "").includes(PUBLIC_ENDPOINT)) fail(name, `compatibility must name ${PUBLIC_ENDPOINT}`);

    // Progressive disclosure.
    const lines = body.split("\n").length;
    if (lines > MAX_BODY_LINES) fail(name, `SKILL.md body is ${lines} lines (max ${MAX_BODY_LINES})`);

    // Consistent shape and connection essentials in every domain skill.
    if (name !== "mora-core") {
      for (const s of DOMAIN_SECTIONS) if (!body.includes(`\n## ${s}\n`)) fail(name, `missing section "## ${s}"`);
      const before = section(body, "Before you start");
      for (const must of [PUBLIC_ENDPOINT, "443", "idempotencyKey"]) {
        if (!before.includes(must)) fail(name, `"## Before you start" must mention ${must}`);
      }
    }

    // Tools: must exist; owned tools must be in "## Tools"; reserved tools only as a prohibition.
    const toolsSection = section(body, "Tools");
    for (const file of await walk(dir, (p) => p.endsWith(".md"))) {
      const rel = posix(relative(root, file));
      const text = await readFile(file, "utf8");
      text.split("\n").forEach((line, i) => {
        // Inputs: a camelCase name must be a live MCP param or a known response field. On a line that
        // names exactly one tool, it must be that tool's param (catches renamed or misattributed params).
        const named = new Set(line.match(TOOL_RE) ?? []);
        for (const [, s] of line.matchAll(/`([a-z0-9_]+)`/g)) if (s.includes("_") && byShort.has(s)) named.add(byShort.get(s));
        for (const [, token] of line.matchAll(CAMEL_RE)) {
          if (fields.has(token) || bodyFields.has(token)) continue;
          if (!allParams.has(token)) fail(name, `unknown param or field \`${token}\` in ${rel}:${i + 1}`);
          else if (named.size === 1) {
            const only = [...named][0];
            if (catalog[only]?.params && !catalog[only].params.includes(token)) {
              fail(name, `\`${token}\` is not an input of ${only} in ${rel}:${i + 1}`);
            }
          }
        }
        for (const id of line.match(TOOL_RE) ?? []) {
          referenced.add(id);
          if (!catalog[id]) fail(name, `unknown tool ${id} in ${rel}:${i + 1}`);
          else if (catalog[id].reserved && name !== "mora-core" && !/(do not|don't|never) call|reserved/i.test(line)) {
            fail(name, `reserved tool ${id} used in ${rel}:${i + 1}`);
          }
        }
      });
      for (const [, href] of text.matchAll(/\]\(([^)]+)\)/g)) {
        if (/^(https?:|#|mailto:)/.test(href)) continue;
        if (file.endsWith("SKILL.md") && href.split("/").length > 2) fail(name, `link nested too deep: ${href}`);
        if (!(await exists(resolve(dirname(file), href)))) fail(name, `broken link ${href} in ${rel}`);
      }
    }
    const workflow = section(body, "Workflow");
    let ownsWrite = false;
    for (const [id, t] of Object.entries(catalog)) {
      if (t.owner !== name || t.reserved) continue;
      if (!toolsSection.includes(`\`${id}\``)) fail(name, `owned tool ${id} missing from "## Tools"`);
      if (t.kind === "write") {
        ownsWrite = true;
        const short = id.split(".").pop();
        if (!workflow.includes(short)) fail(name, `write tool ${id} not covered in "## Workflow"`);
      }
    }
    if (ownsWrite && !/confirm/i.test(workflow)) fail(name, '"## Workflow" has write tools but no confirmation step');

    // OpenAI/Codex UI metadata.
    const oa = join(dir, "agents/openai.yaml");
    if (!(await exists(oa))) fail(name, "missing agents/openai.yaml");
    else {
      const meta = yaml.load(await readFile(oa, "utf8"));
      for (const k of ["display_name", "short_description", "default_prompt"]) {
        if (!meta?.interface?.[k]) fail(name, `agents/openai.yaml missing interface.${k}`);
      }
    }
  }

  for (const [id, t] of Object.entries(catalog)) {
    if (!dirs.includes(t.owner)) fail("catalog", `${id} owner "${t.owner}" is not a skill`);
    if (!["read", "write"].includes(t.kind)) fail("catalog", `${id} kind must be read or write`);
    if (!Array.isArray(t.params)) fail("catalog", `${id} needs params (input names from tools/list)`);
    if (!t.reserved && !referenced.has(id)) fail("catalog", `${id} is not documented in any skill`);
  }

  for (const f of await repoFiles(root)) {
    if (SAFETY_SKIP.has(f) || f.startsWith("node_modules/") || !TEXT_EXT.test(f)) continue;
    const full = join(root, f);
    if (!(await exists(full))) continue;
    const text = await readFile(full, "utf8");
    text.split("\n").forEach((line, i) => {
      for (const [re, label] of SECRET_PATTERNS) if (re.test(line)) fail("public-safety", `${f}:${i + 1} looks like a ${label}`);
      for (const re of INTERNAL_TERMS) if (re.test(line)) fail("public-safety", `${f}:${i + 1} mentions internal term ${re}`);
    });
  }

  return { errors, skills: dirs, tools: Object.keys(catalog).length };
}
