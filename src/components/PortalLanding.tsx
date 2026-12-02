import {
  ArrowRight,
  BookOpenText,
  CalendarDays,
  ExternalLink,
  Info,
  ListChecks,
  LockKeyhole,
  LogIn,
  LogOut,
} from 'lucide-react'
import { useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import manualMeta from '../content/manual-meta.json'
import {
  countSteps,
  findGuide,
  GUIDES_UPDATED_AT,
  guidesFor,
  KARIRHUB_CONSOLE_URL,
} from '../content/guides'
import { scrollBehavior } from '../lib/motion'
import { BrandLockup } from './BrandLockup'
import { FigureZoomDialog } from './FigureZoomDialog'
import { GuideSection, type ZoomRequest } from './GuideSection'
import { ScrollTopButton } from './ScrollTopButton'
import { SiteFooter } from './SiteFooter'

type PortalLandingProps = {
  isUnlocked: boolean
  onSignIn: () => void
  onOpenHandbook: () => void
  onSignOut: () => void
}

type ManualHeadingRef = { id: string; text: string }

function currentHashId(): string {
  try {
    return decodeURIComponent(window.location.hash.slice(1))
  } catch {
    return ''
  }
}

// A shared link can point at a part that needs sign-in: a heading in the full
// handbook, or a guide that is not public. Name it, so the reader knows why
// they landed here.
function lockedTargetTitle(id: string, isUnlocked: boolean): string | null {
  if (!id || isUnlocked) return null
  const guide = findGuide(id)
  if (guide) return guide.visibility === 'restricted' ? guide.title : null
  const heading = (manualMeta.headings as ManualHeadingRef[]).find(
    (item) => item.id === id,
  )
  return heading?.text ?? null
}

function focusMain(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault()
  document.getElementById('main-content')?.focus()
}

export function PortalLanding({
  isUnlocked,
  onSignIn,
  onOpenHandbook,
  onSignOut,
}: PortalLandingProps) {
  const visibleGuides = guidesFor(isUnlocked)
  const [initialHash] = useState(currentHashId)
  const [zoom, setZoom] = useState<{
    request: ZoomRequest | null
    open: boolean
  }>({ request: null, open: false })
  const scrolledRef = useRef(false)

  const lockedTitle = useMemo(
    () => lockedTargetTitle(initialHash, isUnlocked),
    [initialHash, isUnlocked],
  )

  useLayoutEffect(() => {
    if (scrolledRef.current || !initialHash) return
    scrolledRef.current = true
    const guide = findGuide(initialHash)
    if (guide && (guide.visibility === 'public' || isUnlocked)) {
      document.getElementById(initialHash)?.scrollIntoView({ block: 'start' })
    }
  }, [initialHash, isUnlocked])

  const jumpTo = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault()
    const target = document.getElementById(id)
    if (!target) return
    target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    window.history.replaceState(window.history.state, '', `#${id}`)
    target.focus({ preventScroll: true })
  }

  const publicCount = visibleGuides.filter(
    (guide) => guide.visibility === 'public',
  ).length

  return (
    <div className="landing">
      <a className="skip-link" href="#main-content" onClick={focusMain}>
        Lewati ke Konten
      </a>

      <header className="landing-header">
        <div className="landing-header-inner">
          <BrandLockup
            onHome={() =>
              window.scrollTo({ top: 0, behavior: scrollBehavior() })
            }
          />
          <div className="header-actions">
            {isUnlocked ? (
              <>
                <button
                  type="button"
                  className="primary-button"
                  onClick={onOpenHandbook}
                >
                  <BookOpenText aria-hidden="true" />
                  Buka Handbook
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
              </>
            ) : (
              <button
                type="button"
                className="primary-button"
                onClick={onSignIn}
              >
                <LogIn aria-hidden="true" />
                Masuk
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className="landing-main" tabIndex={-1}>
        {lockedTitle && (
          <div className="landing-banner" role="status">
            <span className="landing-banner-icon" aria-hidden="true">
              <LockKeyhole />
            </span>
            <p>
              Tautan yang Anda buka mengarah ke bagian{' '}
              <strong>“{lockedTitle}”</strong> di handbook lengkap. Masuk
              untuk membacanya.
            </p>
            <button type="button" className="primary-button" onClick={onSignIn}>
              Masuk
            </button>
          </div>
        )}

        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="hero-org">
            <span className="hero-emblem">
              <img
                src={`${import.meta.env.BASE_URL}cover-logo.png`}
                alt=""
                width="32"
                height="32"
              />
            </span>
            <p className="eyebrow">
              Kementerian Ketenagakerjaan Republik Indonesia
            </p>
          </div>
          <h1 id="landing-title">Portal Panduan Karirhub</h1>
          <p className="landing-lead">
            Panduan resmi penggunaan Karirhub bagi pencari kerja, pemberi kerja,
            dan admin. Panduan di halaman ini terbuka untuk umum, sedangkan
            handbook lengkap dapat dibaca setelah masuk.
          </p>
          <div className="hero-meta">
            <span>
              <ListChecks aria-hidden="true" />
              {publicCount} Panduan Publik
            </span>
            <span>
              <CalendarDays aria-hidden="true" />
              Diperbarui {GUIDES_UPDATED_AT}
            </span>
          </div>
        </section>

        <section className="guide-index" aria-labelledby="guide-index-title">
          <div className="guide-index-head">
            <h2 id="guide-index-title">Panduan yang Tersedia</h2>
            <a
              className="console-link"
              href={KARIRHUB_CONSOLE_URL}
              target="_blank"
              rel="noreferrer"
            >
              Buka Karirhub Console
              <ExternalLink aria-hidden="true" />
              <span className="sr-only">(membuka tab baru)</span>
            </a>
          </div>
          <div className="guide-cards">
            {visibleGuides.map((guide) => (
              <article className="guide-card" key={guide.id}>
                <div className="guide-card-top">
                  <span className="guide-number">{guide.number}</span>
                  {guide.visibility === 'restricted' && (
                    <span className="guide-badge">
                      <LockKeyhole aria-hidden="true" />
                      Terbatas
                    </span>
                  )}
                </div>
                <h3>
                  <a
                    href={`#${guide.id}`}
                    onClick={(event) => jumpTo(event, guide.id)}
                  >
                    {guide.title}
                  </a>
                </h3>
                <p>{guide.summary}</p>
                <div className="guide-card-foot">
                  <span>{countSteps(guide.html)} Langkah</span>
                  <span className="guide-card-go" aria-hidden="true">
                    Baca Panduan
                    <ArrowRight />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <p className="data-note">
          <Info aria-hidden="true" />
          Tampilan layar pada panduan ini dibuat ulang dengan data contoh.
          Nama, email, dan NIP di dalamnya bukan data asli.
        </p>

        <div className="guide-list">
          {visibleGuides.map((guide) => (
            <GuideSection
              key={guide.id}
              guide={guide}
              onZoom={(request) => setZoom({ request, open: true })}
            />
          ))}
        </div>

        <section
          className="restricted-cta"
          aria-labelledby="restricted-cta-title"
        >
          <span className="restricted-icon" aria-hidden="true">
            {isUnlocked ? <BookOpenText /> : <LockKeyhole />}
          </span>
          <div className="restricted-copy">
            <h2 id="restricted-cta-title">Handbook Lengkap</h2>
            <p>
              {isUnlocked
                ? 'Anda sudah masuk. Lanjutkan membaca handbook admin, manualbook pengguna, serta panduan pemecahan masalah Karirhub.'
                : 'Handbook admin, manualbook pengguna, serta panduan pemecahan masalah Karirhub tersedia bagi pengguna yang memiliki kata sandi.'}
            </p>
          </div>
          {isUnlocked ? (
            <button
              type="button"
              className="primary-button"
              onClick={onOpenHandbook}
            >
              <BookOpenText aria-hidden="true" />
              Buka Handbook
            </button>
          ) : (
            <button type="button" className="primary-button" onClick={onSignIn}>
              <LogIn aria-hidden="true" />
              Masuk
            </button>
          )}
        </section>

        <SiteFooter />
      </main>

      <ScrollTopButton />
      <FigureZoomDialog
        request={zoom.request}
        open={zoom.open}
        onClose={() => setZoom((current) => ({ ...current, open: false }))}
      />
    </div>
  )
}
