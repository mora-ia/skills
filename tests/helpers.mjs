import { mkdtemp, cp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Copies skills/ and catalog/ into a temp dir (outside git) so tests can mutate them. */
export async function fixture() {
  const dir = await mkdtemp(join(tmpdir(), "mora-skills-"));
  await cp(join(ROOT, "skills"), join(dir, "skills"), { recursive: true });
  await cp(join(ROOT, "catalog"), join(dir, "catalog"), { recursive: true });
  return {
    dir,
    path: (p) => join(dir, p),
    read: (p) => readFile(join(dir, p), "utf8"),
    write: (p, s) => writeFile(join(dir, p), s),
    edit: async (p, from, to) => {
      const s = await readFile(join(dir, p), "utf8");
      if (!s.includes(from)) throw new Error(`fixture edit: "${from}" not in ${p}`);
      await writeFile(join(dir, p), s.replace(from, to));
    },
    cleanup: () => rm(dir, { recursive: true, force: true }),
  };
}
