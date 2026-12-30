// The address of the sign-in service on the person's own domain.
// ✗ With a tunnel to the site only, "Sign in" on a public domain leads to `http://127.0.0.1:24681/register`, on the visitor's own machine.
// 🔒 It is `.cjs` as it has three readers: the domain activation door, the service installer (else a reinstall brings loopback back), the node
// proxy.
// 🔒 The sign-in name is built from the zone: the free Cloudflare certificate covers `auth.example.com`, not `auth.site.example.com`.
// The cookie is set on `.example.com`. The one source is `logs/domain.json`. No file means no domain, and all stays on loopback: a lawful state.

const { readFileSync } = require('node:fs')
const { join } = require('node:path')

/** @returns {{ zone: string, siteHost: string, authHost: string } | null} */
function publicAuth(root) {
  let d
  try {
    // 🔒 The domain file belongs to the node, not the site. The site is in WEB4-ITEMS/core/root, and a built Next server moves into its build
    // folder.
    // From `process.cwd()` the node's file is not seen, and "Sign in" leads to `127.0.0.1:<port>`. The node installer gives the path:
    // NODE_DOMAIN_FILE.
    const file = process.env.NODE_DOMAIN_FILE || join(root, 'logs', 'domain.json')
    d = JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    return null
  }
  const zone = typeof d.zone === 'string' ? d.zone.trim().toLowerCase() : ''
  const siteHost = typeof d.hostname === 'string' ? d.hostname.trim().toLowerCase() : ''
  if (!zone || !siteHost || !d.authRouted) return null
  return { zone, siteHost, authHost: `auth.${zone}` }
}

/**
 * Environment values of the sign-in service that the domain overrides.
 * `null` means there is no domain, and the installer writes the loopback values.
 */
function authEnvOverrides(root, loopbackOrigins) {
  const p = publicAuth(root)
  if (!p) return null
  const origins = new Set([...(loopbackOrigins || []), `https://${p.siteHost}`, `https://${p.authHost}`])
  return {
    // ✗ Measured: without this line Auth.js answers 500 `UntrustedHost` to each request that comes through the tunnel as `auth.<zone>`.
    // Trusting the host is safe here: the service listens only on 127.0.0.1, and from outside only our tunnel reaches it and sets that name.
    AUTH_TRUST_HOST: 'true',
    NEXTAUTH_URL: `https://${p.authHost}`,
    COOKIE_DOMAIN: `.${p.zone}`,
    COOKIE_SECURE: 'true',
    ALLOWED_ORIGINS: [...origins].join(','),
  }
}

module.exports = { publicAuth, authEnvOverrides }
