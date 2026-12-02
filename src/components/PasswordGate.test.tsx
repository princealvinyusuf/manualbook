import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { checkPortalPassword } from '../lib/access'
import { PasswordGate } from './PasswordGate'

vi.mock('../lib/access', () => ({
  checkPortalPassword: vi.fn(),
}))

const check = vi.mocked(checkPortalPassword)

describe('PasswordGate', () => {
  beforeEach(() => {
    check.mockReset()
    check.mockImplementation(async (value: string) =>
      value === 'kata-sandi-uji' ? 'valid' : 'invalid',
    )
  })

  it('asks for a password before checking', async () => {
    const user = userEvent.setup()
    render(<PasswordGate onUnlock={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /Buka Handbook/ }))

    expect(check).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Masukkan kata sandi terlebih dahulu.',
    )
  })

  it('rejects an incorrect password and keeps the handbook locked', async () => {
    const user = userEvent.setup()
    const onUnlock = vi.fn()
    render(<PasswordGate onUnlock={onUnlock} />)

    await user.type(screen.getByLabelText('Kata Sandi'), 'salah')
    await user.click(screen.getByRole('button', { name: /Buka Handbook/ }))

    expect(onUnlock).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Kata sandi tidak sesuai',
    )
    expect(screen.getByLabelText('Kata Sandi')).toHaveValue('')
  })

  it('unlocks with the configured password', async () => {
    const user = userEvent.setup()
    const onUnlock = vi.fn()
    render(<PasswordGate onUnlock={onUnlock} />)

    await user.type(screen.getByLabelText('Kata Sandi'), 'kata-sandi-uji')
    await user.click(screen.getByRole('button', { name: /Buka Handbook/ }))

    expect(onUnlock).toHaveBeenCalledOnce()
  })

  it('explains when the password cannot be checked', async () => {
    const user = userEvent.setup()
    check.mockResolvedValue('unavailable')
    render(<PasswordGate onUnlock={vi.fn()} />)

    await user.type(screen.getByLabelText('Kata Sandi'), 'apa saja')
    await user.click(screen.getByRole('button', { name: /Buka Handbook/ }))

    expect(screen.getByRole('alert')).toHaveTextContent('HTTPS')
  })

  it('goes back with the button or the Escape key', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    render(<PasswordGate onUnlock={vi.fn()} onBack={onBack} />)

    await user.click(screen.getByRole('button', { name: 'Kembali ke Beranda' }))
    await user.keyboard('{Escape}')

    expect(onBack).toHaveBeenCalledTimes(2)
  })
})
