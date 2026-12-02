import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { checkPortalPassword } from '../lib/access'
import { KarirhubMark } from './KarirhubMark'

type PasswordGateProps = {
  onUnlock: () => void
  onBack?: () => void
}

const MESSAGES = {
  empty: 'Masukkan kata sandi terlebih dahulu.',
  invalid: 'Kata sandi tidak sesuai. Periksa kembali, lalu coba lagi.',
  unavailable:
    'Kata sandi belum dapat diperiksa di koneksi ini. Buka portal melalui alamat HTTPS, lalu coba lagi.',
} as const

export function PasswordGate({ onUnlock, onBack }: PasswordGateProps) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [checking, setChecking] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true })
    // On phones the form sits below the welcome panel: show the whole card,
    // not just the field, so the heading and instructions stay in view.
    if (window.matchMedia?.('(max-width: 820px)').matches) {
      cardRef.current?.scrollIntoView({ block: 'start' })
    } else {
      window.scrollTo({ top: 0 })
    }
  }, [])

  useEffect(() => {
    if (!onBack) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) onBack()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onBack])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (checking) return

    if (!password.trim()) {
      setError(MESSAGES.empty)
      inputRef.current?.focus()
      return
    }

    setChecking(true)
    const result = await checkPortalPassword(password)
    setChecking(false)

    if (result === 'valid') {
      setError('')
      onUnlock()
      return
    }

    setError(MESSAGES[result])
    setPassword('')
    inputRef.current?.focus()
  }

  return (
    <main className="gate-shell" id="main-content" tabIndex={-1}>
      <div className="gate-orb gate-orb-one" />
      <div className="gate-orb gate-orb-two" />

      {onBack && (
        <button
          type="button"
          className="ghost-button gate-back"
          onClick={onBack}
          aria-label="Kembali ke Beranda"
        >
          <ArrowLeft aria-hidden="true" />
          <span className="action-label">Kembali ke Beranda</span>
        </button>
      )}

      <section className="gate-welcome" aria-labelledby="gate-heading">
        <div className="brand-lockup brand-lockup-light">
          <span className="brand-symbol" aria-hidden="true">
            <KarirhubMark />
          </span>
          <span>
            <strong>
              Karir<span>hub</span>
            </strong>
            <small>Kementerian Ketenagakerjaan RI</small>
          </span>
        </div>

        <div className="gate-copy">
          <p className="eyebrow">Pusat Pengetahuan Karirhub</p>
          <h1 id="gate-heading">Panduan lengkap untuk setiap langkah.</h1>
          <p>
            Akses handbook, manual operasional, serta panduan pemecahan masalah
            Karirhub dalam satu ruang baca yang mudah ditelusuri.
          </p>
        </div>

        <div className="gate-trust">
          <ShieldCheck aria-hidden="true" />
          <span>
            <strong>Dokumen Internal</strong>
            Handbook lengkap hanya untuk pengguna yang memiliki kata sandi.
          </span>
        </div>
      </section>

      <section className="gate-panel" aria-label="Masuk ke handbook lengkap">
        <div className="gate-card" ref={cardRef}>
          <span className="gate-icon" aria-hidden="true">
            <LockKeyhole />
          </span>
          <p className="eyebrow">Akses Terbatas</p>
          <h2>Masukkan Kata Sandi</h2>
          <p className="gate-instruction">
            Gunakan kata sandi yang telah diberikan untuk membuka handbook
            lengkap Karirhub.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="portal-password">Kata Sandi</label>
            <div className={`password-field ${error ? 'has-error' : ''}`}>
              <input
                ref={inputRef}
                id="portal-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  if (error) setError('')
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'password-error' : undefined}
                autoComplete="off"
                placeholder="Masukkan kata sandi"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={
                  showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
                }
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>
            <p id="password-error" className="field-error" role="alert">
              {error}
            </p>
            <button
              className="primary-button gate-submit"
              type="submit"
              aria-busy={checking}
            >
              {checking ? 'Memeriksa…' : 'Buka Handbook'}
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="gate-note">
            Kata sandi akan diminta lagi setiap kali halaman dibuka atau dimuat
            ulang.
          </p>
        </div>
      </section>
    </main>
  )
}
