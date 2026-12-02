import { describe, expect, it } from 'vitest'
import {
  A11Y_STORAGE_KEY,
  applyA11ySettings,
  DEFAULT_A11Y,
  loadA11ySettings,
  parseA11ySettings,
  saveA11ySettings,
} from './a11y'

describe('accessibility settings', () => {
  it('falls back to defaults for missing or broken values', () => {
    expect(parseA11ySettings(null)).toEqual(DEFAULT_A11Y)
    expect(
      parseA11ySettings({ textScale: 99, theme: 'neon', spacing: 'yes' }),
    ).toEqual(DEFAULT_A11Y)
  })

  it('keeps valid values', () => {
    const parsed = parseA11ySettings({
      textScale: 2,
      theme: 'dark',
      colorFilter: 'grayscale',
      highContrast: true,
    })
    expect(parsed).toMatchObject({
      textScale: 2,
      theme: 'dark',
      colorFilter: 'grayscale',
      highContrast: true,
      spacing: false,
    })
  })

  it('applies settings as attributes on the root element', () => {
    const root = document.documentElement
    applyA11ySettings({
      ...DEFAULT_A11Y,
      textScale: 1,
      theme: 'dark',
      highContrast: true,
      hideImages: true,
    })
    expect(root).toHaveAttribute('data-text-scale', '1')
    expect(root).toHaveAttribute('data-theme', 'dark')
    expect(root).toHaveAttribute('data-a11y-contrast')
    expect(root).toHaveAttribute('data-a11y-images')

    applyA11ySettings(DEFAULT_A11Y)
    expect(root).not.toHaveAttribute('data-text-scale')
    expect(root).not.toHaveAttribute('data-theme')
    expect(root).not.toHaveAttribute('data-a11y-contrast')
  })

  it('stores only changed settings', () => {
    saveA11ySettings({ ...DEFAULT_A11Y, stopMotion: true })
    expect(loadA11ySettings().stopMotion).toBe(true)

    saveA11ySettings(DEFAULT_A11Y)
    expect(window.localStorage.getItem(A11Y_STORAGE_KEY)).toBeNull()
  })
})
