import { useState } from 'react'
import { createPortal } from 'react-dom'
import { CONTROLS, DEFAULTS } from './settings.js'

/**
 * The animation editor: every choice in settings.js as a control, with buttons to play the
 * animation without sending anything. Changes are kept in this browser only.
 *
 *   settings, onChange(settings)   the current choices
 *   onPlay(sent)                   plays the send, as if it had worked (true) or failed (false)
 *   onForm()                       opens or closes the form
 *   busy                           true while an animation is playing
 */
export default function ContactEditor({ settings, onChange, onPlay, onForm, busy, onClose }) {
  const [folded, setFolded] = useState(false)
  const [copied, setCopied] = useState('')
  const set = (key, value) => onChange({ ...settings, [key]: value })
  const changed = Object.keys(DEFAULTS).filter((key) => settings[key] !== DEFAULTS[key])

  async function copy() {
    const text = JSON.stringify(Object.fromEntries(changed.map((key) => [key, settings[key]])), null, 2)
    try {
      await navigator.clipboard.writeText(text)
      setCopied('Copied')
    } catch {
      setCopied(text)
    }
  }

  return createPortal(
    <aside className={`build-editor${folded ? ' build-editor--folded' : ''}${busy ? ' build-editor--away' : ''}`} aria-label="Animation editor">
      <header>
        <strong className="build-small">Animation editor</strong>
        <button type="button" onClick={() => setFolded(!folded)} aria-expanded={!folded}>{folded ? 'Show' : 'Hide'}</button>
        <button type="button" onClick={onClose} aria-label="Close the editor">×</button>
      </header>
      {!folded && (
        <div className="build-editor-body">
          <div className="build-editor-actions">
            <button type="button" className="build-pill" onClick={() => onPlay(true)} disabled={busy}>Play</button>
            <button type="button" className="build-pill" onClick={() => onPlay(false)} disabled={busy}>Play a failed send</button>
            <button type="button" className="build-pill" onClick={onForm} disabled={busy}>Open or close the form</button>
          </div>
          <p className="build-editor-hint">Play sends nothing. It stays on this page whatever “Then” is set to.</p>
          {CONTROLS.map(({ group, items }) => (
            <fieldset key={group}>
              <legend className="build-small">{group}</legend>
              {items.map((item) => (
                <div className="build-editor-row" key={item.key}>
                  <span id={`edit-${item.key}`}>{item.label}</span>
                  {item.options && (
                    <div className="build-editor-options" role="group" aria-labelledby={`edit-${item.key}`}>
                      {item.options.map(([value, label]) => (
                        <button key={value} type="button" aria-pressed={settings[item.key] === value} onClick={() => set(item.key, value)}>{label}</button>
                      ))}
                    </div>
                  )}
                  {item.range && (
                    <label className="build-editor-range">
                      <input type="range" min={item.range[0]} max={item.range[1]} step={item.range[2]} value={settings[item.key]}
                        aria-labelledby={`edit-${item.key}`} onChange={(event) => set(item.key, Number(event.target.value))} />
                      <output>{settings[item.key]}{item.unit}</output>
                    </label>
                  )}
                  {item.color && (
                    <div className="build-editor-options" role="group" aria-labelledby={`edit-${item.key}`}>
                      {item.color.map((value) => (
                        <button key={value} type="button" className="build-editor-swatch" style={{ background: value }}
                          aria-label={value} aria-pressed={settings[item.key] === value} onClick={() => set(item.key, value)} />
                      ))}
                      <input type="color" value={settings[item.key]} aria-label={`${item.label}, any colour`} onChange={(event) => set(item.key, event.target.value)} />
                    </div>
                  )}
                </div>
              ))}
            </fieldset>
          ))}
          <div className="build-editor-actions">
            <button type="button" className="build-pill" onClick={() => onChange({ ...DEFAULTS })} disabled={!changed.length}>Reset all</button>
            <button type="button" className="build-pill" onClick={copy} disabled={!changed.length}>Copy settings</button>
          </div>
          <p className="build-editor-hint" role="status">
            {copied === 'Copied' ? 'Copied. Send these to be made the default for every visitor.' : copied
              ? <textarea readOnly value={copied} rows={6} aria-label="Settings" />
              : changed.length ? `${changed.length} changed from the default. Kept in this browser only.` : 'These are the defaults every visitor sees.'}
          </p>
        </div>
      )}
    </aside>,
    document.querySelector('.build-app') || document.body,
  )
}
