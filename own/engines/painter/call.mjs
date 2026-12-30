// A cover drawn by code. A real engine asks its service here with `askService` of lib/requests/service.mjs and returns what the service charged.
const safe = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)

/** Words in lines of at most so many letters. */
function lines(text, most) {
  const out = ['']
  for (const w of String(text).split(/\s+/).filter(Boolean)) {
    if (out[out.length - 1] && `${out[out.length - 1]} ${w}`.length > most) out.push(w)
    else out[out.length - 1] = `${out[out.length - 1]} ${w}`.trim()
  }
  return out
}

/** @param {{ ask: { title: string, line: string, night: boolean, width: number, height: number } }} o */
export async function call({ ask: { title, line, night, width: w, height: h } }) {
  const pad = Math.round(w * 0.08), size = Math.round(w / (title.length > 40 ? 15 : 11)), rows = lines(title, Math.floor((w - pad * 2) / (size * 0.52)))
  const [paper, ink, soft, red] = night ? ['#151412', '#f6f1e7', '#a39c8f', '#e0533d'] : ['#f8f4ea', '#1d1b18', '#6d665b', '#c93a24']
  const top = h - pad - (line ? size * 1.1 : 0) - (rows.length - 1) * size * 1.08
  const hills = [0.52, 0.6, 0.7].map((y, i) => `<path d="M0 ${h * y} C ${w * 0.25} ${h * (y - 0.12 + i * 0.03)}, ${w * 0.55} ${h * (y + 0.08)}, ${w} ${h * (y - 0.05)} V ${h} H 0 Z" fill="${ink}" fill-opacity="${0.05 + i * 0.035}"/>`).join('')
  return {
    micros: 0,
    answer: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${paper}"/><circle cx="${w * 0.76}" cy="${h * 0.3}" r="${Math.min(w, h) * 0.13}" fill="${red}"/>${hills}<g font-family="Source Serif 4, Georgia, serif" fill="${ink}">${rows.map((r, i) => `<text x="${pad}" y="${Math.round(top + i * size * 1.08)}" font-size="${size}" font-weight="600">${safe(r)}</text>`).join('')}${line ? `<text x="${pad}" y="${h - pad}" font-size="${Math.round(size * 0.42)}" fill="${soft}">${safe(line)}</text>` : ''}</g></svg>`,
  }
}
