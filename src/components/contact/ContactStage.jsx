import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motionAllowed } from '../portfolio/dissolve.js'
import { Director } from './director.js'
import { parseHand } from './handRig.js'
import { replicaOf } from './replica.js'
import { CELL, Stage } from './stage.js'

let model
// The hand model, fetched once.
function loadHand() {
  model ??= fetch('/build-art/hand/hand.glb')
    .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error('The hand did not load'))))
    .then(parseHand)
  model.catch(() => { model = undefined })
  return model
}

// A rectangle on the page, in dots.
const inDots = (rect) => ({ x: rect.left / CELL, y: rect.top / CELL, w: rect.width / CELL, h: rect.height / CELL })

const PLAYING = ['dissolve', 'wait', 'return', 'greet', 'bang', 'flight', 'done']

/**
 * The stage over the contact page (see director.js for what it shows).
 *
 *   settings      the choices from settings.js
 *   slot          a ref to the element the hand rests in
 *   panel         a ref to the open form, or to nothing while it is closed
 *   onRestore     the message failed and the form has been put back together
 *   onDelivered   the butterfly has reached the logo
 *   onFailure     the stage cannot be drawn in this browser
 *
 * Through its ref: `send()` turns the form into dots and starts the animation (false if it
 * could not), `settle(sent)` tells it how the message fared, `reset()` returns to rest, and
 * `playing()` says whether an animation is under way.
 */
const ContactStage = forwardRef(function ContactStage({ settings, slot, panel, onRestore, onDelivered, onFailure }, ref) {
  const canvas = useRef(null)
  const director = useRef(null)
  const [phase, setPhase] = useState('idle')
  const callbacks = useRef({})
  callbacks.current = { onRestore, onDelivered, onFailure }

  useEffect(() => {
    let live = true
    let frame = 0
    let last = 0
    let stage

    loadHand().then((hand) => {
      if (!live) return
      stage = new Stage(canvas.current)
      if (!stage.context) throw new Error('No canvas')
      const lead = director.current = new Director(stage, hand, settings, {
        phase: (name) => live && setPhase(name),
        restore: () => callbacks.current.onRestore?.(),
        delivered: () => callbacks.current.onDelivered?.(),
        logo: () => {
          const mark = document.querySelector('.build-mark')?.getBoundingClientRect()
          return mark ? { x: mark.left + mark.width / 2, y: mark.top + mark.height / 2 } : null
        },
      })
      lead.still = !motionAllowed()

      function tick(now) {
        frame = requestAnimationFrame(tick)
        const resting = lead.mode === 'idle' || lead.mode === 'hold'
        // A hand that does not move needs drawing only now and then.
        if (resting && lead.still && now - last < 120) return
        if (stage.resize()) lead.forget()
        if (slot.current) lead.slot = inDots(slot.current.getBoundingClientRect())
        if (resting) {
          const form = panel.current?.getBoundingClientRect()
          lead.setPanel(form ? { x0: form.left / CELL, y0: form.top / CELL, x1: form.right / CELL, y1: form.bottom / CELL } : null)
        }
        lead.frame(last ? (now - last) / 1000 : 0)
        last = now
      }
      frame = requestAnimationFrame(tick)
    }).catch(() => live && callbacks.current.onFailure?.())

    const move = (event) => {
      if (!director.current) return
      director.current.pointer.x = event.clientX / CELL
      director.current.pointer.y = event.clientY / CELL
    }
    const skip = (event) => { if (event.key === 'Escape') director.current?.skip() }
    // The hand that holds the form feels each thing typed into it.
    const typed = (event) => { if (panel.current?.contains(event.target)) director.current?.nudge() }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('keydown', skip)
    document.addEventListener('input', typed)
    return () => {
      live = false
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('keydown', skip)
      document.removeEventListener('input', typed)
      director.current = null
    }
    // The stage is built once; later changes of settings go through the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { director.current?.setSettings(settings) }, [settings])

  // While the butterfly flies, the logo it is heading for shows above the stage.
  const delivering = phase === 'flight' || phase === 'done'
  useEffect(() => {
    const app = document.querySelector('.build-app')
    if (!app || !delivering) return
    app.classList.add('build-app--delivering')
    return () => app.classList.remove('build-app--delivering')
  }, [delivering])

  useImperativeHandle(ref, () => ({
    send() {
      const lead = director.current
      if (!lead || lead.still || lead.mode !== 'hold' || !panel.current) return false
      return lead.send(replicaOf(panel.current))
    },
    settle: (sent) => director.current?.settle(sent),
    reset: () => director.current?.reset(),
    playing: () => PLAYING.includes(director.current?.mode),
  }), [panel])

  const playing = PLAYING.includes(phase)
  return createPortal(
    <>
      <canvas ref={canvas} className={`build-stage${phase === 'idle' ? '' : ' build-stage--up'}`} aria-hidden="true" />
      {/* Nothing underneath can be clicked while the animation plays. A click moves it on. */}
      {playing && <div className="build-stage-guard" aria-hidden="true" onClick={() => director.current?.skip()} />}
      {phase === 'wait' && <p className="build-stage-note build-small" role="status">Sending…</p>}
    </>,
    document.querySelector('.build-app') || document.body,
  )
})

export default ContactStage
