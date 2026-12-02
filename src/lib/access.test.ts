import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkPortalPassword, PASSWORD_SALT, sha256Hex } from './access'

describe('portal access', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('hashes with SHA-256', async () => {
    expect(await sha256Hex('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  it('rejects a wrong password', async () => {
    expect(await checkPortalPassword('bukan-kata-sandi')).toBe('invalid')
  })

  it('reports when the browser cannot check the password', async () => {
    vi.stubGlobal('crypto', {})
    expect(await checkPortalPassword('apa saja')).toBe('unavailable')
  })

  it('shares one salt with the hash-password script', () => {
    const script = readFileSync('scripts/hash-password.mjs', 'utf8')
    expect(script).toContain(`const PASSWORD_SALT = '${PASSWORD_SALT}'`)
  })

  it('keeps the password itself out of the source', () => {
    const source = readFileSync('src/lib/access.ts', 'utf8')
    expect(source).toMatch(/PORTAL_PASSWORD_SHA256 =\s+'[0-9a-f]{64}'/)
  })
})
