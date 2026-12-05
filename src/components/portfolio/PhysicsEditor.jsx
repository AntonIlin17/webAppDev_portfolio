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
  ember: ['Real fire, from heat. The pointer warms the dots; where it is hot enough they catch, and the fire spreads on by itself, upward most of all, until each place has burnt out. Dots burn white-hot through yellow, orange and red, lift off as embers and cool as they rise. The fire lights the picture round it, smoke drifts up, and the burnt patch comes back from dark char.', 'Reach, Force (how far the fire runs), Extra gravity, Moving air (wind), Friction, Time away, Speed. It always grows back from char.'],
  melt: ['The picture runs like wet paint. Everything the pointer passes lets go; each column slides straight down as one piece, at its own moment and to its own length, hangs there, and is drawn back.', 'Reach, Force (how far it runs), Extra gravity (below −100% it runs upward), Friction, Ragged edge, Time away, Speed.'],
  glitch: ['Bands of the picture are thrown sideways, ring for a moment and snap back. A thrown band splits into blue and red at its ends, scanlines cross it, a few dots stick, and static crackles along the tear. A flash leaves an afterglow.', 'Reach, Force (how far a band is thrown), Moving air (how restless), Ragged edge (how uneven the bands are).'],
  flock: ['Loosened dots become a flock that wheels around the pointer and follows it, each steering by the dots near it. When you leave they peel off home.', 'Reach, Force, Moving air, Ragged edge, and all of Re-forming.'],
  filings: ['Dots near the pointer line up into spikes around it, like iron filings on a magnet. The spikes turn to face the way you move.', 'Reach, Force, Friction, Bounce, Ragged edge, Time away, Speed.'],
  collapse: ['Dots spiral into the pointer and are swallowed. When it has taken enough, or you leave, they are all blown back out at once.', 'Reach, Force, Extra gravity, Difference in weight, Moving air, Friction, Ragged edge, Time away (how much it swallows first), and the rest of Re-forming.'],
  cloth: ['The picture is fabric. The pointer catches it and drags a fold along, dots pulling on the dots beside them, and it swings back when let go.', 'Reach, Force (how firmly it is caught), Extra gravity (sag), Friction, Bounce, Ragged edge.'],
  bubbles: ['Dots gather at the pointer into rings that float up as bubbles, wobble, and pop into drops that fall.', 'Reach, Force (how big), Extra gravity, Moving air, Friction, Ragged edge, and all of Re-forming.'],
  twist: ['The picture winds up around the pointer like taffy, tighter the longer you stay or the faster you move, and unwinds with a swing when you leave.', 'Reach, Force (how far it winds), Friction, Bounce (how it swings back), Ragged edge, Speed.'],
  halftone: ['Dots near the pointer run together into the round blobs of a printed picture, on a screen set at an angle: big where the picture is dense, small where it is thin. Each blob swells with a wobble, is shaded like a small ball with a glint, and joins its neighbour like wet ink when both are big.', 'Reach, Force (how big the blobs are), and all of Re-forming.'],
  tiles: ['The picture is cut into squares that turn over one after another in a wave out from the pointer. Each has weight: it starts slowly, swings past flat and settles. Its face is lit by its angle, pale on the back, with a soft shadow travelling with the wave.', 'Reach, Ragged edge, Time away (the rest before a tile can go again), Speed (how fast a tile turns).'],
  lightning: ['A strike in two parts. Dim, jagged leaders creep out from the pointer toward several places at once, forking; when one arrives the whole channel flashes white back to the pointer, often twice, lighting the picture round it and throwing sparks. The channel cools through blue and violet and leaves a scorched trace for a moment.', 'Reach (how far a bolt runs), Force (how many places it goes to at once), Ragged edge (how jagged), Time away (how long it glows), Speed.'],
  life: ['The dots around the pointer play Conway’s Game of Life: each one lives, dies or is born by counting its neighbours, so they jump rather than move. Then they fly home.', 'Reach, Ragged edge, Time away (how long it runs), Speed (how fast the generations go by).'],
  thread: ['Dots are pulled off the picture into one long golden thread that runs out behind the pointer along the path it took.', 'Reach, Force (how fast dots join it), Moving air (how much it waves), Ragged edge, Time away (how slowly it runs out), and the rest of Re-forming.'],
  fireworks: ['Dots gather at the pointer into rockets that climb and burst into rings of one colour, which fall, blink and go home.', 'Reach, Force (how high and how wide), Extra gravity, Friction, Ragged edge, and all of Re-forming.'],
  arc: ['Like a plasma globe: arcs stand between the pointer and a few places on the picture, writhing, jumping to new places and charging the dots they touch.', 'Reach, Force (how many arcs), Ragged edge (how jagged), Time away.'],
  circuit: ['Tracks grow out from the pointer at right angles like a circuit board, ending in pads. Pulses of light run along them and light the picture as they pass.', 'Reach, Force (how many tracks), Time away (how long a board stays).'],
  frost: ['Ice grows from the pointer in six-armed crystals, branch on branch, glinting in a cold light, and melts away in drops.', 'Reach, Force (how fast and how far it grows), Time away (how long it stays frozen).'],
  scorch: ['A touch burns a hole through the picture. A thin glowing edge eats outward, browning what is ahead of it, and the hole grows back from its rim.', 'Reach, Force (how wide a hole burns), Time away, Speed.'],
  heat: ['Nothing moves; it is all light. The pointer heats the dots and they glow from dull red to white. The heat soaks outward, shimmers where it is hottest and cools slowly into a trail.', 'Reach, Force (how hot), Moving air (shimmer), Time away (how slowly it cools).'],
  signal: ['The picture near the pointer becomes an old screen: scanlines, stripes of red, green and blue, a band that rolls through, and snow.', 'Reach, Force (how strong), Moving air (how much snow), Ragged edge, Time away.'],
  datamosh: ['Blocks of the picture come loose, jump the way the pointer is moving in block-sized steps, leave copies behind and bleed colour, like a damaged video.', 'Reach, Force (how far a block jumps), Time away, Speed.'],
  misprint: ['The picture near the pointer comes apart into printing plates, a blue one and a yellow one, which slide out of register the way the pointer moves and settle back.', 'Reach, Force (how far out of register), Bounce, Ragged edge, Time away, Speed.'],
  everything: ['Lightning, Ember, Tiles, Halftone and Glitch at once. Round the pointer the dots swell into halftone; a strike sends bolts out; where a bolt ends a fire starts and a band is torn; and a wave of tiles turns outward from the strike. Each part keeps to its own dots.', 'Reach and Force above all; each part listens to what it listens to on its own.'],
  shortcircuit: ['Lightning and Glitch together: the moment bolts set out, bands of the picture round the pointer are thrown sideways, and again, smaller, wherever a bolt comes down.', 'What Lightning and Glitch listen to.'],
  wildfire: ['Lightning and Ember together: fires start wherever a bolt ends, and burn on by themselves.', 'What Lightning and Ember listen to.'],
  press: ['Halftone and Tiles together: close to the pointer the dots run into printed blobs, and round that the picture is in tiles that turn over in a wave.', 'What Halftone and Tiles listen to.'],
  each: ['Every dotted picture on the site has a behaviour of its own, chosen under “Each picture” below. Go to Work, About and Contact to see the others.', 'What each of those behaviours listens to.'],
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
