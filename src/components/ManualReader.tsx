import {
  FileText,
  House,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react'
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from 'react'
import manualHtml from '../content/manual.html?raw'
import manualMeta from '../content/manual-meta.json'
import { scrollBehavior } from '../lib/motion'
import { BrandLockup } from './BrandLockup'
import { ManualSearch, type SearchResult } from './ManualSearch'
import { ScrollTopButton } from './ScrollTopButton'
import { SiteFooter } from './SiteFooter'
import { TableOfContents, type ManualHeading } from './TableOfContents'

type SearchSection = SearchResult & {
  searchableText: string
}

const headings = manualMeta.headings as ManualHeading[]

function buildSearchIndex(html: string): SearchSection[] {
  const document = new DOMParser().parseFromString(
    `<article>${html}</article>`,
    'text/html',
  )

  return headings.map((heading) => {
    const element = document.getElementById(heading.id)
    const sectionParts: string[] = []
    let sibling = element?.nextElementSibling

    while (sibling && !/^H[1-6]$/.test(sibling.tagName)) {
      const text = sibling.textContent?.trim().replace(/\s+/g, ' ')
      if (text) sectionParts.push(text)
      sibling = sibling.nextElementSibling
    }

    const sectionText = sectionParts.join(' ')
    return {
      id: heading.id,
      title: heading.text,
      snippet:
        sectionText.slice(0, 155) + (sectionText.length > 155 ? '…' : ''),
      searchableText: `${heading.text} ${sectionText}`.toLocaleLowerCase('id'),
    }
  })
}

function currentHashId(): string {
  try {
    return decodeURIComponent(window.location.hash.slice(1))
  } catch {
    return ''
  }
}

type ManualReaderProps = {
  onHome: () => void
  onSignOut: () => void
}

export default function ManualReader({ onHome, onSignOut }: ManualReaderProps) {
  const [activeId, setActiveId] = useState(currentHashId)
  const [tocCollapsed, setTocCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const navWasOpenRef = useRef(false)

  const searchIndex = useMemo(() => buildSearchIndex(manualHtml), [])
  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase('id')
    if (query.length < 2) return []

    const terms = query.split(/\s+/)
    return searchIndex
      .filter((section) =>
        terms.every((term) => section.searchableText.includes(term)),
      )
      .sort((a, b) => {
        const aTitleMatch = a.title.toLocaleLowerCase('id').includes(query)
        const bTitleMatch = b.title.toLocaleLowerCase('id').includes(query)
        return Number(bTitleMatch) - Number(aTitleMatch)
      })
      .slice(0, 8)
  }, [searchIndex, searchQuery])

  // Opening the handbook from a shared link lands on that heading.
  useLayoutEffect(() => {
    const target = document.getElementById(currentHashId())
    if (target) {
      target.scrollIntoView({ block: 'start' })
      target.focus({ preventScroll: true })
      return
    }
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    const headingElements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => Boolean(element))

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target.id) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-112px 0px -72% 0px', threshold: 0 },
    )

    headingElements.forEach((heading) => observer.observe(heading))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        document
          .querySelector<HTMLInputElement>('.manual-search input')
          ?.focus()
      }
      if (event.key === 'Escape' && !event.defaultPrevented) {
        setMobileNavOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Return focus to the menu button when the mobile contents panel closes.
  useEffect(() => {
    if (navWasOpenRef.current && !mobileNavOpen) {
      menuButtonRef.current?.focus({ preventScroll: true })
    }
    navWasOpenRef.current = mobileNavOpen
  }, [mobileNavOpen])

  const navigateTo = (id: string) => {
    const target = document.getElementById(id)
    if (!target) return

    target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    window.history.replaceState(window.history.state, '', `#${id}`)
    target.focus({ preventScroll: true })
    setActiveId(id)
    setMobileNavOpen(false)
  }

  const goHome = (event?: MouseEvent<HTMLAnchorElement>) => {
    event?.preventDefault()
    onHome()
  }

  return (
    <div className={`portal-shell ${tocCollapsed ? 'toc-is-collapsed' : ''}`}>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main-content')?.focus()
        }}
      >
        Lewati ke Konten
      </a>

      <header className="site-header">
        <div className="header-brand">
          <button
            ref={menuButtonRef}
            type="button"
            className="icon-button mobile-menu"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Buka daftar isi"
            aria-expanded={mobileNavOpen}
            aria-controls="toc-sidebar"
          >
            <Menu aria-hidden="true" />
          </button>
          <BrandLockup onHome={onHome} />
        </div>

        <ManualSearch
          query={searchQuery}
          results={searchResults}
          onQueryChange={setSearchQuery}
          onNavigate={navigateTo}
        />

        <div className="reader-actions">
          <button
            type="button"
            className="ghost-button"
            onClick={onHome}
            aria-label="Beranda"
          >
            <House aria-hidden="true" />
            <span className="action-label">Beranda</span>
          </button>
          <button
            type="button"
            className="ghost-button"
            onClick={onSignOut}
            aria-label="Keluar"
          >
            <LogOut aria-hidden="true" />
            <span className="action-label">Keluar</span>
          </button>
        </div>
      </header>

      <TableOfContents
        headings={headings}
        activeId={activeId}
        collapsed={tocCollapsed}
        mobileOpen={mobileNavOpen}
        onCollapse={() => setTocCollapsed((collapsed) => !collapsed)}
        onCloseMobile={() => setMobileNavOpen(false)}
        onNavigate={navigateTo}
      />

      {tocCollapsed && (
        <button
          type="button"
          className="restore-toc"
          onClick={() => setTocCollapsed(false)}
          aria-label="Tampilkan daftar isi"
        >
          <PanelLeftOpen aria-hidden="true" />
        </button>
      )}

      <main id="main-content" className="reading-area" tabIndex={-1}>
        <div className="reading-frame">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <ol>
              <li>
                <a href="./" onClick={goHome}>
                  Beranda
                </a>
              </li>
              <li aria-current="page">Panduan Penggunaan dan Operasional</li>
            </ol>
          </nav>

          <section className="document-hero" aria-labelledby="document-title">
            <div className="document-hero-copy">
              <p className="eyebrow">
                Dokumentasi Resmi · Versi {manualMeta.version}
              </p>
              <h1 id="document-title">{manualMeta.title}</h1>
              <p>{manualMeta.subtitle}</p>
              <div className="document-meta">
                <span>
                  <FileText aria-hidden="true" />
                  {headings.length} Bagian
                </span>
                <span>Diperbarui {manualMeta.updatedAt}</span>
              </div>
            </div>
          </section>

          <div className="article-toolbar">
            <span>Isi Dokumen</span>
            <button
              type="button"
              onClick={() => setTocCollapsed((collapsed) => !collapsed)}
            >
              {tocCollapsed ? (
                <PanelLeftOpen aria-hidden="true" />
              ) : (
                <PanelLeftClose aria-hidden="true" />
              )}
              {tocCollapsed ? 'Tampilkan Navigasi' : 'Sembunyikan Navigasi'}
            </button>
          </div>

          <article
            className="manual-article"
            dangerouslySetInnerHTML={{ __html: manualHtml }}
          />

          <SiteFooter />
        </div>
      </main>

      <ScrollTopButton />
    </div>
  )
}
