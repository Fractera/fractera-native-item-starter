# speaker

A sample engine that plays the part of a paid service and costs nothing: it makes a soft tone for every word. It asks for a key, and the key decides how it answers, so every refusal can be rehearsed before a real service stands here:

| Key | What the asker gets |
|---|---|
| any word | the sound |
| `wrong` | `key_refused` |
| `empty` | `no_money` |
| `silent` | `service_silent`, after five seconds |
| `refuses` | `service_refused` |
| `breaks` | `broken` |
