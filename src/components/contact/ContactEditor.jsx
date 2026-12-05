import EditorPanel from '../portfolio/EditorPanel.jsx'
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
  return (
    <EditorPanel title="Animation editor" controls={CONTROLS} defaults={DEFAULTS} settings={settings} onChange={onChange} onClose={onClose} away={busy}>
      <div className="build-editor-actions">
        <button type="button" className="build-pill" onClick={() => onPlay(true)} disabled={busy}>Play</button>
        <button type="button" className="build-pill" onClick={() => onPlay(false)} disabled={busy}>Play a failed send</button>
        <button type="button" className="build-pill" onClick={onForm} disabled={busy}>Open or close the form</button>
      </div>
      <p className="build-editor-hint">Play sends nothing. It stays on this page whatever “Then” is set to.</p>
    </EditorPanel>
  )
}
