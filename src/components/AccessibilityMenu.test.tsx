import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { A11Y_STORAGE_KEY } from '../lib/a11y'
import { AccessibilityMenu } from './AccessibilityMenu'

async function openMenu(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Menu aksesibilitas' }))
  return screen.getByRole('dialog', { name: 'Aksesibilitas' })
}

describe('AccessibilityMenu', () => {
  it('turns on high contrast and remembers it', async () => {
    const user = userEvent.setup()
    render(<AccessibilityMenu resetKey="landing" />)
    await openMenu(user)

    const tile = screen.getByRole('button', { name: 'Kontras Tinggi' })
    await user.click(tile)

    expect(tile).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement).toHaveAttribute('data-a11y-contrast')
    expect(window.localStorage.getItem(A11Y_STORAGE_KEY)).toContain(
      '"highContrast":true',
    )
  })

  it('enlarges text step by step', async () => {
    const user = userEvent.setup()
    render(<AccessibilityMenu resetKey="landing" />)
    await openMenu(user)

    await user.click(screen.getByRole('button', { name: 'Perbesar teks' }))

    expect(document.documentElement).toHaveAttribute('data-text-scale', '1')
    expect(screen.getByText('112,5%')).toBeInTheDocument()
  })

  it('resets every setting', async () => {
    const user = userEvent.setup()
    render(<AccessibilityMenu resetKey="landing" />)
    await openMenu(user)

    await user.click(screen.getByRole('button', { name: 'Hentikan Animasi' }))
    await user.click(screen.getByRole('button', { name: /Atur Ulang/ }))

    expect(document.documentElement).not.toHaveAttribute('data-a11y-motion')
    expect(window.localStorage.getItem(A11Y_STORAGE_KEY)).toBeNull()
  })

  it('closes with Escape and returns focus to its button', async () => {
    const user = userEvent.setup()
    render(<AccessibilityMenu resetKey="landing" />)
    const dialog = await openMenu(user)

    await user.keyboard('{Escape}')

    expect(dialog).toHaveAttribute('data-state', 'closed')
    expect(
      screen.getByRole('button', { name: 'Menu aksesibilitas' }),
    ).toHaveFocus()
  })

  it('says so when reading aloud is not supported', async () => {
    const user = userEvent.setup()
    render(<AccessibilityMenu resetKey="landing" />)
    await openMenu(user)

    await user.click(screen.getByRole('button', { name: 'Bacakan Halaman' }))

    expect(
      screen.getByText(/belum mendukung fitur bacakan halaman/),
    ).toBeInTheDocument()
  })
})
