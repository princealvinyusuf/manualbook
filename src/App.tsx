import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { AccessibilityMenu } from './components/AccessibilityMenu'
import { PasswordGate } from './components/PasswordGate'
import { PortalLanding } from './components/PortalLanding'
import { ViewLoading } from './components/ViewLoading'
import { findGuide } from './content/guides'
import { prefersReducedMotion } from './lib/motion'

type View = 'landing' | 'login' | 'reader'
type HistoryState = { view?: View } | null
type ScrollTarget = number | 'keep'

// The full handbook (235 KB of HTML) loads only once someone signs in.
const loadReader = () => import('./components/ManualReader')
const ManualReader = lazy(loadReader)

const TITLES: Record<View, string> = {
  landing: 'Portal Panduan Karirhub',
  login: 'Masuk · Portal Panduan Karirhub',
  reader: 'Handbook Lengkap · Portal Panduan Karirhub',
}

function historyView(): View | undefined {
  return (window.history.state as HistoryState)?.view
}

// Access is never stored, so a reload of the handbook asks for the password
// again instead of dropping the reader back on the landing page.
function initialView(): View {
  const view = historyView()
  return view === 'login' || view === 'reader' ? 'login' : 'landing'
}

function currentHashId(): string {
  try {
    return decodeURIComponent(window.location.hash.slice(1))
  } catch {
    return ''
  }
}

function landingUrl(): string {
  return window.location.pathname + window.location.search
}

function App() {
  const [view, setView] = useState<View>(initialView)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const viewRef = useRef(view)
  const unlockedRef = useRef(false)
  const landingScrollRef = useRef(0)
  const loginPushedRef = useRef(false)
  const firstViewRef = useRef(true)

  const commitView = useCallback((next: View, scroll: ScrollTarget) => {
    if (viewRef.current === 'landing') landingScrollRef.current = window.scrollY
    viewRef.current = next

    const apply = () => {
      flushSync(() => setView(next))
      if (scroll !== 'keep') window.scrollTo({ top: scroll, behavior: 'auto' })
    }

    if (typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
      apply()
    } else {
      document.startViewTransition(apply)
    }
  }, [])

  const setUnlocked = (value: boolean) => {
    unlockedRef.current = value
    setIsUnlocked(value)
  }

  useEffect(() => {
    if (!historyView()) window.history.replaceState({ view: 'landing' }, '')
  }, [])

  useEffect(() => {
    document.title = TITLES[view]
    if (view === 'login') void loadReader().catch(() => undefined)

    if (firstViewRef.current) {
      firstViewRef.current = false
      return
    }
    // The login form and the handbook move focus themselves.
    if (view === 'landing') {
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }
  }, [view])

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const stateView = (event.state as HistoryState)?.view
      let next: View =
        stateView ??
        (viewRef.current === 'reader' && unlockedRef.current
          ? 'reader'
          : 'landing')
      if (next === 'reader' && !unlockedRef.current) next = 'login'
      if (next === 'login' && unlockedRef.current) next = 'reader'
      if (next === viewRef.current) return

      loginPushedRef.current = false
      commitView(next, next === 'landing' ? landingScrollRef.current : 0)
    }

    // A page restored from the back-forward cache locks again, as before.
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return
      unlockedRef.current = false
      setIsUnlocked(false)
      if (viewRef.current === 'reader') {
        viewRef.current = 'login'
        setView('login')
      }
    }

    window.addEventListener('popstate', handlePopState)
    window.addEventListener('pageshow', handlePageShow)
    return () => {
      window.removeEventListener('popstate', handlePopState)
      window.removeEventListener('pageshow', handlePageShow)
    }
  }, [commitView])

  const openReader = () => {
    window.history.pushState({ view: 'reader' }, '', landingUrl())
    commitView('reader', 0)
  }

  const openLogin = () => {
    if (unlockedRef.current) {
      openReader()
      return
    }
    window.history.pushState({ view: 'login' }, '', window.location.href)
    loginPushedRef.current = true
    // The sign-in page places its own scroll position.
    commitView('login', 'keep')
  }

  const handleUnlock = () => {
    setUnlocked(true)
    loginPushedRef.current = false

    // A link to a guide that needs sign-in returns to that guide.
    if (findGuide(currentHashId())?.visibility === 'restricted') {
      window.history.replaceState({ view: 'landing' }, '', window.location.href)
      commitView('landing', 'keep')
      return
    }

    window.history.replaceState({ view: 'reader' }, '', window.location.href)
    commitView('reader', currentHashId() ? 'keep' : 0)
  }

  const leaveLogin = () => {
    if (loginPushedRef.current) {
      loginPushedRef.current = false
      window.history.back()
      return
    }
    window.history.replaceState({ view: 'landing' }, '', window.location.href)
    commitView('landing', landingScrollRef.current)
  }

  const goHome = () => {
    window.history.pushState({ view: 'landing' }, '', landingUrl())
    commitView('landing', landingScrollRef.current)
  }

  const signOut = () => {
    const wasOnLanding = viewRef.current === 'landing'
    setUnlocked(false)
    window.history.replaceState({ view: 'landing' }, '', landingUrl())
    commitView('landing', wasOnLanding ? 'keep' : landingScrollRef.current)
  }

  const showGate = view === 'login' || (view === 'reader' && !isUnlocked)

  return (
    <>
      {view === 'landing' && (
        <PortalLanding
          isUnlocked={isUnlocked}
          onSignIn={openLogin}
          onOpenHandbook={openReader}
          onSignOut={signOut}
        />
      )}
      {showGate && <PasswordGate onUnlock={handleUnlock} onBack={leaveLogin} />}
      {view === 'reader' && isUnlocked && (
        <Suspense fallback={<ViewLoading label="Memuat handbook…" />}>
          <ManualReader onHome={goHome} onSignOut={signOut} />
        </Suspense>
      )}
      <AccessibilityMenu resetKey={view} />
    </>
  )
}

export default App
