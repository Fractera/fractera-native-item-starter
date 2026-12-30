// THE SHEET'S «input»: a small part of JSON Schema, so that a sheet is an MCP tool as it stands the day one is wanted (core step 1038).
// What is wrong is said in words, all of it at once: an agent mends its request in one go.

const TYPES = {
  string: (v) => typeof v === 'string',
  number: (v) => typeof v === 'number' && Number.isFinite(v),
  integer: (v) => Number.isInteger(v),
  boolean: (v) => typeof v === 'boolean',
  array: (v) => Array.isArray(v),
  object: (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v),
}

/** The words this checker knows. A sheet that uses another one is refused by the guard: a rule nobody checks is a lie to the asker. */
export const WORDS = new Set(['type', 'title', 'description', 'properties', 'required', 'items', 'enum', 'default', 'minLength', 'maxLength', 'pattern', 'minimum', 'maximum', 'minItems', 'maxItems'])

/** What does not fit, in words; an empty list — it fits. @param {any} schema @param {any} value @param {string} [at] @returns {string[]} */
export function wrongOf(schema, value, at = 'input') {
  if (!schema?.type) return []
  if (!TYPES[schema.type]?.(value)) return [`${at}: ${article(schema.type)} is needed`]
  const out = []
  if (schema.enum && !schema.enum.includes(value)) out.push(`${at}: one of ${schema.enum.join(', ')}`)
  if (schema.type === 'string') {
    if (value.length < (schema.minLength ?? 0)) out.push(`${at}: at least ${schema.minLength} characters`)
    if (value.length > (schema.maxLength ?? Infinity)) out.push(`${at}: at most ${schema.maxLength} characters, ${value.length} came`)
    if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value)) out.push(`${at}: it must look like ${schema.pattern}`)
  }
  if (schema.type === 'number' || schema.type === 'integer') {
    if (value < (schema.minimum ?? -Infinity)) out.push(`${at}: not less than ${schema.minimum}`)
    if (value > (schema.maximum ?? Infinity)) out.push(`${at}: not more than ${schema.maximum}`)
  }
  if (schema.type === 'array') {
    if (value.length < (schema.minItems ?? 0)) out.push(`${at}: at least ${schema.minItems} of them`)
    if (value.length > (schema.maxItems ?? Infinity)) out.push(`${at}: at most ${schema.maxItems} of them, ${value.length} came`)
    value.forEach((v, i) => out.push(...wrongOf(schema.items, v, `${at}[${i}]`)))
  }
  if (schema.type === 'object') {
    const known = schema.properties ?? {}
    for (const k of schema.required ?? []) if (value[k] === undefined) out.push(`${at}.${k} is missing${known[k]?.description ? `: ${known[k].description}` : ''}`)
    for (const [k, v] of Object.entries(value)) {
      if (v === undefined) continue
      if (!Object.hasOwn(known, k)) out.push(`${at}.${k} is not known here: there are ${Object.keys(known).join(', ') || 'no fields'}`)
      else out.push(...wrongOf(known[k], v, `${at}.${k}`))
    }
  }
  return out
}

const article = (type) => `${/^[aio]/.test(type) ? 'an' : 'a'} ${type}`

/** The same input with what the sheet says by default: one request, whether the asker wrote the default out or not. @param {any} schema @param {any} value */
export function filled(schema, value) {
  if (schema?.type !== 'object' || !TYPES.object(value)) return value
  const out = { ...value }
  for (const [k, s] of Object.entries(schema.properties ?? {})) {
    if (out[k] === undefined && s.default !== undefined) out[k] = s.default
    else if (out[k] !== undefined) out[k] = filled(s, out[k])
  }
  return out
}

/** Words of a sheet that nobody would check. @param {any} schema @param {string} [at] @returns {string[]} */
export function strangeWords(schema, at = 'input') {
  if (!TYPES.object(schema)) return [`${at}: a schema is an object`]
  const out = Object.keys(schema).filter((k) => !WORDS.has(k)).map((k) => `${at}: «${k}» is not checked by this element`)
  if (!TYPES[schema.type]) out.push(`${at}: «type» is one of ${Object.keys(TYPES).join(', ')}`)
  for (const [k, s] of Object.entries(schema.properties ?? {})) out.push(...strangeWords(s, `${at}.${k}`))
  for (const k of schema.required ?? []) if (!schema.properties?.[k]) out.push(`${at}.${k} is required and not described`)
  if (schema.items) out.push(...strangeWords(schema.items, `${at}[]`))
  return out
}
