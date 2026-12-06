import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import PortfolioAbout from '../pages/PortfolioAbout'

vi.mock('../assets/Anton_Ilin.pdf', () => ({ default: 'mocked-resume.pdf' }))

function renderAbout() {
  return render(<MemoryRouter><PortfolioAbout /></MemoryRouter>)
}

describe('About page', () => {
  it('is headed by the name, says who Anton is and lists the facts', () => {
    renderAbout()
    expect(screen.getByRole('heading', { level: 1, name: 'Anton Ilin' })).toBeInTheDocument()
    expect(screen.getByText(/frontend developer and an AI and software engineering student/)).toBeInTheDocument()
    expect(screen.getByText('Toronto, Canada')).toBeInTheDocument()
    expect(screen.getByText('React, TypeScript, JavaScript, Python, Java, C#, SQL')).toBeInTheDocument()
    expect(screen.getByText('English and Russian')).toBeInTheDocument()
  })

  it('lists work experience, newest first', () => {
    renderAbout()
    const section = screen.getByRole('region', { name: 'Work experience' })
    const roles = within(section).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
    expect(roles).toEqual(['Frontend Developer', 'Sales Manager', 'Painting Crew Chief', 'Crew Trainer'])
    expect(within(section).getByText('Paideum')).toBeInTheDocument()
    expect(within(section).getByText('Apr 2022 to Jan 2025')).toBeInTheDocument()
  })

  it('includes education with the relevant courses', () => {
    renderAbout()
    const section = screen.getByRole('region', { name: 'Education' })
    expect(within(section).getByRole('heading', { level: 3, name: 'Artificial Intelligence and Software Engineering' })).toBeInTheDocument()
    expect(within(section).getByText('Advanced Diploma, Centennial College')).toBeInTheDocument()
    expect(within(section).getByText('Machine Learning')).toBeInTheDocument()
  })

  it('links to the resume, its own sections, the adventures and two projects', () => {
    renderAbout()
    expect(screen.getByRole('link', { name: /download my resume/i })).toHaveAttribute('download', 'Anton_Ilin_Resume.pdf')
    expect(screen.getByRole('link', { name: 'Work experience' })).toHaveAttribute('href', '/about#experience')
    expect(screen.getByRole('link', { name: 'Education' })).toHaveAttribute('href', '/about#education')
    expect(screen.getByRole('link', { name: 'Explore Adventures' })).toHaveAttribute('href', '/adventures')
    expect(screen.queryByRole('link', { name: 'Services' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'desktop client for local AI agents' })).toHaveAttribute('href', '/projects/openclaw-desktop')
    expect(screen.getByRole('link', { name: 'autonomous warehouse robot' })).toHaveAttribute('href', '/projects/warehouse-robot')
  })
})
