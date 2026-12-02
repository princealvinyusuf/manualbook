// Reader preferences from the accessibility menu. They are applied as data
// attributes on <html>, so the stylesheet does all the visual work.
// public/a11y-init.js applies the same attributes before the first paint;
// keep both in step when a setting is added.
export const A11Y_STORAGE_KEY = 'portal-panduan:aksesibilitas'

export const TEXT_SCALES = [100, 112.5, 125, 137.5, 150] as const

export type ThemeChoice = 'system' | 'light' | 'dark'

export type ColorFilter =
  | 'none'
  | 'grayscale'
  | 'low-saturation'
  | 'high-saturation'

export type A11ySettings = {
  textScale: number
  spacing: boolean
  readableFont: boolean
  highContrast: boolean
  theme: ThemeChoice
  colorFilter: ColorFilter
  highlightLinks: boolean
  readingGuide: boolean
  bigCursor: boolean
  stopMotion: boolean
  hideImages: boolean
}

export const DEFAULT_A11Y: A11ySettings = {
  textScale: 0,
  spacing: false,
  readableFont: false,
  highContrast: false,
  theme: 'system',
  colorFilter: 'none',
  highlightLinks: false,
  readingGuide: false,
  bigCursor: false,
  stopMotion: false,
  hideImages: false,
}

export const COLOR_FILTERS: ColorFilter[] = [
  'none',
  'grayscale',
  'low-saturation',
  'high-saturation',
]

const THEMES: ThemeChoice[] = ['system', 'light', 'dark']

const THEME_COLORS = { light: '#1864ab', dark: '#0b1220' } as const

const READABLE_FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&display=swap'

export function parseA11ySettings(raw: unknown): A11ySettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_A11Y }
  const value = raw as Record<string, unknown>
  const flag = (key: keyof A11ySettings) => value[key] === true
  const scale = value.textScale

  return {
    textScale:
      typeof scale === 'number' &&
      Number.isInteger(scale) &&
      scale >= 0 &&
      scale < TEXT_SCALES.length
        ? scale
        : 0,
    spacing: flag('spacing'),
    readableFont: flag('readableFont'),
    highContrast: flag('highContrast'),
    theme: THEMES.includes(value.theme as ThemeChoice)
      ? (value.theme as ThemeChoice)
      : 'system',
    colorFilter: COLOR_FILTERS.includes(value.colorFilter as ColorFilter)
      ? (value.colorFilter as ColorFilter)
      : 'none',
    highlightLinks: flag('highlightLinks'),
    readingGuide: flag('readingGuide'),
    bigCursor: flag('bigCursor'),
    stopMotion: flag('stopMotion'),
    hideImages: flag('hideImages'),
  }
}

export function isDefaultA11y(settings: A11ySettings): boolean {
  return (Object.keys(DEFAULT_A11Y) as (keyof A11ySettings)[]).every(
    (key) => settings[key] === DEFAULT_A11Y[key],
  )
}

export function loadA11ySettings(): A11ySettings {
  try {
    const raw = window.localStorage.getItem(A11Y_STORAGE_KEY)
    return raw ? parseA11ySettings(JSON.parse(raw)) : { ...DEFAULT_A11Y }
  } catch {
    return { ...DEFAULT_A11Y }
  }
}

export function saveA11ySettings(settings: A11ySettings): void {
  try {
    if (isDefaultA11y(settings)) {
      window.localStorage.removeItem(A11Y_STORAGE_KEY)
    } else {
      window.localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(settings))
    }
  } catch {
    // Storage can be blocked; the settings still apply for this visit.
  }
}

function setAttribute(root: HTMLElement, name: string, value: string | null) {
  if (value === null) root.removeAttribute(name)
  else root.setAttribute(name, value)
}

function ensureStylesheet(id: string, href: string) {
  if (document.getElementById(id)) return
  const link = document.createElement('link')
  link.id = id
  link.rel = 'stylesheet'
  link.href = href
  document.head.append(link)
}

function updateThemeColor(theme: ThemeChoice) {
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => {
      const scheme = meta.media.includes('dark') ? 'dark' : 'light'
      meta.content = THEME_COLORS[theme === 'system' ? scheme : theme]
    })
}

export function applyA11ySettings(
  settings: A11ySettings,
  root: HTMLElement = document.documentElement,
): void {
  setAttribute(
    root,
    'data-text-scale',
    settings.textScale > 0 ? String(settings.textScale) : null,
  )
  setAttribute(root, 'data-a11y-spacing', settings.spacing ? '' : null)
  setAttribute(root, 'data-a11y-font', settings.readableFont ? '' : null)
  setAttribute(root, 'data-a11y-contrast', settings.highContrast ? '' : null)
  setAttribute(
    root,
    'data-theme',
    settings.theme === 'system' ? null : settings.theme,
  )
  setAttribute(
    root,
    'data-a11y-filter',
    settings.colorFilter === 'none' ? null : settings.colorFilter,
  )
  setAttribute(root, 'data-a11y-links', settings.highlightLinks ? '' : null)
  setAttribute(root, 'data-a11y-cursor', settings.bigCursor ? '' : null)
  setAttribute(root, 'data-a11y-motion', settings.stopMotion ? '' : null)
  setAttribute(root, 'data-a11y-images', settings.hideImages ? '' : null)

  if (settings.readableFont) {
    ensureStylesheet('a11y-readable-font', READABLE_FONT_HREF)
  }
  updateThemeColor(settings.theme)
}
