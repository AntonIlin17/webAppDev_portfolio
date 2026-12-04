import { useEffect } from 'react'
import { createPortal } from 'react-dom'

const FOCUSABLE = 'a[href], button:not(:disabled), input:not([type="hidden"]):not([hidden]), textarea'

/**
 * The contact form, in a panel over the middle of the page.
 *
 *   panel      a ref the panel is attached to (the stage measures it)
 *   letter     { name, email, message }, and `onChange(letter)` when the visitor types
 *   delivery   where the message is: { state: 'idle' | 'sending' | 'failed' | 'handed', email }
 *   dissolved  true while the stage is showing the form as dots in its place
 *   onSubmit   the form's submit handler
 *   onClose    Escape, the close button, or a click outside the panel
 */
export default function ContactDialog({ panel, letter, onChange, delivery, dissolved, onSubmit, onClose }) {
  const sending = delivery.state === 'sending'

  // The rest of the page stands still and out of reach while the form is open.
  useEffect(() => {
    const behind = [...document.querySelectorAll('.build-page, .build-nav, .build-skip')]
    behind.forEach((element) => element.setAttribute('inert', ''))
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = 'hidden'
    panel.current?.querySelector('input')?.focus({ preventScroll: true })
    return () => {
      behind.forEach((element) => element.removeAttribute('inert'))
      root.style.overflow = overflow
    }
  }, [panel])

  function keys(event) {
    if (event.key === 'Escape' && !sending) {
      event.stopPropagation()
      onClose()
    }
    if (event.key !== 'Tab') return
    // Tab goes round the form rather than out to the page behind it.
    const stops = [...panel.current.querySelectorAll(FOCUSABLE)]
    const first = stops[0], last = stops[stops.length - 1]
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  }

  const set = (field) => (event) => onChange({ ...letter, [field]: event.target.value })

  return createPortal(
    <div className={`build-dialog-layer${dissolved ? ' build-dialog-layer--dissolved' : ''}`} onKeyDown={keys}>
      <div className="build-dialog-scrim" onClick={() => !sending && onClose()} />
      <div ref={panel} className="build-dialog" role="dialog" aria-modal="true" aria-labelledby="contact-form-title">
        <header>
          <h2 className="build-display" id="contact-form-title" data-dots="text">Send a message</h2>
          <button className="build-round" type="button" aria-label="Close the form" onClick={onClose} disabled={sending}>
            <span aria-hidden="true">×</span>
          </button>
        </header>
        <form className="build-form" onSubmit={onSubmit}>
          <label>
            <span className="build-small" data-dots="text">Your name</span>
            <input name="name" type="text" autoComplete="name" maxLength={120} required value={letter.name} onChange={set('name')} data-dots="field" />
          </label>
          <label>
            <span className="build-small" data-dots="text">Your email</span>
            <input name="email" type="email" autoComplete="email" maxLength={254} required value={letter.email} onChange={set('email')} data-dots="field" />
          </label>
          <label className="build-form-wide">
            <span className="build-small" data-dots="text">Message</span>
            <textarea name="message" rows={4} maxLength={5000} required value={letter.message} onChange={set('message')} data-dots="field" />
          </label>
          <input name="botcheck" type="checkbox" tabIndex={-1} autoComplete="off" hidden />
          <div className="build-form-wide build-form-send">
            <button className="build-pill" type="submit" disabled={sending} data-dots="button">{sending ? 'Sending…' : 'Send message'}</button>
            <p className="build-copy-status" role="status">
              {delivery.state === 'failed' && <>That did not send. <a href={delivery.email}>Send it as an email instead</a>: your message is already filled in.</>}
              {delivery.state === 'handed' && <>Your mail app should have opened with the message. If it did not, <a href={delivery.email}>open it here</a>.</>}
            </p>
          </div>
        </form>
      </div>
    </div>,
    document.querySelector('.build-app') || document.body,
  )
}
