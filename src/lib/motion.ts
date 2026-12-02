// Motion is off when the system asks for it or when the reader turns on
// "Hentikan Animasi" in the accessibility menu.
export function prefersReducedMotion(): boolean {
  if (document.documentElement.hasAttribute('data-a11y-motion')) return true
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth'
}
