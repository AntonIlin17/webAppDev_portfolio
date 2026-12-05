import { useSyncExternalStore } from 'react'
import EditorPanel from './EditorPanel.jsx'
import { CONTROLS, DEFAULTS, physics, setPhysics, subscribe } from './physics.js'

const ABOUT = {
  sand: 'Movement knocks grains loose. They fall, each with its own weight, and heap at the bottom before going back.',
  dust: 'A still pointer does nothing. A swipe throws the grains along its path, and they lie where they stop for a while.',
  jelly: 'Each grain is on a spring of its own. Push them and they swing past and wobble back.',
  well: 'Grains are drawn in and circle the pointer. Take it away and they are flung off.',
  gust: 'Moving the pointer stirs the air. Grains are carried off in curling streams and float home.',
  drum: 'Rings spread from the pointer. Grains jump as a ring passes and bounce back into place.',
  scatter: 'The effect as it was before: dots shuffle inside a circle, with no weight or speed.',
}

/**
 * The physics editor: what the dots of a picture do under the pointer, and the cursor.
 * It opens on any page (add ?physics to the address, or press Shift + P) and changes take
 * effect at once, on every picture. Changes are kept in this browser only.
 */
export default function PhysicsEditor({ onClose }) {
  const settings = useSyncExternalStore(subscribe, physics, physics)
  return (
    <EditorPanel title="Physics editor" side="right" controls={CONTROLS} defaults={DEFAULTS} settings={settings} onChange={setPhysics} onClose={onClose}>
      <p className="build-editor-hint">Move the pointer over any dotted picture. Each pass is different: the grains get new weights and the reach a new edge.</p>
      <p className="build-editor-hint"><strong>{CONTROLS[0].items[0].options.find(([value]) => value === settings.variant)?.[1]}.</strong> {ABOUT[settings.variant]}</p>
    </EditorPanel>
  )
}
