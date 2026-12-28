import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { getContent } from '../data/content'
import { ContentContext } from '../hooks/content'

const job = { id: 'a1', title: 'Welder', location: 'Pune', experience: '2-4 years', type: 'Full time', company: 'Confidential' }
const detail = { ...job, description: 'Weld things.', responsibilities: 'First duty\nSecond duty', requirements: '', skills: ['MIG'], deadline: '2030-01-31' }

/** Answers the job API and records the addresses asked for. */
function stubApi(respond: (url: string) => [number, object]) {
  const urls: string[] = []
  vi.stubGlobal('fetch', vi.fn(async (input: string) => {
    urls.push(String(input))
    const [status, body] = respond(String(input))
    return new Response(JSON.stringify(body), { status })
  }))
  return urls
}

const renderAt = (path: string) =>
  render(
    <ContentContext.Provider value={getContent(true)}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </ContentContext.Provider>,
  )

afterEach(() => vi.unstubAllGlobals())

describe('job listing', () => {
  const page = (total: number, jobs = [job]) => () => [200, { jobs, total, page: 1, perPage: 9 }] as [number, object]

  it('fills the filters from the URL and sends them to the API', async () => {
    const urls = stubApi(page(1))
    renderAt('/jobs?q=weld&type=contract')
    expect(await screen.findByRole('heading', { name: 'Welder' })).toBeInTheDocument()
    expect(screen.getByLabelText('Keyword')).toHaveValue('weld')
    expect(screen.getByLabelText('Employment type')).toHaveValue('contract')
    expect(urls[0]).toMatch(/\/public\/jobs\?q=weld&type=contract$/)
  })

  it('searches again from the form, dropping empty filters', async () => {
    const urls = stubApi(page(1))
    renderAt('/jobs')
    await screen.findByRole('heading', { name: 'Welder' })
    await userEvent.type(screen.getByLabelText('Location'), 'Pune')
    await userEvent.selectOptions(screen.getByLabelText('Minimum salary'), '6')
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))
    await screen.findByRole('heading', { name: 'Welder' })
    expect(urls.at(-1)).toMatch(/\/public\/jobs\?location=Pune&salary=6$/)
  })

  it('pages through results, keeping the filters', async () => {
    stubApi(page(20))
    renderAt('/jobs?type=contract')
    expect(await screen.findByRole('link', { name: 'Next' })).toHaveAttribute('href', '/jobs?type=contract&page=2')
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument()
  })

  it('has empty and error states', async () => {
    stubApi(page(0, []))
    const empty = renderAt('/jobs?q=nothing')
    expect(await screen.findByText('No jobs match this search.')).toBeInTheDocument()
    empty.unmount()
    stubApi(() => [500, { error: 'Something went wrong. Please try again.' }])
    renderAt('/jobs')
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})

describe('job details', () => {
  it('shows the role and its application form', async () => {
    stubApi(() => [200, detail])
    renderAt('/jobs/a1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Welder' })).toBeInTheDocument()
    expect(screen.getByText('Second duty')).toBeInTheDocument()
    expect(screen.getByText('Apply by 31 January 2030')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Requirements' })).not.toBeInTheDocument()
    expect(within(screen.getByRole('complementary', { name: 'Job summary' })).getByText('Confidential')).toBeInTheDocument()
    expect(screen.getByRole('form', { name: 'Job application' })).toBeInTheDocument()
  })

  it('says when a job is closed', async () => {
    stubApi(() => [404, { error: 'This job is no longer open.' }])
    renderAt('/jobs/gone')
    expect(await screen.findByRole('heading', { level: 1, name: 'This job is no longer open' })).toBeInTheDocument()
    expect(screen.queryByRole('form')).not.toBeInTheDocument()
  })
})
