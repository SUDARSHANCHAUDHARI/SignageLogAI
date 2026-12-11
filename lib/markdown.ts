// Escape untrusted text (pasted logs, AI output) before it goes into a Markdown export,
// so it cannot inject links, HTML, table cells or new headings.
export function escapeMd(value: unknown): string {
  return String(value ?? '')
    .replace(/[\\`|[\]<>&*_#]/g, (c) => `\\${c}`)
    .replace(/\r?\n|\r/g, ' ')
}
