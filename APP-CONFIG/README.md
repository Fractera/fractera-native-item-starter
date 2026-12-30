# APP-CONFIG: what this element is called and how it is found

`app-config.json` holds only what the owner has decided. `{}` is normal: `defaults.json` answers for the rest.

| To change | The key |
|---|---|
| The public address | `url`. The address that the node gave this element wins over it. |
| The logo | `logo` |
| Whether a search may show the site | `seo.indexing`: `allow` or `disallow` |
| Your networks, a row in the foot of every page | `seo.socialLinks`: a list of `{ "id", "name", "value", "urlTemplate" }`, the template with `{value}` in it |
| The address for letters and the author | `mailSupport`, `author` |
| Google Analytics | `analytics` |

- An element that is part of the project takes these settings from CONFIG. `lib/project-settings.ts` keeps their last copy, and while the copy is there this file is not read.
- A change in CONFIG redraws the pages at once. A change of this file by hand shows after the next build.
- A value of a wrong type gives way to its default, key by key. Nothing rewrites the file.
- `schema.json` and `defaults.json` are written by `npm run build:config-schemas` from `config/`, never by hand.
- No key and no password: this file is in git.
