---
name: connect-own-domain
description: >
  Builder skill. It connects the architect's own domain to this element through the node's doors: name servers, activation, attaching. Load it when they say «connect my domain», «I bought mybrand.com», «put my site on …», «подключи мой домен».
---

# Connect the architect's own domain

**Process: build**

## Never
- Never buy or pay. Never sign in or type a password for them.
- Never press «Save» on the registrar's name server form before their «yes» in this chat.
- Never touch the node's main domain: the panel can go down. An element's domain is an extra one.

## Core address and element id
```bash
node -e "const f=require('fs'),p=require('path');const e=f.readFileSync('.env.local','utf8').match(/^NODE_DOMAIN_FILE=(.*)$/m)[1].trim();const r=JSON.parse(f.readFileSync(p.join(p.dirname(p.dirname(e)),'logs','runtime.json'),'utf8'));console.log('http://'+(r.hostname||'localhost')+':'+r.port)"
node -e "const f=require('fs'),p=require('path');console.log(p.basename(f.readFileSync('.env.local','utf8').match(/^SERVICE_DATA_DIR=(.*)$/m)[1].trim()))"
```
The first prints `$CORE`, the second prints `$ID`. The doors need no sign-in from the node's machine. On a temporary address they refuse: `temporary-address`.

## Steps
1. Ask for the domain name. If they have none, they buy one at any registrar.
2. Add and measure, then read `domain.state`:
```bash
curl -s -X POST $CORE/api/domain/list -H 'content-type: application/json' -d '{"name":"mybrand.com"}'
```
- `active`: go to step 5.
- `not-visible` (no zone yet): send the same POST with `{"name":"mybrand.com","action":"create-zone"}`. It gives two `nameServers`.
- `pending`: the zone waits for its `nameServers`.

Errors: `bad-shape`, `with-www` (give the root), `primary` (the node's main domain), `exists` (only measure). For `no-key`, send them to «Domain and hosting → Domain activation», card «Node key». For `no-zone-permission`, same card, «Update key». Also: `bad-account-id`, `no-account`. `curl -s $CORE/api/domain/list` shows the node's domains and whether its key is present.

3. They sign in at the registrar (name it if `registrar` is known) and send the link of the domain's page. Give the two names, one per line. With browser tools, fill the Nameservers fields, show them and ask «save?» (skill `help-in-browser`). Without them, explain in words or ask for a screenshot. Never describe a screen you have not seen.
4. Measure once a minute, about 5 minutes:
```bash
curl -s -X PUT $CORE/api/domain/list -H 'content-type: application/json' -d '{"name":"mybrand.com"}'
```
`nsMatch: true`: Cloudflare is confirming, measure until `active`. If `registrarNs` still shows the old servers, they are cached and it takes hours. Say so, and suggest they write again in 3 to 4 hours.

5. Attach (errors: `not-in-list`, `taken`):
```bash
curl -s -X POST $CORE/api/architect/items/$ID/domain -H 'content-type: application/json' -d '{"name":"mybrand.com"}'
```
Say the new address, and that the old subdomain now leads to it. They choose the main one in «Settings → Domain → Main mirror». Do not decide for them.

6. Check both and say the numbers. 200 is good. A 404 for the card means the element has no card: it is not a domain fault.
```bash
curl -s -o /dev/null -w "%{http_code}\n" https://mybrand.com/
curl -s -o /dev/null -w "%{http_code}\n" https://mybrand.com/.well-known/agent-card.json
```

## The domain does not open
- Spain, a match day: providers (Movistar, Orange, Vodafone, DIGI, mobile too) block some Cloudflare IPs for hours. Take the IPs from the `A` record and check each:
  `curl -s https://hayahora.futbol/estado/blocked-any.txt | grep <IP of the domain>`
  A hit means the node is fine. They wait for the matches to end or use a VPN. Cloudflare Free gives no choice of address.
- `status: "moved"`, `nsMatch: false`: the name servers point to another Cloudflare account. Either they give the node a key of that account (card «Node key»), or they put the old name servers back. Visitors may see error 1000 «DNS points to prohibited IP».
- Old name servers still show: each resolver keeps them up to the TTL (`NS`: 1.1.1.1 up to 24 h, Google 6 h; `A`: 5 min). Purge 1.1.1.1 at https://one.one.one.one/purge-cache/ (`NS`, then `A`). Google has its own page. Provider caches cannot be purged. The truth: `nslookup -type=NS <domain> <TLD name server>`.
