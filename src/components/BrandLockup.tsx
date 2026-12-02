import type { MouseEvent } from 'react'
import { KarirhubMark } from './KarirhubMark'

type BrandLockupProps = {
  onHome: () => void
}

export function BrandLockup({ onHome }: BrandLockupProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Let modified clicks open the landing page in a new tab as usual.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
      return
    }
    event.preventDefault()
    onHome()
  }

  return (
    <a
      href="./"
      className="brand-lockup"
      onClick={handleClick}
      aria-label="Karirhub Portal Panduan, ke beranda"
    >
      <span className="brand-symbol" aria-hidden="true">
        <KarirhubMark />
      </span>
      <span>
        <strong>
          Karir<span>hub</span>
        </strong>
        <small>Portal Panduan</small>
      </span>
    </a>
  )
}
