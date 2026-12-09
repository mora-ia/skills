// Pure helpers for scripts/check-catalog-sync.mjs (tested in tests/catalog-sync.test.mjs).
const TOOL_RE = /mora\.core\.[a-z0-9_]+/g;

/** Reads a saved tools/list response (ids + params) or plain text (ids only). */
export function parseServerTools(text) {
  const trimmed = text.replace(/^\s*(event:[^\n]*\n)?\s*data:\s*/, "").trim();
  try {
    const json = JSON.parse(trimmed);
    const list = json?.result?.tools ?? json?.tools;
    if (Array.isArray(list)) {
      const tools = new Map(list.map((t) => [t.name, Object.keys(t.inputSchema?.properties ?? {}).sort()]));
      return { tools, withParams: true };
    }
  } catch {}
  return { tools: new Map([...new Set(text.match(TOOL_RE) ?? [])].map((id) => [id, null])), withParams: false };
}

/** Catalog vs server. Reserved tools may be hidden from a user-scoped tools/list. */
export function compareCatalog(catalog, server) {
  const errors = [];
  const notes = [];
  for (const id of [...server.tools.keys()].sort()) {
    if (!catalog[id]) errors.push(`MISSING in catalog: ${id}`);
  }
  for (const [id, entry] of Object.entries(catalog)) {
    if (!server.tools.has(id)) {
      if (server.withParams) notes.push(`not visible in this tools/list (permission or channel): ${id}`);
      else errors.push(`NOT on server: ${id}`);
      continue;
    }
    const live = server.tools.get(id);
    if (!live) continue;
    const mine = [...(entry.params ?? [])].sort();
    const missing = live.filter((p) => !mine.includes(p));
    const stale = mine.filter((p) => !live.includes(p));
    if (missing.length) errors.push(`${id}: params missing in catalog: ${missing.join(", ")}`);
    if (stale.length) errors.push(`${id}: params not on server: ${stale.join(", ")}`);
  }
  return { errors, notes };
}
