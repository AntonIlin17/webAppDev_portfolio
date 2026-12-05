import { useSyncExternalStore } from 'react'
import EditorPanel from './EditorPanel.jsx'
import { BEHAVIOURS, CONTROLS, DEFAULTS, physics, setPhysics, subscribe } from './physics.js'

// What each behaviour does, and which of the sliders below change it.
const ABOUT = {
  sand: ['Movement knocks grains loose. They fall, each with its own weight, and heap at the bottom before going back.', 'Every slider.'],
  dust: ['A still pointer does nothing. A swipe throws the grains along its path, and they lie where they stop for a while.', 'Every slider but Bounce and the two for sand.'],
  jelly: ['Each grain is on a spring of its own. Push them and they swing past and wobble back.', 'Reach, Force, Difference in weight, Friction, Bounce, Ragged edge.'],
  well: ['Grains are drawn in and circle the pointer. Take it away and they are flung off.', 'Every slider but Bounce and the two for sand.'],
  gust: ['Moving the pointer stirs the air. Grains are carried off in curling streams and float home.', 'Every slider but Friction, Bounce and the two for sand.'],
  drum: ['Rings spread from the pointer. Grains jump as a ring passes and bounce back into place.', 'Reach, Force, Extra gravity, Difference in weight, Friction, Bounce, Ragged edge.'],
  scatter: ['The effect as it was before: dots shuffle inside a circle, with no weight or speed.', 'None of them.'],
  pond: ['Each touch drops a stone. Rings travel out through the picture, cross each other and die away; the dots move together and none is thrown.', 'Reach, Force, Bounce (how many ripples follow each ring), Ragged edge.'],
  shatter: ['A strike cracks the picture like glass: cracks run out from the pointer, different every time. The pieces hold for a moment, drop away one after another, tumble, and fit back into place. A resting pointer does nothing more.', 'Reach, Force, Extra gravity, Friction, Bounce, Ragged edge, Time away, Speed.'],
  ember: ['The pointer sets dots alight and the fire runs on by itself for a moment. Dots burn white, lift off as embers, cool to red and go out. The patch grows back from its edge.', 'Reach, Force (how far the fire runs), Extra gravity, Moving air, Friction, Time away, Speed. It always fades back in.'],
  melt: ['The picture runs like wet paint. Everything the pointer passes lets go; each column slides straight down as one piece, at its own moment and to its own length, hangs there, and is drawn back.', 'Reach, Force (how far it runs), Extra gravity (below −100% it runs upward), Friction, Ragged edge, Time away, Speed.'],
  glitch: ['Not physics at all: bands of the picture jump sideways in hard steps, hold, and snap back. Now and then one flashes white.', 'Reach, Force (how far a band jumps), Moving air (how restless), Ragged edge (how uneven the bands are).'],
  flock: ['Loosened dots become a flock that wheels around the pointer and follows it, each steering by the dots near it. When you leave they peel off home.', 'Reach, Force, Moving air, Ragged edge, and all of Re-forming.'],
  filings: ['Dots near the pointer line up into spikes around it, like iron filings on a magnet. The spikes turn to face the way you move.', 'Reach, Force, Friction, Bounce, Ragged edge, Time away, Speed.'],
  collapse: ['Dots spiral into the pointer and are swallowed. When it has taken enough, or you leave, they are all blown back out at once.', 'Reach, Force, Extra gravity, Difference in weight, Moving air, Friction, Ragged edge, Time away (how much it swallows first), and the rest of Re-forming.'],
  cloth: ['The picture is fabric. The pointer catches it and drags a fold along, dots pulling on the dots beside them, and it swings back when let go.', 'Reach, Force (how firmly it is caught), Extra gravity (sag), Friction, Bounce, Ragged edge.'],
  bubbles: ['Dots gather at the pointer into rings that float up as bubbles, wobble, and pop into drops that fall.', 'Reach, Force (how big), Extra gravity, Moving air, Friction, Ragged edge, and all of Re-forming.'],
  twist: ['The picture winds up around the pointer like taffy, tighter the longer you stay or the faster you move, and unwinds with a swing when you leave.', 'Reach, Force (how far it winds), Friction, Bounce (how it swings back), Ragged edge, Speed.'],
  halftone: ['Dots near the pointer clump into the round blobs of a newspaper picture: big where the picture is dense, small where it is thin.', 'Reach, Force (how big the blobs are), Ragged edge, and all of Re-forming.'],
  tiles: ['The picture is cut into squares that flip over one after another in a wave out from the pointer, pale on the back.', 'Reach, Ragged edge, Time away (the rest before a tile can go again), Speed (how fast a tile turns).'],
  lightning: ['Forked bolts crawl out from the pointer through the dots, flash white, flicker and go out. Most of the picture is left alone.', 'Reach and Force (how far a bolt runs), Ragged edge (how jagged it is), Time away (how long it stays lit), Speed. It always fades back in.'],
  life: ['The dots around the pointer play Conway’s Game of Life: each one lives, dies or is born by counting its neighbours, so they jump rather than move. Then they fly home.', 'Reach, Ragged edge, Time away (how long it runs), Speed (how fast the generations go by).'],
  thread: ['Dots are pulled off the picture into one long golden thread that runs out behind the pointer along the path it took.', 'Reach, Force (how fast dots join it), Moving air (how much it waves), Ragged edge, Time away (how slowly it runs out), and the rest of Re-forming.'],
  fireworks: ['Dots gather at the pointer into rockets that climb and burst into rings of one colour, which fall, blink and go home.', 'Reach, Force (how high and how wide), Extra gravity, Friction, Ragged edge, and all of Re-forming.'],
  curtain: ['The picture parts at the pointer like a curtain, gathering in pleats to either side, and swings shut when you leave.', 'Reach, Force (how wide it opens), Friction, Bounce (how it swings shut), Ragged edge, Speed.'],
  wireframe: ['Dots turn pale and build a turning solid shape, a cube, a pyramid or a diamond, that follows the pointer and is spun by the way it moves.', 'Reach and Force (how big), Friction, Ragged edge, and all of Re-forming.'],
  equaliser: ['The dots in reach re-stack into bars standing on a line, which pump up and down like a music display.', 'Reach, Force (how far the bars pump), Moving air (how fast the beat), Ragged edge, and all of Re-forming.'],
}

/**
 * The physics editor: what the dots of a picture do under the pointer, and the cursor.
 * It opens on any page (add ?physics to the address, or press Shift + P) and changes take
 * effect at once, on every picture. Changes are kept in this browser only.
 */
export default function PhysicsEditor({ onClose }) {
  const settings = useSyncExternalStore(subscribe, physics, physics)
  const [what, listens] = ABOUT[settings.variant] || []
  return (
    <EditorPanel title="Physics editor" side="right" controls={CONTROLS} defaults={DEFAULTS} settings={settings} onChange={setPhysics} onClose={onClose}>
      <p className="build-editor-hint">Move the pointer over any dotted picture. Each pass is different.</p>
      <p className="build-editor-hint"><strong>{BEHAVIOURS.find(([value]) => value === settings.variant)?.[1]}.</strong> {what}</p>
      <p className="build-editor-hint">Listens to: {listens}</p>
    </EditorPanel>
  )
}
