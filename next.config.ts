import path from "node:path"
import type { NextConfig } from "next"
import { siteRedirects, siteRewrites } from "./lib/site/addresses.mjs"
import { filesOn } from "./lib/site/files.mjs"
import { routesOn } from "./lib/site/routes.mjs"

// The root is this folder, named explicitly: inside a node Next sees the lockfile of the node above and would compile the node instead.
const root = path.resolve(__dirname)

const nextConfig: NextConfig = {
  // The node starts the standalone server: it reads PORT and HOSTNAME from the environment, and that is how the node gives out ports.
  output: "standalone",
  // The node builds into a neighbour folder (.next-a, .next-b) while the running build keeps serving. Unset, it is the usual .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  outputFileTracingRoot: root,
  // The pages of the site and the letters of the link pictures are read from the disk: the built server carries its own copy, so a page
  // redrawn while the next version is being built takes the words of ITS version.
  outputFileTracingIncludes: {
    "/**": ["./guide/**", "./.claude/skills/**", "./own/guide/**", "./own/prototypes/**", "./own/versions/**", "./own/commands.json", "./STARTER-VERSIONS.md", "./config/design/*.css", "./DESIGN-CONFIG/*.json", "./OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json", "./node_modules/@fontsource/source-serif-4/files/*-normal.woff", "./public/icons/icon-192.png"],
  },
  turbopack: { root },

  // This element speaks English alone. An address with a language in front, typed by hand or opened by the core, leads to the page itself.
  async redirects() {
    // A page that moved is found at its old address (`guide/moved.json`).
    return [...siteRedirects(root), { source: "/:lang([a-z]{2})/:path*", destination: "/:path*", permanent: true }]
  },
  // The addresses of the site and the one 404 for all the others (`lib/site/addresses.mjs` says why).
  async rewrites() {
    return siteRewrites(root)
  },
  // An address is its exact letters: `/Mail` is not `/mail`, and on a disk that knows no difference its 404 would lie down over the page.
  experimental: { caseSensitiveRoutes: true },

  // `/api/health` says when the element was BUILT, not when its process started.
  // `SITE_FILES` is the tree of the page Architecture and `SITE_ROUTES` the addresses of the page Routes: the built server has not all of these folders around it.
  env: { NEXT_PUBLIC_BUILT_AT: new Date().toISOString(), SITE_FILES: JSON.stringify(filesOn(root)), SITE_ROUTES: JSON.stringify(routesOn(root)) },
}

export default nextConfig
