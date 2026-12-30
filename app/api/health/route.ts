// @api report liveness and which build of this application answers
import { NextRequest, NextResponse } from "next/server";
import { fromOutside } from "@/lib/a2a/boundary";


// `ok`/`ts` say the process is alive now. The other fields say which build answers: without them an orphan server on the port looks the same.
// 🔒 The hash: `WEB4_COMMIT` first (`server.js` reads the live `git rev-parse` at start), then `NEXT_PUBLIC_GIT_COMMIT` from the build.
// The second one is the only source where `.git` is missing (zip download, `--depth 1` clone). With neither it is `null`, not an empty string.
// `builtAt` is the time of the build, set by `next.config.ts` (see `env` there).
// 🔒 `force-dynamic` is required: a frozen health answer always shows "alive", with `ts` and `pid` from build time.
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  // 🛑 A forced failure, to prove that the health watcher works.
  // It catches "the process is alive but pages are not served", which neither pm2 nor a container sees.
  // The variable is read inside the handler: read at module load, the value would be fixed, and only a restart could clear the failure.
  if (process.env.FRACTERA_HEALTH_FAIL === "1") {
    return NextResponse.json(
      { ok: false, reason: "FRACTERA_HEALTH_FAIL=1: a forced failure to test the guard" },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    ts: Date.now(),
    commit: process.env.WEB4_COMMIT || process.env.NEXT_PUBLIC_GIT_COMMIT || null,
    builtAt: process.env.NEXT_PUBLIC_BUILT_AT ?? null,
    startedAt: process.env.WEB4_STARTED_AT ?? null,
    // Port and pid are for debugging on the machine itself: whether the right process answers on the port where it is looked for.
    ...(fromOutside(req.headers) ? {} : { port: Number(process.env.PORT) || null, pid: process.pid }),
    mode: process.env.NODE_ENV === "production" ? "production" : "dev",
    langs: ["en"],

  });
}
