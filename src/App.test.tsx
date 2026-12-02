import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('./lib/access', () => ({
  checkPortalPassword: vi.fn(async (value: string) =>
    value === 'kata-sandi-uji' ? 'valid' : 'invalid',
  ),
}))

const HANDBOOK_TITLE = 'Panduan Penggunaan dan Operasional Karirhub'

function header() {
  return within(screen.getByRole('banner'))
}

async function signIn(user: ReturnType<typeof userEvent.setup>) {
  await user.click(header().getByRole('button', { name: 'Masuk' }))
  await user.type(screen.getByLabelText('Kata Sandi'), 'kata-sandi-uji')
  await user.click(screen.getByRole('button', { name: /Buka Handbook/ }))
  await screen.findByRole(
    'heading',
    { level: 1, name: HANDBOOK_TITLE },
    { timeout: 5000 },
  )
}

describe('Karirhub manual portal', () => {
  it('shows the public guides without a password', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Portal Panduan Karirhub' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Menambahkan Admin untuk Daerah Anda',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Mencetak Kartu AK-1 dari Sisi Admin',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: /menu Undangan Admin Karirhub/ }),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('Kata Sandi')).not.toBeInTheDocument()
    expect(document.title).toBe('Portal Panduan Karirhub')
  })

  it('speaks to every Karirhub user under the Karirhub mark', () => {
    const { container } = render(<App />)

    expect(
      screen.getByText(/bagi pencari kerja, pemberi kerja, dan admin/),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Karirhub Console bagi admin dinas/)).toBeNull()

    const home = header().getByRole('link', {
      name: 'Karirhub Portal Panduan, ke beranda',
    })
    expect(home).toHaveTextContent('Karirhub')
    expect(home.querySelector('.brand-symbol svg')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
    expect(container.querySelector('footer .brand-symbol svg')).not.toBeNull()
  })

  it('opens the sign-in page from the header and returns home', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(header().getByRole('button', { name: 'Masuk' }))
    expect(
      screen.getByRole('heading', { name: 'Masukkan Kata Sandi' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('Masuk · Portal Panduan Karirhub')

    await user.click(screen.getByRole('button', { name: 'Kembali ke Beranda' }))
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Portal Panduan Karirhub',
      }),
    ).toBeInTheDocument()
  })

  it('keeps the handbook locked after a wrong password', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(header().getByRole('button', { name: 'Masuk' }))
    await user.type(screen.getByLabelText('Kata Sandi'), 'salah')
    await user.click(screen.getByRole('button', { name: /Buka Handbook/ }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Kata sandi tidak sesuai',
    )
    expect(
      screen.queryByRole('heading', { name: HANDBOOK_TITLE }),
    ).not.toBeInTheDocument()
  })

  it('opens the full handbook after signing in', async () => {
    const user = userEvent.setup()
    render(<App />)

    await signIn(user)

    expect(screen.getByLabelText('Daftar isi')).toBeInTheDocument()
    expect(screen.getByLabelText('Cari di dalam panduan')).toBeInTheDocument()
    expect(document.title).toBe('Handbook Lengkap · Portal Panduan Karirhub')
  })

  it('goes home while staying signed in, then signs out', async () => {
    const user = userEvent.setup()
    render(<App />)
    await signIn(user)

    await user.click(header().getByRole('button', { name: 'Beranda' }))
    expect(
      header().getByRole('button', { name: /Buka Handbook/ }),
    ).toBeInTheDocument()

    await user.click(header().getByRole('button', { name: 'Keluar' }))
    expect(header().getByRole('button', { name: 'Masuk' })).toBeInTheDocument()
  })

  it('signs out from the handbook back to the public page', async () => {
    const user = userEvent.setup()
    render(<App />)
    await signIn(user)

    await user.click(header().getByRole('button', { name: 'Keluar' }))

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Portal Panduan Karirhub',
      }),
    ).toBeInTheDocument()
    expect(header().getByRole('button', { name: 'Masuk' })).toBeInTheDocument()
  })

  it('explains a shared link that points into the handbook', () => {
    window.history.replaceState(null, '', '/#6-pencari-kerja')
    render(<App />)

    expect(screen.getByText(/mengarah ke bagian/)).toHaveTextContent(
      '6. PENCARI KERJA',
    )
  })
})
