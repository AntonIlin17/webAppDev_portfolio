import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import PortfolioContact from '../pages/PortfolioContact.jsx'
import me from '../components/portfolio/identity.js'

// The test browser cannot draw, so the page takes its plain path: no hands, no animation.
// The animation's own parts are tested in contactAnimation.test.js.

const letter = { name: 'Sam Rivera', email: 'sam@example.com', message: 'Hello Anton, are you free in May?' }

function renderContact() {
  render(<MemoryRouter><PortfolioContact /></MemoryRouter>)
}

function openForm() {
  fireEvent.click(screen.getByRole('button', { name: 'Contact form' }))
}

function writeAndSend() {
  openForm()
  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: letter.name } })
  fireEvent.change(screen.getByLabelText('Your email'), { target: { value: letter.email } })
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: letter.message } })
  fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
}

const answer = (status, body) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) })

describe('Contact page', () => {
  const key = me.contactFormKey

  beforeEach(() => {
    me.contactFormKey = 'test-key'
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    me.contactFormKey = key
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('has a form key, so messages go to the form service', () => {
    expect(key).toMatch(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/)
  })

  it('shows the address and a footer without account links, and no form until it is asked for', () => {
    renderContact()
    expect(screen.getByRole('heading', { level: 1 }).querySelector('a')).toHaveAttribute('href', `mailto:${me.email}`)
    expect(screen.getByRole('button', { name: 'Copy address' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toHaveTextContent(`© ${new Date().getFullYear()} ${me.name}`)
    expect(screen.queryByRole('link', { name: /login|dashboard/i })).not.toBeInTheDocument()
    expect(document.body).not.toHaveTextContent(/cabinet/i)
  })

  it('opens the form over the page, and closes it with Escape', () => {
    renderContact()
    openForm()
    const dialog = screen.getByRole('dialog', { name: 'Send a message' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByLabelText('Your name')).toBeRequired()
    expect(screen.getByLabelText('Your email')).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Message')).toBeRequired()

    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Contact form' })).toHaveFocus()
  })

  it('keeps what was written when the form is closed and opened again', () => {
    renderContact()
    openForm()
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: letter.message } })
    fireEvent.click(screen.getByRole('button', { name: 'Close the form' }))
    openForm()
    expect(screen.getByLabelText('Message')).toHaveValue(letter.message)
  })

  it('sends the message to the form service and thanks the visitor', async () => {
    fetch.mockReturnValue(answer(200, { success: true }))
    renderContact()
    writeAndSend()

    expect(await screen.findByText(/Thanks, Sam Rivera\./)).toBeInTheDocument()
    const [url, request] = fetch.mock.calls[0]
    expect(url).toBe('https://api.web3forms.com/submit')
    expect(JSON.parse(request.body)).toMatchObject({ access_key: 'test-key', subject: 'Portfolio message from Sam Rivera', ...letter })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    openForm()
    expect(screen.getByLabelText('Message')).toHaveValue('')
  })

  it('keeps the message and offers it as an email when the service refuses it', async () => {
    fetch.mockReturnValue(answer(400, { success: false }))
    renderContact()
    writeAndSend()

    const fallback = await screen.findByRole('link', { name: 'Send it as an email instead' })
    expect(fallback.getAttribute('href')).toContain(`mailto:${me.email}?subject=`)
    expect(decodeURIComponent(fallback.getAttribute('href'))).toContain(letter.message)
    expect(screen.getByLabelText('Message')).toHaveValue(letter.message)
  })

  it('offers the email when the service cannot be reached at all', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'))
    renderContact()
    writeAndSend()
    expect(await screen.findByRole('link', { name: 'Send it as an email instead' })).toBeInTheDocument()
  })

  it('opens the mail app instead when no form key is set', async () => {
    me.contactFormKey = ''
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    renderContact()
    writeAndSend()

    await waitFor(() => expect(open).toHaveBeenCalledTimes(1))
    expect(open.mock.calls[0][0]).toContain(`mailto:${me.email}?subject=`)
    expect(fetch).not.toHaveBeenCalled()
    expect(screen.getByRole('link', { name: 'open it here' })).toBeInTheDocument()
  })

  it('ignores a submission that ticks the hidden box', () => {
    renderContact()
    openForm()
    document.querySelector('input[name="botcheck"]').checked = true
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: letter.name } })
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
    expect(fetch).not.toHaveBeenCalled()
  })
})
