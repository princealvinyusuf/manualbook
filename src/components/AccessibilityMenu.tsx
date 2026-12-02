import {
  AArrowDown,
  AArrowUp,
  Accessibility,
  ALargeSmall,
  CirclePause,
  Contrast,
  Highlighter,
  ImageOff,
  LetterText,
  Moon,
  MousePointer2,
  Palette,
  RotateCcw,
  Ruler,
  Type,
  Volume2,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  applyA11ySettings,
  COLOR_FILTERS,
  DEFAULT_A11Y,
  loadA11ySettings,
  saveA11ySettings,
  TEXT_SCALES,
  type A11ySettings,
  type ColorFilter,
} from '../lib/a11y'

const FILTER_LABELS: Record<ColorFilter, string> = {
  none: 'Nonaktif',
  grayscale: 'Abu-Abu',
  'low-saturation': 'Saturasi Rendah',
  'high-saturation': 'Saturasi Tinggi',
}

const percentFormat = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 1,
})

const READABLE_BLOCKS =
  'h1, h2, h3, h4, h5, h6, p, li, figcaption, td, th, blockquote'

type ToggleKey =
  | 'spacing'
  | 'readableFont'
  | 'highContrast'
  | 'highlightLinks'
  | 'readingGuide'
  | 'bigCursor'
  | 'stopMotion'
  | 'hideImages'

function useSystemDark(): boolean {
  const query = '(prefers-color-scheme: dark)'
  const [dark, setDark] = useState(
    () => window.matchMedia?.(query).matches ?? false,
  )

  useEffect(() => {
    const list = window.matchMedia?.(query)
    if (!list) return
    const handleChange = (event: MediaQueryListEvent) => setDark(event.matches)
    list.addEventListener('change', handleChange)
    return () => list.removeEventListener('change', handleChange)
  }, [])

  return dark
}

// Reads the innermost text blocks of the current view, starting with the
// first one visible below the header.
function collectReadableBlocks(): HTMLElement[] {
  const main = document.getElementById('main-content')
  if (!main) return []

  const blocks = Array.from(
    main.querySelectorAll<HTMLElement>(READABLE_BLOCKS),
  ).filter(
    (block) =>
      !block.closest('[role="img"], [aria-hidden="true"]') &&
      !block.querySelector(READABLE_BLOCKS) &&
      Boolean(block.textContent?.trim()) &&
      block.getClientRects().length > 0,
  )

  const firstVisible = blocks.findIndex(
    (block) => block.getBoundingClientRect().bottom > 96,
  )
  return blocks.slice(Math.max(firstVisible, 0))
}

function useReadAloud() {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  const [speaking, setSpeaking] = useState(false)
  const runRef = useRef(0)
  const currentRef = useRef<HTMLElement | null>(null)

  const clearHighlight = useCallback(() => {
    currentRef.current?.classList.remove('is-speaking')
    currentRef.current = null
  }, [])

  const stop = useCallback(() => {
    runRef.current += 1
    if (supported) window.speechSynthesis.cancel()
    clearHighlight()
    setSpeaking(false)
  }, [clearHighlight, supported])

  const start = useCallback((): boolean => {
    if (!supported) return false
    const blocks = collectReadableBlocks()
    if (blocks.length === 0) return false

    window.speechSynthesis.cancel()
    runRef.current += 1
    const run = runRef.current
    const voice = window.speechSynthesis
      .getVoices()
      .find((item) => item.lang.toLowerCase().startsWith('id'))

    blocks.forEach((block, index) => {
      const text = block.textContent?.replace(/\s+/g, ' ').trim() ?? ''
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'id-ID'
      if (voice) utterance.voice = voice
      utterance.onstart = () => {
        if (run !== runRef.current) return
        clearHighlight()
        block.classList.add('is-speaking')
        currentRef.current = block
      }
      if (index === blocks.length - 1) {
        utterance.onend = () => {
          if (run !== runRef.current) return
          clearHighlight()
          setSpeaking(false)
        }
      }
      window.speechSynthesis.speak(utterance)
    })

    setSpeaking(true)
    return true
  }, [clearHighlight, supported])

  useEffect(
    () => () => {
      if (supported) window.speechSynthesis.cancel()
    },
    [supported],
  )

  return { supported, speaking, start, stop }
}

function ReadingGuide() {
  const guideRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleMove = (event: PointerEvent) => {
      if (guideRef.current) {
        guideRef.current.style.transform = `translateY(${event.clientY}px)`
      }
    }
    window.addEventListener('pointermove', handleMove, { passive: true })
    return () => window.removeEventListener('pointermove', handleMove)
  }, [])

  return <div ref={guideRef} className="reading-guide" aria-hidden="true" />
}

