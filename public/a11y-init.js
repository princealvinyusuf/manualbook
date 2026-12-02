// Applies saved accessibility settings before the first paint, so dark mode
// or larger text never flash. Mirrors applyA11ySettings in src/lib/a11y.ts.
;(function () {
  try {
    var raw = window.localStorage.getItem('portal-panduan:aksesibilitas')
    if (!raw) return
    var s = JSON.parse(raw)
    var root = document.documentElement
    var flags = {
      spacing: 'data-a11y-spacing',
      readableFont: 'data-a11y-font',
      highContrast: 'data-a11y-contrast',
      highlightLinks: 'data-a11y-links',
      bigCursor: 'data-a11y-cursor',
      stopMotion: 'data-a11y-motion',
      hideImages: 'data-a11y-images',
    }
    for (var key in flags) {
      if (s[key] === true) root.setAttribute(flags[key], '')
    }
    if (typeof s.textScale === 'number' && s.textScale > 0 && s.textScale < 5) {
      root.setAttribute('data-text-scale', String(s.textScale))
    }
    if (s.theme === 'light' || s.theme === 'dark') {
      root.setAttribute('data-theme', s.theme)
    }
    if (
      s.colorFilter === 'grayscale' ||
      s.colorFilter === 'low-saturation' ||
      s.colorFilter === 'high-saturation'
    ) {
      root.setAttribute('data-a11y-filter', s.colorFilter)
    }
  } catch (error) {
    // Storage can be blocked; the page simply opens with default settings.
  }
})()
