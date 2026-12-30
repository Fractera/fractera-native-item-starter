---
name: connect-google-analytics
description: >
  Builder skill. Connects Google Analytics and Search Console to this element's site by a setting, never by code. Load it when the architect says «add Google Analytics», «connect Search Console», «подключи аналитику», «добавь тег Google», gives a G-… ID, a verification code or a Google tag snippet.
---

# Google Analytics and Search Console

**Process: build**

## Do

1. Take only the ID `G-…` or the content of `google-site-verification`. Never paste a script or write an ID into code.
2. Set it in `APP-CONFIG/app-config.json`: `analytics` (switch on, measurement ID) or `seo.googleVerification`. Exact field names are in `APP-CONFIG/schema.json`.
3. `npm run pages:refresh`. Analytics brings its tag and the cookie banner. Check that `/cookies` and `/privacy` tell of it.
4. Behind Cloudflare the public address may show old copies. A deploy refreshes them, only after the architect's own word (skill `deploy-element`). «Refresh copies» on the core's «Domain activation» does it too. Tell the architect.

For Search Console use the meta code. Do not add the `google<hex>.html` file: this tree has no `public/` folder for it. If the domain does not open this site (another Cloudflare account, name servers moving, error 1000/1016), say so and stop.

## Check both

- Page: `curl -s https://<address>/ | grep -o 'gtag/js?id=G-[A-Z0-9]*'` shows the ID.
- Google: press «Accept», open a second page. `g/collect` carries `tid=<ID>` and `gcs=G101` (`G100` before «Accept»). Then «Realtime» shows the visit.

## Traps

- «No data»: compare the ID in «Admin → Data streams». You may be looking at another property.
- A browser extension may mark `collect` as `503` while Google counts the visit. Trust «Realtime».
- An automated click can miss «Accept». Check `localStorage['fractera-cookie-consent']`.

## Never

- Turn the cookie banner off while Analytics is on.
- Say Search Console is verified before Google says so.
