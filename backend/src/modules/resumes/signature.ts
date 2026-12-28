export const resumeTypes = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
} as const

export type ResumeExtension = keyof typeof resumeTypes

const startsWith = (bytes: Uint8Array, signature: number[]) => signature.every((b, i) => bytes[i] === b)

/**
 * Checks that a file is what its extension says, from its first bytes (`head`)
 * and, for DOCX, the zip directory at its end (`tail`). This is a type check,
 * not a virus scan.
 */
export function matchesSignature(ext: ResumeExtension, head: Uint8Array, tail: Uint8Array): boolean {
  if (ext === 'pdf') return startsWith(head, [0x25, 0x50, 0x44, 0x46, 0x2d]) // %PDF-
  if (ext === 'doc') return startsWith(head, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
  if (!startsWith(head, [0x50, 0x4b, 0x03, 0x04])) return false // zip
  const names = new TextDecoder('latin1').decode(tail)
  return names.includes('[Content_Types].xml') && names.includes('word/')
}
