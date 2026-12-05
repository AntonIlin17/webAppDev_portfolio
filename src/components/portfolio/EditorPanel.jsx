import { useState } from 'react'
import { createPortal } from 'react-dom'

/**
 * A panel of controls for trying out choices: the frame of the animation editor and of the
 * physics editor. Changes are kept in this browser only; "Copy settings" gives the values
 * that differ from the defaults, to be made the defaults for every visitor.
 *
 *   title                          what the panel is called
 *   controls, defaults             as in settings.js: groups of rows, and the default of each key.
 *                                  Rows that set the same key each need an `id`. A group with
 *                                  `when(settings)` is shown only while that is true. A row of
 *                                  choices with `also` sets those keys too when one is pressed.
 *   settings, onChange(settings)   the current choices
 *   side                           'left' or 'right'
 *   away                           true to hide the panel for a moment (while an animation plays)
 *   children                       anything to show above the controls
 */
export default function EditorPanel({ title, controls, defaults, settings, onChange, onClose, side = 'left', away = false, children }) {
  const [folded, setFolded] = useState(false)
  const [copied, setCopied] = useState('')
  const set = (key, value) => onChange({ ...settings, [key]: value })
  const changed = Object.keys(defaults).filter((key) => settings[key] !== defaults[key])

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
    <aside className={`build-editor build-editor--${side}${folded ? ' build-editor--folded' : ''}${away ? ' build-editor--away' : ''}`} aria-label={title}>
      <header>
        <strong className="build-small">{title}</strong>
        <button type="button" onClick={() => setFolded(!folded)} aria-expanded={!folded}>{folded ? 'Show' : 'Hide'}</button>
        <button type="button" onClick={onClose} aria-label="Close the editor">×</button>
      </header>
      {!folded && (
        <div className="build-editor-body">
          {children}
          {controls.filter(({ when }) => !when || when(settings)).map(({ group, items }) => (
            <fieldset key={group}>
              <legend className="build-small">{group}</legend>
              {items.map((item) => (
                <div className="build-editor-row" key={item.id || item.key}>
                  <span id={`edit-${item.id || item.key}`}>{item.label}</span>
                  {item.options && (
                    <div className="build-editor-options" role="group" aria-labelledby={`edit-${item.id || item.key}`}>
                      {item.options.map(([value, label]) => (
                        <button key={value} type="button" aria-pressed={settings[item.key] === value && Object.entries(item.also || {}).every(([key, wanted]) => settings[key] === wanted)}
                          onClick={() => onChange({ ...settings, ...item.also, [item.key]: value })}>{label}</button>
                      ))}
                    </div>
                  )}
                  {item.select && (
                    <select className="build-editor-select" value={settings[item.key]} aria-labelledby={`edit-${item.id || item.key}`}
                      onChange={(event) => set(item.key, event.target.value)}>
                      {item.select.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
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
            <button type="button" className="build-pill" onClick={() => onChange({ ...defaults })} disabled={!changed.length}>Reset all</button>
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
