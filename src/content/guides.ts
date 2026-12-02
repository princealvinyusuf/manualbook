import addAdminHtml from './guides/3-4-menambahkan-admin.html?raw'
import ak1CardHtml from './guides/3-5-mencetak-kartu-ak1.html?raw'

export type GuideVisibility = 'public' | 'restricted'

export type Guide = {
  /** Anchor id; follows the slug style of the converted handbook headings. */
  id: string
  number: string
  title: string
  summary: string
  intro: string
  tip?: string
  /**
   * The per-section toggle. 'public' shows the guide on the landing page to
   * everyone; 'restricted' shows it only after the reader signs in.
   */
  visibility: GuideVisibility
  html: string
}

export const GUIDES_UPDATED_AT = '2 Desember 2026'

export const KARIRHUB_CONSOLE_URL = 'https://karirhub.console.kemnaker.go.id'

export const guides: Guide[] = [
  {
    id: '3-4-menambahkan-admin-untuk-daerah-anda',
    number: '3.4',
    title: 'Menambahkan Admin untuk Daerah Anda',
    summary:
      'Mengundang admin baru sesuai kewenangan Anda, dari pusat, provinsi, hingga kabupaten/kota.',
    intro:
      'Anda dapat mengundang admin lain untuk wilayah Anda melalui Karirhub Console. Role yang bisa diberikan mengikuti kewenangan Anda: pusat, provinsi, atau kabupaten/kota.',
    visibility: 'public',
    html: addAdminHtml,
  },
  {
    id: '3-5-mencetak-kartu-ak-1-dari-sisi-admin',
    number: '3.5',
    title: 'Mencetak Kartu AK-1 dari Sisi Admin',
    summary:
      'Menyiapkan profil dinas dan penanda tangan, lalu menerbitkan kartu AK-1 untuk pencari kerja.',
    intro:
      'Kartu AK-1 (kartu pencari kerja) diterbitkan oleh Admin Dinas. Lengkapi dulu identitas dinas dan profil penanda tangan, lalu terbitkan kartu dari halaman detail pencari kerja.',
    tip: 'Profil Dinas dan Profil Admin cukup dilengkapi sekali di awal. Setelah itu, untuk setiap pencari kerja cukup buka halaman detailnya, klik Cetak Kartu, lalu Buat Kartu AK-1.',
    visibility: 'public',
    html: ak1CardHtml,
  },
]

export function countSteps(html: string): number {
  return html.match(/class="step"/g)?.length ?? 0
}

export function guidesFor(isUnlocked: boolean): Guide[] {
  return guides.filter(
    (guide) => guide.visibility === 'public' || isUnlocked,
  )
}

export function findGuide(id: string): Guide | undefined {
  return guides.find((guide) => guide.id === id)
}
