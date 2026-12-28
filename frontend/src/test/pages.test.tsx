import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { getContent } from '../data/content'
import { industryPages } from '../data/industryPages'
import { servicePages } from '../data/servicePages'
import { industries, services } from '../data/site'
import { ContentContext } from '../hooks/content'
import { resumeProblem } from '../services/resumeUpload'

const renderAt = (path: string, demo = true) =>
  render(
    <ContentContext.Provider value={getContent(demo)}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </ContentContext.Provider>,
  )

const title = (name: string) => screen.findByRole('heading', { level: 1, name })

afterEach(() => vi.unstubAllGlobals())

describe('content pages', () => {
  it('has its own copy for every industry and service', () => {
    expect(Object.keys(industryPages).sort()).toEqual(industries.map((i) => i.slug).sort())
    expect(new Set(Object.values(industryPages).map((p) => p.overview)).size).toBe(18)
    expect(Object.keys(servicePages).sort()).toEqual(services.map((s) => s.slug).sort())
    expect(new Set(Object.values(servicePages).map((p) => p.intro)).size).toBe(4)
  })

  it.each(industries)('renders the $name industry page', async ({ slug, name }) => {
    renderAt(`/industries/${slug}`)
    await title(name)
    expect(screen.getByText(industryPages[slug].overview)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Send a hiring enquiry' })).toHaveAttribute('href', `/hire-talent?industry=${slug}`)
  })

  it.each(services)('renders the $title service page with its form', async ({ slug, title: name }) => {
    renderAt(`/services/${slug}`)
    await title(name)
    expect(screen.getByRole('form', { name: 'Consultation form' })).toBeInTheDocument()
    expect(screen.getByRole('complementary', { name: 'All services' }).querySelectorAll('a')).toHaveLength(4)
  })

  it('labels the legal pages as drafts', async () => {
    renderAt('/privacy-policy')
    await title('Privacy Policy')
    expect(screen.getByRole('note')).toHaveTextContent('needs legal review')
  })

  it('shows no offices or map when none are set', async () => {
    renderAt('/contact', false)
    await title('Contact us')
    expect(screen.queryByRole('heading', { name: 'Our offices' })).not.toBeInTheDocument()
    expect(document.querySelector('iframe')).toBeNull()
  })
})

describe('forms', () => {
  const stubFetch = () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify({ reference: 'ENQ-TEST1234' }), { status: 201 }))
    vi.stubGlobal('fetch', fetch)
    return fetch
  }

  it('explains what is missing and sends nothing', async () => {
    const fetch = stubFetch()
    renderAt('/contact')
    await userEvent.click(await screen.findByRole('button', { name: 'Send message' }))
    expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(/email/i)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('sends a contact message and shows the reference', async () => {
    const fetch = stubFetch()
    renderAt('/contact')
    await userEvent.type(await screen.findByLabelText('Name'), 'Test Person')
    await userEvent.type(screen.getByLabelText('Phone'), '+91 90000 00000')
    await userEvent.type(screen.getByLabelText('Email'), 'test@example.com')
    await userEvent.type(screen.getByLabelText('Subject'), 'A question')
    await userEvent.type(screen.getByLabelText('Message'), 'Please tell me about your services.')
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }))
    expect(await screen.findByText('ENQ-TEST1234')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledOnce()
    expect(screen.getByRole('heading', { name: 'Thank you, we have it' })).toHaveFocus()
  })

  it('preselects the industry on the hiring form', async () => {
    renderAt('/hire-talent?industry=pharma-healthcare')
    const name = industries.find((i) => i.slug === 'pharma-healthcare')!.name
    expect(await screen.findByLabelText('Industry')).toHaveValue(name)
  })

  it('requires consent and a resume before sending a CV', async () => {
    const fetch = stubFetch()
    renderAt('/submit-cv')
    await userEvent.click(await screen.findByRole('button', { name: 'Submit CV' }))
    await waitFor(() => expect(screen.getByText('Attach your resume.')).toBeInTheDocument())
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('rejects the wrong kind or size of resume', () => {
    const max = 2 * 1024 * 1024
    expect(resumeProblem(new File(['x'], 'cv.exe'), max)).toMatch(/PDF, DOC or DOCX/)
    expect(resumeProblem(new File([new Uint8Array(max + 1)], 'cv.pdf'), max)).toMatch(/2 MB/)
    expect(resumeProblem(new File(['x'], 'cv.PDF'), max)).toBe('')
  })
})

it('survives moving between pages inside the app', async () => {
  renderAt('/industries/pharma-healthcare')
  await userEvent.click(await screen.findByRole('link', { name: 'Send a hiring enquiry' }))
  await title('Hire Talent')
})
