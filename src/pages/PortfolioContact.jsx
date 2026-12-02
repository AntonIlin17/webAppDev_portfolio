import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Artwork from '../components/portfolio/Artwork.jsx'
import me from '../components/portfolio/identity.js'

const FORM_SERVICE = 'https://api.web3forms.com/submit'

// The same message as an email the visitor can send from their own mail app.
function asEmail({ name, email, message }) {
  const subject = encodeURIComponent(`Portfolio message from ${name}`)
  const body = encodeURIComponent(`${message}\n\n${name}\n${email}`)
  return `mailto:${me.email}?subject=${subject}&body=${body}`
}

/**
 * The contact page: the email address set large beside a reaching hand, a short form
 * underneath it, and a one-line footer.
 *
 * The form is delivered by Web3Forms to the inbox behind `contactFormKey` in identity.js.
 * A message is never dropped: if the service cannot be reached, or no key is set,
 * the visitor is handed the same message as an email to send themselves.
 */
export default function PortfolioContact() {
  const [copied, setCopied] = useState('')
  const [delivery, setDelivery] = useState({ state: 'idle' })
  const address = useRef(null)

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(me.email)
      setCopied('Address copied')
    } catch {
      address.current.focus()
      setCopied('Select the address to copy it.')
    }
  }

  async function send(event) {
    event.preventDefault()
    const form = event.currentTarget
    const { botcheck, ...letter } = Object.fromEntries(new FormData(form))
    if (botcheck) return // only a script fills in the hidden box

    if (!me.contactFormKey) {
      window.open(asEmail(letter), '_self')
      setDelivery({ state: 'handed', email: asEmail(letter) })
      return
    }

    setDelivery({ state: 'sending' })
    try {
      const response = await fetch(FORM_SERVICE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: me.contactFormKey,
          subject: `Portfolio message from ${letter.name}`,
          from_name: 'Portfolio contact form',
          ...letter,
        }),
      })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error('The form service refused the message')
      form.reset()
      setDelivery({ state: 'sent', name: letter.name })
    } catch {
      setDelivery({ state: 'failed', email: asEmail(letter) })
    }
  }

  const sending = delivery.state === 'sending'

  return (
    <>
      <section className="build-contact" aria-label="Contact">
        <div className="build-contact-copy">
          <p className="build-small">{me.status}</p>
          <h1 className="build-display build-email"><a ref={address} href={`mailto:${me.email}`}>{me.email.split('@')[0]}<wbr />@{me.email.split('@')[1]}</a></h1>
          <p className="build-copy">Write to me about a role, a project, or the cabinet.</p>
          <div className="build-inline-links">
            <button className="build-pill" type="button" onClick={copyAddress}>Copy address</button>
            <p className="build-copy-status" role="status">{copied}</p>
          </div>
          <form className="build-form" onSubmit={send} aria-label="Send a message">
            <label>
              <span className="build-small">Your name</span>
              <input name="name" type="text" autoComplete="name" maxLength={120} required />
            </label>
            <label>
              <span className="build-small">Your email</span>
              <input name="email" type="email" autoComplete="email" maxLength={254} required />
            </label>
            <label className="build-form-wide">
              <span className="build-small">Message</span>
              <textarea name="message" rows={4} maxLength={5000} required />
            </label>
            <input name="botcheck" type="checkbox" tabIndex={-1} autoComplete="off" hidden />
            <div className="build-form-wide build-form-send">
              <button className="build-pill" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button>
              <p className="build-copy-status" role="status">
                {delivery.state === 'sent' && <>Thanks, {delivery.name}. Your message is on its way, and I&apos;ll reply by email.</>}
                {delivery.state === 'failed' && <>That did not send. <a href={delivery.email}>Send it as an email instead</a>: your message is already filled in.</>}
                {delivery.state === 'handed' && <>Your mail app should have opened with the message. If it did not, <a href={delivery.email}>open it here</a>.</>}
              </p>
            </div>
          </form>
        </div>
        <Artwork specimen="hand" scale={0.9} className="build-contact-art" />
      </section>
      <footer className="build-footer">
        <span>© {new Date().getFullYear()} {me.name}</span>
        <nav aria-label="Footer">
          <Link to="/projects">Work</Link>
          <Link to="/about">About</Link>
        </nav>
      </footer>
    </>
  )
}
