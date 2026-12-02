import { BookOpen } from 'lucide-react'

export function SiteFooter() {
  return (
    <footer className="document-footer">
      <div className="brand-symbol" aria-hidden="true">
        <BookOpen />
      </div>
      <div className="document-footer-copy">
        <strong>Portal Panduan Karirhub</strong>
        <p>
          Disusun oleh Tim Sistem Informasi Pasar Kerja, Pusat Pasar Kerja,
          Kementerian Ketenagakerjaan Republik Indonesia.
        </p>
      </div>
      <span className="document-footer-version">Versi {__APP_VERSION__}</span>
    </footer>
  )
}
