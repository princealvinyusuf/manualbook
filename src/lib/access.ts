// The handbook gate is a visual limiter, not server authentication: the
// restricted handbook still ships inside the static build. Only a salted hash
// of the shared password lives in the source, so the password itself never
// appears in the repository. Create a new hash with
// `npm run hash-password -- "<new password>"`.
export const PASSWORD_SALT = 'karirhub-portal-panduan:'

const PORTAL_PASSWORD_SHA256 =
  'f6584e31ae08bf0e940e346699564fde80b5d5c0f595d0609596292272ee2872'

export type PasswordCheck = 'valid' | 'invalid' | 'unavailable'

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}

export async function checkPortalPassword(
  input: string,
): Promise<PasswordCheck> {
  // Web Crypto only exists in secure contexts (HTTPS or localhost).
  if (!globalThis.crypto?.subtle) return 'unavailable'

  const hash = await sha256Hex(PASSWORD_SALT + input.trim())
  return hash === PORTAL_PASSWORD_SHA256 ? 'valid' : 'invalid'
}
