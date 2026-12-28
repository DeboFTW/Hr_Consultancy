import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { getContent } from '../data/content'
import { ContentProvider } from '../services/ContentProvider'

const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }))
const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ContentProvider>
        <App />
      </ContentProvider>
    </MemoryRouter>,
  )

afterEach(() => vi.unstubAllGlobals())

describe('content from the API', () => {
  it('shows API data on the homepage', async () => {
    const data = getContent(false)
    data.settings.email = 'hello@company.test'
    data.settings.foundedYear = 1999
    data.jobs = [{ id: '1', title: 'Welder', location: 'Surat', experience: '2+ years', type: 'Contract' }]
    vi.stubGlobal('fetch', vi.fn(() => json(data)))
    renderAt('/')
    expect(await screen.findByText('Welder')).toBeInTheDocument()
    expect(screen.getByText('Established in 1999')).toBeInTheDocument()
    expect(screen.queryByText('Demo data')).not.toBeInTheDocument()
  })

  it('keeps the built-in copy and hides empty sections if the API fails', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
    renderAt('/')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('The Right Talent')
    await vi.waitFor(() => expect(screen.queryByText('Loading latest openings')).not.toBeInTheDocument())
    expect(screen.queryByText('Latest openings')).not.toBeInTheDocument()
  })
})

describe('staff pages', () => {
  it('validates the sign-in form before calling the server', async () => {
    const fetch = vi.fn(() => json(getContent(false)))
    vi.stubGlobal('fetch', fetch)
    renderAt('/admin/login')
    await userEvent.click(await screen.findByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument()
    expect(screen.getByText('Enter your password.')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(1) // content only
  })

  it('shows the server message when sign-in fails', async () => {
    vi.stubGlobal('fetch', vi.fn((url: string) => (url.includes('login') ? json({ error: 'Wrong email or password.' }, 401) : json(getContent(false)))))
    renderAt('/admin/login')
    await userEvent.type(await screen.findByLabelText('Email'), 'a@b.com')
    await userEvent.type(screen.getByLabelText('Password'), 'nope')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password.')
  })

  it('sends visitors without a session to sign in', async () => {
    vi.stubGlobal('fetch', vi.fn((url: string) => (url.includes('/auth/me') ? json({ error: 'Please sign in.' }, 401) : json(getContent(false)))))
    renderAt('/admin')
    expect(await screen.findByRole('heading', { name: 'Staff sign in' })).toBeInTheDocument()
  })
})
