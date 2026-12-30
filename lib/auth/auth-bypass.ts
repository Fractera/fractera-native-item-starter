import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// 🔒 The mode flag is read from the file: process memory can keep an old `true` (a restart with `--update-env` passes it to a child process).
// `dotenv`/Next do not overwrite a variable already in `process.env`. The environment is only the fallback when the file has no such key.
// ✗ With a stale `true`, `getSession()` gave `demo@local` with the role `architect` to any made-up `authjs.session-token` cookie.
// The proxy only checks that the cookie exists. The rule has twins in `ai-workspace`, so a change is needed in all four:
// `services/auth/lib/auth-bypass.ts`, `services/data/auth-bypass.js`, `bridges/app/lib/auth-bypass.ts`.

const ENV_FILE = process.env.FRACTERA_ENV_FILE ?? join(process.cwd(), ".env.local");

// The value lives up to five seconds and follows the file's edit time: a mode switch takes effect without a restart of the app.
const TTL_MS = 5_000;
let cachedValue: string | null = null;
let cachedMtime = -1;
let cachedAt = 0;

function flagFromFile(): string | null {
  const now = Date.now();
  if (now - cachedAt < TTL_MS) return cachedValue;
  cachedAt = now;
  try {
    const mtime = statSync(ENV_FILE).mtimeMs;
    if (mtime === cachedMtime) return cachedValue;
    cachedMtime = mtime;
    const match = readFileSync(ENV_FILE, "utf8").match(/^FRACTERA_IP_NODOMAIN_MODE=(.*)$/m);
    cachedValue = match ? match[1].trim().replace(/^["']|["']$/g, "") : null;
  } catch {
    cachedMtime = -1;
    cachedValue = null;
  }
  return cachedValue;
}

export function shouldBypassAuth(): boolean {
  if (process.env.NODE_ENV === "development") return true;
  const fromFile = flagFromFile();
  if (fromFile !== null) return fromFile === "true";
  return process.env.FRACTERA_IP_NODOMAIN_MODE === "true";
}
