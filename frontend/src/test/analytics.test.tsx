import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { getContent } from '../data/content'
import { ContentProvider } from '../services/ContentProvider'

const serve = (analyticsId: string) =>
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify({ ...getContent(false), analyticsId })))))
const open = () =>
  render(
    <MemoryRouter initialEntries={['/contact']}>
      <ContentProvider>
        <App />
      </ContentProvider>
    </MemoryRouter>,
  )
const script = () => document.getElementById('ga-script')

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
  script()?.remove()
})

describe('analytics consent', () => {
  it('asks nothing and loads nothing without a tracking ID', async () => {
    serve('')
    open()
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByText('May we use analytics cookies?')).not.toBeInTheDocument()
    expect(script()).toBeNull()
  })

  it('loads Google only after the visitor allows it', async () => {
    serve('G-TEST1234')
    open()
    await screen.findByText('May we use analytics cookies?')
    expect(script()).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Allow' }))
    expect(script()).toHaveAttribute('src', 'https://www.googletagmanager.com/gtag/js?id=G-TEST1234')
  })

  it('remembers a refusal and lets the visitor change it', async () => {
    serve('G-TEST1234')
    open()
    await userEvent.click(await screen.findByRole('button', { name: 'No thanks' }))
    expect(script()).toBeNull()
    expect(localStorage.getItem('analytics-consent')).toBe('no')
    await userEvent.click(screen.getByRole('button', { name: 'Cookie settings' }))
    expect(screen.getByText('May we use analytics cookies?')).toBeInTheDocument()
  })
})
