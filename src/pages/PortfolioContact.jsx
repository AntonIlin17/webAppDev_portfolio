import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Artwork from '../components/portfolio/Artwork.jsx'
import me from '../components/portfolio/identity.js'
import { lazyWithReload } from '../components/portfolio/reloadOnce.js'
import ContactDialog from '../components/contact/ContactDialog.jsx'
import ContactStage from '../components/contact/ContactStage.jsx'
import { stageSupported } from '../components/contact/stage.js'
import { announceDelivery } from '../components/contact/delivery.js'
import { loadSettings, saveSettings } from '../components/contact/settings.js'

// The editor is only fetched by whoever opens it.
const ContactEditor = lazyWithReload(() => import('../components/contact/ContactEditor.jsx'))

const FORM_SERVICE = 'https://api.web3forms.com/submit'
const BLANK = { name: '', email: '', message: '' }
const SAMPLE = { name: 'Sam Rivera', email: 'sam@example.com', message: 'Hello Anton. I saw the warehouse robot and would like to talk about a co-op role in May.' }

// The same message as an email the visitor can send from their own mail app.
function asEmail({ name, email, message }) {
  const subject = encodeURIComponent(`Portfolio message from ${name}`)
  const body = encodeURIComponent(`${message}\n\n${name}\n${email}`)
  return `mailto:${me.email}?subject=${subject}&body=${body}`
}

// Hands the message to Web3Forms. Resolves true once it has been accepted.
async function post(letter) {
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
    return response.ok && !!result.success
  } catch {
    return false
  }
}

/**
 * The contact page: the email address set large beside a hand, and a form that opens over
 * the middle of the page with that hand holding its edge.
 *
 * The form is delivered by Web3Forms to the inbox behind `contactFormKey` in identity.js.
 * A message is never dropped: if the service cannot be reached, or no key is set, the
 * visitor is handed the same message as an email to send themselves.
 *
 * Sending plays an animation (see components/contact/director.js). It is decoration: where
 * it cannot play, the form closes and the page says the message was sent.
 */
export default function PortfolioContact() {
  const navigate = useNavigate()
  const location = useLocation()
  const [copied, setCopied] = useState('')
  const [open, setOpen] = useState(false)
  const [letter, setLetter] = useState(BLANK)
  const [delivery, setDelivery] = useState({ state: 'idle' })
  const [dissolved, setDissolved] = useState(false)
  const [settings, setSettings] = useState(loadSettings)
  const [staged, setStaged] = useState(stageSupported)
  const [editing, setEditing] = useState(() => new URLSearchParams(location.search).has('editor'))
  const address = useRef(null)
  const opener = useRef(null)
  const slot = useRef(null)
  const panel = useRef(null)
  const stage = useRef(null)
  const rehearsal = useRef(false) // true while the editor is playing the animation with nothing sent
  const sender = useRef('')

  // Shift + E opens the editor.
  useEffect(() => {
    const key = (event) => {
      if (event.key === 'E' && event.shiftKey && !event.target.closest?.('input, textarea')) setEditing(true)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  // After a delivery that stays on this page, the stage goes back to rest once the page has been wiped.
  useEffect(() => { stage.current?.reset() }, [location.key])

  function change(next) {
    setSettings(next)
    saveSettings(next)
  }

  function close() {
    setOpen(false)
    if (delivery.state !== 'sent') setDelivery({ state: 'idle' })
    opener.current?.focus()
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(me.email)
      setCopied('Address copied')
    } catch {
      address.current.focus()
      setCopied('Select the address to copy it.')
    }
  }

  // The message has gone, and any animation has finished.
  function arrived() {
    const rehearsed = rehearsal.current
    rehearsal.current = false
    setDissolved(false)
    setOpen(false)
    setLetter(BLANK)
    setDelivery({ state: 'sent', name: sender.current })
    announceDelivery(settings.notice)
    if (stage.current?.playing()) navigate(rehearsed ? `${location.pathname}${location.search}` : settings.after === 'home' ? '/' : '/contact')
  }

  // The message did not go, and the form is back on the page.
  function returned() {
    rehearsal.current = false
    setDissolved(false)
    setDelivery({ state: 'failed', email: asEmail(letter) })
  }

  async function send(event) {
    event.preventDefault()
    if (event.currentTarget.elements.botcheck?.checked) return // only a script fills in the hidden box
    sender.current = letter.name
    if (!me.contactFormKey) {
      window.open(asEmail(letter), '_self')
      setDelivery({ state: 'handed', email: asEmail(letter) })
      return
    }
    setDelivery({ state: 'sending' })
    // The form starts to come apart at once; the greeting waits for the answer.
    const animated = stage.current?.send() ?? false
    setDissolved(animated)
    const sent = await post(letter)
    if (animated) stage.current.settle(sent)
    else if (sent) arrived()
    else returned()
  }

  // From the editor: plays the animation with a made-up message and sends nothing.
  function rehearse(sent) {
    if (stage.current?.playing()) return
    const wait = open ? 0 : 1100 // long enough for the hand to take hold of the form
    if (!open) setOpen(true)
    if (!letter.message) setLetter(SAMPLE)
    sender.current = letter.name || SAMPLE.name
    setTimeout(() => {
      if (!stage.current?.send()) return
      rehearsal.current = true
      setDissolved(true)
      setDelivery({ state: 'sending' })
      setTimeout(() => stage.current?.settle(sent), 900)
    }, wait)
  }

  return (
    <>
      <section className="build-contact" aria-label="Contact">
        <div className="build-contact-copy">
          <p className="build-small">{me.status}</p>
          <h1 className="build-display build-email"><a ref={address} href={`mailto:${me.email}`}>{me.email.split('@')[0]}<wbr />@{me.email.split('@')[1]}</a></h1>
          <p className="build-copy">Write to me about a role or a project.</p>
          <div className="build-inline-links">
            <button className="build-pill" type="button" onClick={copyAddress}>Copy address</button>
            <button ref={opener} className="build-pill" type="button" onClick={() => setOpen(true)} aria-haspopup="dialog">Contact form</button>
          </div>
          <p className="build-copy-status" role="status">
            {copied}
            {delivery.state === 'sent' && <>{copied && ' '}Thanks, {delivery.name}. Your message is on its way, and I&apos;ll reply by email.</>}
          </p>
        </div>
        <span ref={slot} className="build-contact-art">
          {!staged && <Artwork specimen="hand" scale={0.9} />}
        </span>
      </section>
      <footer className="build-footer">
        <span>© {new Date().getFullYear()} {me.name}</span>
        <nav aria-label="Footer">
          <Link to="/projects">Work</Link>
          <Link to="/about">About</Link>
        </nav>
      </footer>
      {staged && (
        <ContactStage ref={stage} settings={settings} slot={slot} panel={panel}
          onRestore={returned} onDelivered={arrived} onFailure={() => setStaged(false)} />
      )}
      {open && (
        <ContactDialog panel={panel} letter={letter} onChange={setLetter} delivery={delivery} dissolved={dissolved}
          onSubmit={send} onClose={close} />
      )}
      {editing && (
        <Suspense fallback={null}>
          <ContactEditor settings={settings} onChange={change} onPlay={rehearse} onForm={() => (open ? close() : setOpen(true))}
            busy={dissolved} onClose={() => setEditing(false)} />
        </Suspense>
      )}
    </>
  )
}
