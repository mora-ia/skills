// Version policy: every relevant change ships with a version bump.
// - A skill folder that changed needs a higher metadata.version than on the base ref.
// - Any change under skills/, catalog/, or scripts/ needs a higher package.json version
//   and a matching "## [x.y.z]" entry in CHANGELOG.md.
import { execFileSync } from "node:child_process";
import { parseSkill } from "./lint.mjs";

export function parseSemver(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(String(v ?? ""));
  return m ? m.slice(1).map(Number) : null;
}

export function semverGt(a, b) {
  const x = parseSemver(a), y = parseSemver(b);
  if (!x || !y) return false;
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}

export const RELEASE_PATHS = /^(skills|catalog|scripts)\//;

/** Pure check, given changed paths and file readers for base and current trees. */
export function checkVersions({ changed, readBase, readCurrent }) {
  const errors = [];
  const skillsChanged = new Set(changed.filter((f) => f.startsWith("skills/")).map((f) => f.split("/")[1]));
  for (const name of [...skillsChanged].sort()) {
    const cur = readCurrent(`skills/${name}/SKILL.md`);
    if (cur == null) continue; // skill removed
    const curV = parseSkill(cur)?.frontmatter?.metadata?.version;
    const base = readBase(`skills/${name}/SKILL.md`);
    if (base == null) continue; // new skill: any valid version
    const baseV = parseSkill(base)?.frontmatter?.metadata?.version;
    if (!semverGt(curV, baseV)) errors.push(`skills/${name} changed but metadata.version ${curV} is not greater than ${baseV}`);
  }

  if (changed.some((f) => RELEASE_PATHS.test(f))) {
    const curPkg = JSON.parse(readCurrent("package.json")).version;
    const basePkgRaw = readBase("package.json");
    const basePkg = basePkgRaw ? JSON.parse(basePkgRaw).version : "0.0.0";
    if (!semverGt(curPkg, basePkg)) errors.push(`release paths changed but package.json version ${curPkg} is not greater than ${basePkg}`);
    const changelog = readCurrent("CHANGELOG.md") ?? "";
    if (!changelog.includes(`## [${curPkg}]`)) errors.push(`CHANGELOG.md has no "## [${curPkg}]" entry`);
  }
  return errors;
}

/** Git-backed wrapper: compares the working tree (incl. uncommitted and untracked files) to baseRef. */
export function checkRepoVersions(root, baseRef) {
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const changed = [
    ...git("diff", "--name-only", baseRef).split("\n"),
    ...git("ls-files", "--others", "--exclude-standard").split("\n"),
  ].filter(Boolean);
  const readBase = (p) => { try { return git("show", `${baseRef}:${p}`); } catch { return null; } };
  const readCurrent = (p) => { try { return execFileSync("cat", [p], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return null; } };
  return { changed, errors: checkVersions({ changed, readBase, readCurrent }) };
}

