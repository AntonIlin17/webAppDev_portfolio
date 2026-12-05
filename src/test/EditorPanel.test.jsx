import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import EditorPanel from '../components/portfolio/EditorPanel.jsx'
import { CONTROLS, DEFAULTS } from '../components/portfolio/physics.js'

const open = (settings, onChange = vi.fn()) => {
  render(<EditorPanel title="Physics editor" controls={CONTROLS} defaults={DEFAULTS} settings={settings} onChange={onChange} onClose={() => {}} />)
  return onChange
}
const landing = (name) => screen.getAllByRole('button', { name }).find((button) => button.closest('fieldset').querySelector('legend').textContent === 'Landing page')

describe('The landing page switch in the physics editor', () => {
  it('shows which of the two is on', () => {
    open({ ...DEFAULTS })
    expect(landing('Ember')).toHaveAttribute('aria-pressed', 'true')
    expect(landing('Datamosh')).toHaveAttribute('aria-pressed', 'false')
  })

  it('changes only the orchid when each picture already has its own', () => {
    const onChange = open({ ...DEFAULTS })
    fireEvent.click(landing('Datamosh'))
    expect(onChange).toHaveBeenCalledWith({ ...DEFAULTS, eachOrchid: 'datamosh' })
  })

  it('goes back to each picture its own when another behaviour was being tried', () => {
    const trying = { ...DEFAULTS, variant: 'pond', eachOrchid: 'datamosh' }
    const onChange = open(trying)
    // Neither is on while one behaviour is played everywhere.
    expect(landing('Datamosh')).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(landing('Ember'))
    expect(onChange).toHaveBeenCalledWith({ ...trying, variant: 'each', eachOrchid: 'ember' })
  })

  it('offers a list for each picture only while each has its own', () => {
    open({ ...DEFAULTS, variant: 'pond' })
    expect(screen.queryAllByRole('combobox')).toHaveLength(0)
  })
})
