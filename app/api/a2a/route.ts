// @api answer agent-to-agent JSON-RPC calls from neighbours holding the node key
import { NextRequest, NextResponse } from "next/server"
import { rpcError } from "@/lib/a2a/endpoint"
import { handleA2A } from "@/lib/a2a/sdk-server"
import { hiddenFrom } from "@/lib/a2a/boundary"
import { describeCall, logCall } from "@/lib/a2a/log"
import { nodeKeyOk } from "@/lib/node-key"

// The A2A endpoint (JSON-RPC binding, A2A v1.0), declared in `supportedInterfaces` of the card (`/.well-known/agent-card.json`).
// The logic is the official A2A SDK (`lib/a2a/sdk-server.ts`, the executor `lib/a2a/executor.ts`).
// Here: the protocol version (`A2A-Version`, §3.2.6: with no header the client counts as 0.3, which is not served here),
// the node key (`X-Node-Key`; without it HTTP 401 and a JSON-RPC error, §3.3.2 «Authentication Errors») and the JSON parsing.
export const dynamic = "force-dynamic"

const JSON_HEADERS = { "Content-Type": "application/json", "Cache-Control": "no-store" }

export async function POST(req: NextRequest) {
  // Every outcome, a refusal too, goes to the node log: the feed must show that a caller did not get through to the element.
  const t0 = performance.now()
  let body: unknown
  const reply = (answer: unknown, init: { status?: number; headers: Record<string, string> }) => {
    // Reads of a task state (GetTask, ListTasks) are not logged: the caller polls them, and the feed and Telegram would fill with repeats.
    // The tasks door logs the agent's answer as a TaskResult record.
    const method = (body as { method?: unknown } | undefined)?.method
    if (method !== "GetTask" && method !== "ListTasks") logCall({ ...describeCall(body, answer), httpStatus: init.status ?? 200, durationMs: performance.now() - t0, request: body, response: answer })
    return NextResponse.json(answer, init)
  }
  const raw = await req.text()
  try { body = JSON.parse(raw) } catch {
    body = raw.slice(0, 2000)
    return reply(rpcError(null, -32700, "Invalid JSON payload", "JSON_PARSE"), { headers: JSON_HEADERS })
  }
  const id = (body as { id?: unknown })?.id ?? null
  // The node boundary: an internal element (visibility `node`) cannot be called from outside: HTTP 403 (A2A §3.3.2 «Authorization Errors»).
  if (hiddenFrom(req.headers)) {
    return reply(rpcError(id, -32000, "Forbidden: this element serves only its own node", "NOT_VISIBLE_OUTSIDE_NODE", "fractera.ai"), { status: 403, headers: JSON_HEADERS })
  }
  // One key check for every door (lib/node-key.ts): the node key, an element's own key, a neighbour's pair key.
  if (!nodeKeyOk(req.headers.get("x-node-key"))) {
    return reply(rpcError(id, -32000, "Unauthenticated: send the node key, your element's own key or the pair key the core gives you for this element in the X-Node-Key header", "UNAUTHENTICATED", "fractera.ai"), {
      status: 401, headers: { ...JSON_HEADERS, "WWW-Authenticate": 'ApiKey header="X-Node-Key"' },
    })
  }
  const version = req.headers.get("a2a-version")?.trim() ?? ""
  if (!/^1\.\d+$/.test(version)) {
    return reply(rpcError(id, -32009, `A2A version «${version || "0.3 (no header)"}» is not supported; use A2A-Version: 1.0`, "VERSION_NOT_SUPPORTED"), { headers: JSON_HEADERS })
  }
  // The protocol is the official A2A SDK (lib/a2a/sdk-server.ts). The node's own guards above stay.
  return reply(await handleA2A(body, version), { headers: JSON_HEADERS })
}
