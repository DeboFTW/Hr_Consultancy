import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Role } from '../../../shared/admin'
import { App } from '../App'
import { getContent } from '../data/content'
import { ContentContext } from '../hooks/content'

type Call = [method: string, path: string, body: any]

/** A signed-in staff member plus fixed replies; records every request. */
function stubApi(roles: Role[], replies: Record<string, unknown> = {}) {
  const calls: Call[] = []
  vi.stubGlobal('fetch', vi.fn(async (input: string, init: RequestInit = {}) => {
    const path = String(input).replace('/api', '')
    calls.push([init.method ?? 'GET', path, init.body ? JSON.parse(String(init.body)) : undefined])
    const data = path === '/auth/me' ? { staff: { id: 'me', name: 'Test Person', email: 't@test.local', roles } } : (replies[path.split('?')[0]] ?? { items: [], total: 0, page: 1, perPage: 20 })
    return new Response(JSON.stringify(data), { status: 200 })
  }))
  return calls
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

const candidate = {
  candidate: {
    id: 'c1', full_name: 'Asha Demo', email: 'asha@test.local', mobile: '999', location: 'Pune', experience_years: 4, salary_inr: null,
    current_company: null, designation: null, industries: null, portfolio_url: null, source: 'submit_cv', reference: 'CV-1',
    created_at: '2026-01-01', archived_at: null, retention_review_at: null, deletion_requested_at: null,
    candidate_skills: [{ skill: 'Welding' }], candidate_education: [], resumes: [], consent_records: [], job_applications: [], recruiter_notes: [],
  },
  duplicates: [],
}

describe('admin navigation', () => {
  const nav = async () => within(await screen.findByRole('navigation', { name: 'Admin' })).getAllByRole('link').map((l) => l.textContent)

  it('shows a Super Admin every module', async () => {
    stubApi(['super_admin'])
    renderAt('/admin/candidates')
    expect(await nav()).toEqual(['Overview', 'Candidates', 'Applications', 'Jobs', 'Enquiries', 'Content', 'Settings', 'Users', 'Audit log'])
  })

  it('shows a recruiter only what they may use', async () => {
    stubApi(['recruiter'])
    renderAt('/admin/candidates')
    expect(await nav()).toEqual(['Overview', 'Candidates', 'Applications', 'Jobs'])
    expect(screen.queryByRole('link', { name: 'New job' })).not.toBeInTheDocument()
  })
})

describe('admin screens', () => {
  it('lists with an empty state and keeps filters in the URL', async () => {
    const calls = stubApi(['hr_admin'])
    renderAt('/admin/candidates?skill=weld')
    expect(await screen.findByText('No candidates match.')).toBeInTheDocument()
    expect(screen.getByLabelText('Skill')).toHaveValue('weld')
    await userEvent.type(screen.getByLabelText('Location'), 'Pune')
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))
    await screen.findByText('No candidates match.')
    expect(calls.map((c) => c[1])).toContain('/admin/candidates?skill=weld&location=Pune&view=active')
  })

  it('offers permanent delete to admins only, and asks first', async () => {
    const calls = stubApi(['hr_admin'], { '/admin/candidates/c1': candidate })
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderAt('/admin/candidates/c1')
    await userEvent.click(await screen.findByRole('button', { name: 'Delete permanently' }))
    expect(confirm).toHaveBeenCalledOnce()
    expect(calls.some(([method]) => method === 'DELETE')).toBe(false)
    confirm.mockRestore()
  })

  it('hides permanent delete from recruiters', async () => {
    stubApi(['recruiter'], { '/admin/candidates/c1': candidate })
    renderAt('/admin/candidates/c1')
    expect(await screen.findByRole('button', { name: 'Archive' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Delete permanently' })).not.toBeInTheDocument()
  })

  it('sends a new job with numbers and lists in the right shape', async () => {
    const calls = stubApi(['hr_admin'], { '/admin/jobs/options': { industries: [], companies: [], recruiters: [{ id: 'r1', name: 'Rita' }] }, '/admin/jobs': { id: 'j1' } })
    renderAt('/admin/jobs/new')
    await userEvent.type(await screen.findByLabelText('Job title'), 'Welder')
    await userEvent.type(screen.getByLabelText('Maximum experience, years'), '5')
    await userEvent.type(screen.getByLabelText('Skills'), 'MIG{Enter}TIG')
    await userEvent.click(screen.getByLabelText('Rita'))
    await userEvent.click(screen.getByRole('button', { name: 'Save as draft' }))
    const sent = calls.find(([method, path]) => method === 'POST' && path === '/admin/jobs')![2]
    expect(sent).toMatchObject({ title: 'Welder', experience_min: 0, experience_max: 5, salary_min: null, deadline: null, skills: ['MIG', 'TIG'], recruiters: ['r1'], industry_id: null })
  })

  it('adds and removes rows in repeated fields', async () => {
    const calls = stubApi(['hr_admin'], { '/admin/settings': { settings: { counters: [{ label: 'Old', value: 1 }], about: {} } }, '/admin/settings/counters': { ok: true } })
    renderAt('/admin/content/counters')
    await userEvent.click(await screen.findByRole('button', { name: 'Remove 1' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add to counters' }))
    await userEvent.type(screen.getByLabelText('Label'), 'Placed')
    await userEvent.type(screen.getByLabelText('Number'), '12')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Saved.')).toBeInTheDocument()
    expect(calls.find(([method]) => method === 'PUT')![2]).toEqual({ value: [{ label: 'Placed', value: 12 }] })
  })
})