type TileProps = {
  icon: LucideIcon
  label: string
  state: string
  pressed: boolean
  onClick: () => void
  wide?: boolean
  accessibleLabel?: string
}

function Tile({
  icon: Icon,
  label,
  state,
  pressed,
  onClick,
  wide = false,
  accessibleLabel,
}: TileProps) {
  return (
    <button
      type="button"
      className={wide ? 'a11y-tile is-wide' : 'a11y-tile'}
      aria-pressed={pressed}
      aria-label={accessibleLabel}
      onClick={onClick}
    >
      <Icon aria-hidden="true" />
      <span className="a11y-tile-text">
        <span className="a11y-tile-label">{label}</span>
        <span className="a11y-tile-state" aria-hidden="true">
          {state}
        </span>
      </span>
    </button>
  )
}

type AccessibilityMenuProps = {
  /** Changes whenever the visible page changes, to stop reading aloud. */
  resetKey: string
}

export function AccessibilityMenu({ resetKey }: AccessibilityMenuProps) {
  const [settings, setSettings] = useState<A11ySettings>(loadA11ySettings)
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState('')
  const systemDark = useSystemDark()
  const { supported, speaking, start, stop } = useReadAloud()
  const panelRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    applyA11ySettings(settings)
    saveA11ySettings(settings)
  }, [settings])

  useEffect(() => {
    stop()
  }, [resetKey, stop])

  const closePanel = useCallback((returnFocus: boolean) => {
    setOpen(false)
    setStatus('')
    if (returnFocus) triggerRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => panelRef.current?.focus())

    // Capture phase, so Escape closes this panel before any page handler.
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      closePanel(true)
    }
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (
        !panelRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        closePanel(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown, true)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', handleKeyDown, true)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [closePanel, open])

  // Functional updates keep quick repeated presses from reading stale values.
  const update = (
    patch: Partial<A11ySettings> | ((current: A11ySettings) => Partial<A11ySettings>),
  ) =>
    setSettings((current) => ({
      ...current,
      ...(typeof patch === 'function' ? patch(current) : patch),
    }))

  const toggle = (key: ToggleKey) =>
    update((current) => ({ [key]: !current[key] }))

  const darkActive =
    settings.theme === 'dark' || (settings.theme === 'system' && systemDark)
  const darkState =
    settings.theme === 'system'
      ? 'Ikuti Perangkat'
      : darkActive
        ? 'Aktif'
        : 'Nonaktif'

  const onOff = (value: boolean) => (value ? 'Aktif' : 'Nonaktif')

  const cycleFilter = () =>
    update((current) => ({
      colorFilter:
        COLOR_FILTERS[
          (COLOR_FILTERS.indexOf(current.colorFilter) + 1) % COLOR_FILTERS.length
        ],
    }))

  const handleReadAloud = () => {
    if (speaking) {
      stop()
      setStatus('Pembacaan halaman dihentikan.')
    } else if (!supported) {
      setStatus('Browser ini belum mendukung fitur bacakan halaman.')
    } else if (start()) {
      setStatus('Membacakan halaman mulai dari bagian yang sedang terlihat.')
    } else {
      setStatus('Belum ada teks yang dapat dibacakan di halaman ini.')
    }
  }

  const reset = () => {
    stop()
    setSettings({ ...DEFAULT_A11Y })
    setStatus('Semua pengaturan dikembalikan ke semula.')
  }

  const maxScale = TEXT_SCALES.length - 1

  return (
    <>
      <div
        ref={panelRef}
        id="a11y-panel"
        className="a11y-panel"
        role="dialog"
        aria-labelledby="a11y-title"
        tabIndex={-1}
        data-state={open ? 'open' : 'closed'}
        inert={!open}
      >
        <div className="a11y-head">
          <h2 id="a11y-title">
            <Accessibility aria-hidden="true" />
            Aksesibilitas
          </h2>
          <button
            type="button"
            className="icon-button"
            onClick={() => closePanel(true)}
            aria-label="Tutup menu aksesibilitas"
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <div className="a11y-body">
          <section className="a11y-group" aria-labelledby="a11y-group-text">
            <h3 id="a11y-group-text">Teks</h3>
            <div className="a11y-scale">
              <span className="a11y-scale-label" id="a11y-scale-label">
                <ALargeSmall aria-hidden="true" />
                Ukuran Teks
              </span>
              <div
                className="a11y-stepper"
                role="group"
                aria-labelledby="a11y-scale-label"
              >
                <button
                  type="button"
                  onClick={() =>
                    update((current) => ({
                      textScale: Math.max(0, current.textScale - 1),
                    }))
                  }
                  disabled={settings.textScale === 0}
                  aria-label="Perkecil teks"
                >
                  <AArrowDown aria-hidden="true" />
                </button>
                <output aria-live="polite">
                  {percentFormat.format(TEXT_SCALES[settings.textScale])}%
                </output>
                <button
                  type="button"
                  onClick={() =>
                    update((current) => ({
                      textScale: Math.min(maxScale, current.textScale + 1),
                    }))
                  }
                  disabled={settings.textScale === maxScale}
                  aria-label="Perbesar teks"
                >
                  <AArrowUp aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="a11y-grid">
              <Tile
                icon={LetterText}
                label="Jarak Teks"
                state={onOff(settings.spacing)}
                pressed={settings.spacing}
                onClick={() => toggle('spacing')}
              />
              <Tile
                icon={Type}
                label="Huruf Mudah Dibaca"
                state={onOff(settings.readableFont)}
                pressed={settings.readableFont}
                onClick={() => toggle('readableFont')}
              />
            </div>
          </section>

          <section className="a11y-group" aria-labelledby="a11y-group-color">
            <h3 id="a11y-group-color">Warna</h3>
            <div className="a11y-grid">
              <Tile
                icon={Contrast}
                label="Kontras Tinggi"
                state={onOff(settings.highContrast)}
                pressed={settings.highContrast}
                onClick={() => toggle('highContrast')}
              />
              <Tile
                icon={Moon}
                label="Mode Gelap"
                state={darkState}
                pressed={darkActive}
                accessibleLabel={`Mode Gelap, ${darkState.toLowerCase()}`}
                onClick={() => update({ theme: darkActive ? 'light' : 'dark' })}
              />
              <Tile
                icon={Palette}
                label="Filter Warna"
                state={FILTER_LABELS[settings.colorFilter]}
                pressed={settings.colorFilter !== 'none'}
                accessibleLabel={`Filter Warna, ${FILTER_LABELS[
                  settings.colorFilter
                ].toLowerCase()}`}
                onClick={cycleFilter}
                wide
              />
            </div>
          </section>

          <section className="a11y-group" aria-labelledby="a11y-group-nav">
            <h3 id="a11y-group-nav">Navigasi</h3>
            <div className="a11y-grid">
              <Tile
                icon={Highlighter}
                label="Sorot Tautan"
                state={onOff(settings.highlightLinks)}
                pressed={settings.highlightLinks}
                onClick={() => toggle('highlightLinks')}
              />
              <Tile
                icon={Ruler}
                label="Pemandu Baca"
                state={onOff(settings.readingGuide)}
                pressed={settings.readingGuide}
                onClick={() => toggle('readingGuide')}
              />
              <Tile
                icon={MousePointer2}
                label="Kursor Besar"
                state={onOff(settings.bigCursor)}
                pressed={settings.bigCursor}
                onClick={() => toggle('bigCursor')}
                wide
              />
            </div>
          </section>

          <section className="a11y-group" aria-labelledby="a11y-group-media">
            <h3 id="a11y-group-media">Gerak dan Media</h3>
            <div className="a11y-grid">
              <Tile
                icon={CirclePause}
                label="Hentikan Animasi"
                state={onOff(settings.stopMotion)}
                pressed={settings.stopMotion}
                onClick={() => toggle('stopMotion')}
              />
              <Tile
                icon={ImageOff}
                label="Sembunyikan Gambar"
                state={onOff(settings.hideImages)}
                pressed={settings.hideImages}
                onClick={() => toggle('hideImages')}
              />
              <Tile
                icon={Volume2}
                label="Bacakan Halaman"
                state={speaking ? 'Sedang Membaca' : 'Nonaktif'}
                pressed={speaking}
                onClick={handleReadAloud}
                wide
              />
            </div>
          </section>
        </div>

        <div className="a11y-foot">
          <p className="a11y-status" role="status">
            {status}
          </p>
          <button type="button" className="ghost-button" onClick={reset}>
            <RotateCcw aria-hidden="true" />
            Atur Ulang
          </button>
        </div>
      </div>

      <button
        ref={triggerRef}
        type="button"
        className="a11y-trigger"
        onClick={() => (open ? closePanel(false) : setOpen(true))}
        aria-label="Menu aksesibilitas"
        aria-expanded={open}
        aria-controls="a11y-panel"
        title="Aksesibilitas"
      >
        <Accessibility aria-hidden="true" />
      </button>

      {settings.readingGuide && <ReadingGuide />}
    </>
  )
}
