// One check of a config at read time, for all configs. The compiler sees the shape only at the build, and the file is written later:
// by a program, by hand, or it comes from an old server. The check is gentle, so that one wrong letter does not give a white screen:
// 🔒 an unknown key passes, since the writer of the file may be newer than the slot (the schemas are `loose` for this);
// 🔒 a known key of a wrong type falls back to its own default, key by key, not the whole file;
// 🔒 the file is never rewritten after the check.

import type { ZodType } from "zod";

/** The value at a path like `["seo","social","twitter"]`; `undefined` when there is no such path. */
function getPath(source: unknown, path: readonly PropertyKey[]): unknown {
  let cur: unknown = source;
  for (const key of path) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<PropertyKey, unknown>)[key];
  }
  return cur;
}

/** Set a value at a path, copying only the branch it touches. */
function setPath<T>(source: T, path: readonly PropertyKey[], value: unknown): T {
  if (path.length === 0) return value as T;
  const [head, ...rest] = path;
  if (Array.isArray(source)) {
    const copy = [...source] as unknown[];
    const idx = Number(head);
    copy[idx] = setPath(copy[idx], rest, value);
    return copy as unknown as T;
  }
  const base = (source && typeof source === "object" ? source : {}) as Record<PropertyKey, unknown>;
  return { ...base, [head]: setPath(base[head], rest, value) } as unknown as T;
}

/**
 * Check a value against the schema and replace each mismatch with its default.
 * `label` goes into the warning, so that the log shows which file is broken.
 */
export function validateConfig<T>(
  schema: ZodType<T>,
  value: unknown,
  defaults: T,
  label: string,
): T {
  const first = schema.safeParse(value);
  if (first.success) return first.data;

  let patched = value;
  const healed: string[] = [];
  for (const issue of first.error.issues) {
    if (issue.path.length === 0) return defaults;
    patched = setPath(patched, issue.path, getPath(defaults, issue.path));
    healed.push(issue.path.join("."));
  }

  const second = schema.safeParse(patched);
  warnOnce(label, healed, second.success);
  return second.success ? second.data : defaults;
}

// The warning is printed ONCE for the same set of keys: the config is read on every request,
// and one broken file would flood the server log with thousands of equal lines in a minute.
const warned = new Set<string>();

function warnOnce(label: string, keys: string[], recovered: boolean): void {
  const mark = `${label}:${keys.join(",")}:${recovered}`;
  if (warned.has(mark)) return;
  warned.add(mark);
  const where = keys.length ? keys.join(", ") : "the whole file";
  console.warn(
    recovered
      ? `[config] ${label}: values that do not match the schema were replaced with defaults: ${where}. The file is not changed, fix it in the panel.`
      : `[config] ${label}: the file does not match the schema, the app runs on defaults. Fix it in the panel.`,
  );
}
