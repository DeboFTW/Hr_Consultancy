import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { getContent } from '../data/content'
import { heroSlides, industries } from '../data/site'
import { ContentContext } from '../hooks/content'

const renderAt = (path = '/', demo = true) =>
  render(
    <ContentContext.Provider value={getContent(demo)}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </ContentContext.Provider>,
  )

const h1 = () => screen.getByRole('heading', { level: 1 })

describe('homepage', () => {
  it('shows labelled demo content', () => {
    renderAt()
    expect(h1()).toHaveTextContent(heroSlides[0].headline)
    expect(screen.getAllByText('Demo data').length).toBeGreaterThan(0)
    expect(screen.getByText('Production Engineer (Demo)')).toBeInTheDocument()
    expect(screen.getByText('Established in 2000')).toBeInTheDocument()
  })

  it('hides every demo section and contact when demo data is off', () => {
    renderAt('/', false)
    for (const text of [/Demo/, /Established in/, 'Latest openings', 'In their words']) {
      expect(screen.queryByText(text)).not.toBeInTheDocument()
    }
    expect(screen.queryByRole('region', { name: 'Clients' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Our numbers' })).not.toBeInTheDocument()
    expect(document.querySelector('a[href^="mailto:"], a[href^="tel:"]')).toBeNull()
  })

  it('links all 18 industries', () => {
    renderAt()
    expect(industries).toHaveLength(18)
    for (const { slug } of industries) {
      expect(document.querySelector(`a[href="/industries/${slug}"]`)).not.toBeNull()
    }
  })
})

describe('hero slider', () => {
  afterEach(() => vi.useRealTimers())
  const tick = () => act(() => void vi.advanceTimersByTime(6000))

  it('autoplays, can be paused and moved by hand', () => {
    vi.useFakeTimers()
    renderAt()
    tick()
    expect(h1()).toHaveTextContent(heroSlides[1].headline)
    fireEvent.click(screen.getByRole('button', { name: 'Pause slides' }))
    tick()
    expect(h1()).toHaveTextContent(heroSlides[1].headline)
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }))
    expect(h1()).toHaveTextContent(heroSlides[2].headline)
    fireEvent.click(screen.getByRole('button', { name: 'Show slide 1' }))
    expect(h1()).toHaveTextContent(heroSlides[0].headline)
  })
})

describe('navigation', () => {
  it('opens the Services menu, closes it with Escape and follows a link', async () => {
    const user = userEvent.setup()
    renderAt()
    const nav = screen.getByRole('navigation', { name: 'Main' })
    const button = within(nav).getByRole('button', { name: 'Services' })

    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{Escape}')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveFocus()

    await user.click(button)
    await user.click(within(nav).getByRole('link', { name: 'Bulk Hiring' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Bulk Hiring' })).toBeInTheDocument()
  })

  it('traps focus in the mobile drawer, restores it and closes on navigation', async () => {
    const user = userEvent.setup()
    renderAt()
    const open = screen.getByRole('button', { name: 'Open menu' })

    await user.click(open)
    const dialog = screen.getByRole('dialog', { name: 'Menu' })
    expect(within(dialog).getByRole('button', { name: 'Close menu' })).toHaveFocus()
    await user.tab({ shift: true })
    expect(dialog).toContainElement(document.activeElement as HTMLElement)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(open).toHaveFocus()

    await user.click(open)
    await user.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'About' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 1, name: 'About us' })).toBeInTheDocument()
  })

  it.each(['/nope', '/industries/nope', '/services/nope'])('shows 404 for %s', async (path) => {
    renderAt(path)
    expect(await screen.findByText('We could not find that page')).toBeInTheDocument()
  })
})
