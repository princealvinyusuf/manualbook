import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const scripts = ['update.sh', 'update.sh.example'].map((name) => ({
  name,
  text: readFileSync(join(here, name), 'utf8'),
}))
const textOf = (name: string) => scripts.find((script) => script.name === name)?.text ?? ''

// The server's bash, Git Bash or WSL; the bash checks are skipped where there is none.
const probe = spawnSync('bash', ['--version'], { encoding: 'utf8' })
const hasBash = probe.status === 0 && /GNU bash/.test(probe.stdout ?? '')

describe('VPS update scripts', () => {
  it.each(scripts)('$name keeps LF line endings and strict bash', ({ text }) => {
    expect(text).not.toContain('\r')
    expect(text.startsWith('#!/usr/bin/env bash\n')).toBe(true)
    expect(text).toContain('set -euo pipefail')
  })

  it.each(scripts)('$name names no server folder (the repository is public)', ({ text }) => {
    expect(text).not.toMatch(/\/opt\/|htdocs|lampp/)
  })

  it('hands the site folder and its arguments over to ops/update.sh', () => {
    expect(textOf('update.sh.example')).toContain(
      'exec bash "$build_dir/ops/update.sh" "$site_dir" "$@"',
    )
  })

  it('reads the whole script before running it', () => {
    expect(textOf('update.sh').trimEnd().endsWith('main "$@"; exit')).toBe(true)
  })

  describe.skipIf(!hasBash)('in bash', () => {
    it.each(scripts)('$name parses', ({ text }) => {
      const result = spawnSync('bash', ['-n'], { input: text, encoding: 'utf8' })
      expect(result.stderr).toBe('')
      expect(result.status).toBe(0)
    })

    it('always installs main and points a version tag to pulihkan instead', () => {
      const result = spawnSync('bash', ['-s', '--', '.', 'v2.1.0'], {
        input: textOf('update.sh'),
        encoding: 'utf8',
      })
      expect(result.status).toBe(1)
      expect(result.stderr).toContain('Perintah tidak dikenal: v2.1.0')
      expect(result.stderr).toContain('./update.sh pulihkan')
      expect(result.stderr).toContain('Situs live tidak berubah.')
    })
  })
})
