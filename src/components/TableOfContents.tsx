import { ChevronLeft, ListTree, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export type ManualHeading = {
  id: string
  text: string
  level: number
}

type TableOfContentsProps = {
  headings: ManualHeading[]
  activeId: string
  collapsed: boolean
  mobileOpen: boolean
  onCollapse: () => void
  onCloseMobile: () => void
  onNavigate: (id: string) => void
}

const MOBILE_QUERY = '(max-width: 820px)'

function useMobileLayout(): boolean {
  const [mobile, setMobile] = useState(
    () => window.matchMedia?.(MOBILE_QUERY).matches ?? false,
  )

  useEffect(() => {
    const list = window.matchMedia?.(MOBILE_QUERY)
    if (!list) return
    const handleChange = (event: MediaQueryListEvent) =>
      setMobile(event.matches)
    list.addEventListener('change', handleChange)
    return () => list.removeEventListener('change', handleChange)
  }, [])

  return mobile
}

export function TableOfContents({
  headings,
  activeId,
  collapsed,
  mobileOpen,
  onCollapse,
  onCloseMobile,
  onNavigate,
}: TableOfContentsProps) {
  const mobile = useMobileLayout()
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const visibleHeadings = headings.filter(
    (heading, index) => index > 1 && heading.level <= 2,
  )
  // A panel that is slid out of view must not keep its links in the tab order.
  const hidden = mobile ? !mobileOpen : collapsed

  // Wait one frame so the panel is visible and focusable before moving focus.
  useEffect(() => {
    if (!mobile || !mobileOpen) return
    const frame = requestAnimationFrame(() => closeButtonRef.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [mobile, mobileOpen])

  return (
    <>
      <button
        type="button"
        className="nav-scrim"
        data-open={mobileOpen}
        inert={!mobileOpen}
        onClick={onCloseMobile}
        aria-label="Tutup daftar isi"
      />
      <aside
        id="toc-sidebar"
        className={[
          'toc-sidebar',
          collapsed ? 'is-collapsed' : '',
          mobileOpen ? 'is-mobile-open' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-label="Daftar isi"
        inert={hidden}
      >
        <div className="toc-heading">
          <span>
            <ListTree size={18} aria-hidden="true" />
            <strong>Daftar Isi</strong>
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            className="icon-button toc-mobile-close"
            onClick={onCloseMobile}
            aria-label="Tutup daftar isi"
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <nav className="toc-nav" aria-label="Bagian handbook">
          <ul>
            {visibleHeadings.map((heading) => (
              <li key={heading.id} className={`toc-level-${heading.level}`}>
                <a
                  href={`#${heading.id}`}
                  className={activeId === heading.id ? 'is-active' : ''}
                  aria-current={activeId === heading.id ? 'location' : undefined}
                  onClick={(event) => {
                    event.preventDefault()
                    onNavigate(heading.id)
                  }}
                  title={heading.text}
                >
                  {heading.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="toc-collapse"
          onClick={onCollapse}
          aria-label="Sembunyikan daftar isi"
        >
          <ChevronLeft aria-hidden="true" />
          <span>Sembunyikan</span>
        </button>
      </aside>
    </>
  )
}
