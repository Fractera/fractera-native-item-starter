/** The element's own folder. The built server runs inside its build, so the core names the folder in ELEMENT_DIR. */
export function elementRoot(): string {
  return process.env.ELEMENT_DIR?.trim() || process.cwd()
}
