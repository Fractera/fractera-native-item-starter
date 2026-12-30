// 🔒 A rough version of the rule, only for `proxy.ts`: it runs in the Edge runtime, where `node:fs` does not exist.
// The real rule (`auth-bypass.ts`) reads the mode flag from the env file, because the copy in process memory can go stale.
// ✗ A stale copy in memory has opened the whole perimeter to the internet.
// A stale `true` here only lets a request reach a handler that answers 401 itself. A stale `false` in IP mode gives an extra 401 at onboarding.
// 🚫 Do not import this file anywhere but `proxy.ts`. Every real access decision takes `shouldBypassAuth` from `auth-bypass.ts`.
export function shouldBypassAuthEdge(): boolean {
  return process.env.NODE_ENV === "development"
      || process.env.FRACTERA_IP_NODOMAIN_MODE === "true";
}
