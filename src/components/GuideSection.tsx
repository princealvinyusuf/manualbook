import { Lightbulb, ListChecks, LockKeyhole, Maximize2 } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { countSteps, type Guide } from '../content/guides'

export type ZoomRequest = {
  html: string
  label: string
  caption: string
}

type GuideSectionProps = {
  guide: Guide
  onZoom: (request: ZoomRequest) => void
}

// Console screens are drawn at desktop width. On narrow screens they are
// scaled down as a whole, the way a screenshot would be, and offered at full
// size through the zoom dialog.
function fitFigures(figures: HTMLElement[]): HTMLElement[] {
  const shrunk: HTMLElement[] = []

  for (const figure of figures) {
    const frame = figure.querySelector<HTMLElement>('.kfig')
    const screen = frame?.firstElementChild
    if (!frame || !(screen instanceof HTMLElement)) continue

    screen.style.removeProperty('zoom')
    const style = getComputedStyle(frame)
    const available =
      frame.clientWidth -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight)
    const natural = Math.max(screen.offsetWidth, screen.scrollWidth)
    if (available <= 0 || natural <= 0) continue

    const scale = Math.min(1, available / natural)
    if (scale < 0.995) {
      screen.style.setProperty('zoom', scale.toFixed(4))
      shrunk.push(figure)
    }
  }

  return shrunk
}

function buildZoomRequest(figure: HTMLElement): ZoomRequest {
  const frame = figure.querySelector<HTMLElement>('.kfig')
  const screen = frame?.firstElementChild?.cloneNode(true)
  if (screen instanceof HTMLElement) screen.style.removeProperty('zoom')

  return {
    html: screen instanceof HTMLElement ? screen.outerHTML : '',
    label: frame?.getAttribute('aria-label') ?? '',
    caption: figure.querySelector('figcaption')?.textContent?.trim() ?? '',
  }
}

export function GuideSection({ guide, onZoom }: GuideSectionProps) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const [shrunk, setShrunk] = useState<HTMLElement[]>([])
  const steps = countSteps(guide.html)

  useLayoutEffect(() => {
    const body = bodyRef.current
    if (!body) return

    const figures = Array.from(body.querySelectorAll<HTMLElement>('figure.fig'))
    let active = true
    let frame = 0
    let lastWidth = -1

    // Zoom is applied to the DOM before paint; React only learns which
    // figures need a zoom button afterwards.
    const refit = () => {
      const result = fitFigures(figures)
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (active) setShrunk(result)
      })
    }

    refit()

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0
      if (Math.abs(width - lastWidth) < 1) return
      lastWidth = width
      refit()
    })
    observer.observe(body)

    document.fonts?.ready
      .then(() => {
        if (active) refit()
      })
      .catch(() => undefined)

    return () => {
      active = false
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [guide.html])

  return (
    <section
      id={guide.id}
      className="guide-section"
      aria-labelledby={`${guide.id}-title`}
      tabIndex={-1}
    >
      <div className="guide-header">
        <div className="guide-header-top">
          <span className="guide-number">{guide.number}</span>
          {guide.visibility === 'restricted' && (
            <span className="guide-badge">
              <LockKeyhole aria-hidden="true" />
              Terbatas
            </span>
          )}
        </div>
        <h2 id={`${guide.id}-title`}>{guide.title}</h2>
        <p className="guide-intro">{guide.intro}</p>
        <p className="guide-meta">
          <ListChecks aria-hidden="true" />
          {steps} Langkah
        </p>
      </div>

      <div
        ref={bodyRef}
        className="guide-body"
        dangerouslySetInnerHTML={{ __html: guide.html }}
      />

      {guide.tip && (
        <div className="guide-tip" role="note">
          <Lightbulb aria-hidden="true" />
          <p>
            <strong>Tips.</strong> {guide.tip}
          </p>
        </div>
      )}

      {shrunk.map((figure) => {
        const number =
          figure.querySelector('figcaption b')?.textContent?.trim() ?? 'Gambar'
        return createPortal(
          <button
            type="button"
            className="fig-zoom"
            onClick={() => onZoom(buildZoomRequest(figure))}
            aria-label={`Perbesar ${number}`}
          >
            <Maximize2 aria-hidden="true" />
            <span>Perbesar</span>
          </button>,
          figure,
          number,
        )
      })}
    </section>
  )
}
