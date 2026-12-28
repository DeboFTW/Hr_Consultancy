import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { employmentTypes, experienceBands, salarySteps } from '../../../shared/jobs'
import { Field, Select } from '../components/form/Fields'
import { JobCard } from '../components/jobs/JobCard'
import { PageBanner } from '../components/PageBanner'
import { useContent } from '../hooks/content'
import { usePageTitle } from '../hooks/usePageTitle'
import { api } from '../services/api'
import type { Job } from '../types'

interface Results {
  jobs: Job[]
  total: number
  page: number
  perPage: number
}

/** Search results for the filters in the URL. */
function useJobs(query: string) {
  const [state, setState] = useState<{ key: string; data?: Results; error?: string }>()
  const [attempt, setAttempt] = useState(0)
  const key = `${attempt}:${query}`
  useEffect(() => {
    let cancelled = false
    api<Results>(`/public/jobs${query ? `?${query}` : ''}`).then(
      (data) => !cancelled && setState({ key, data }),
      (error: Error) => !cancelled && setState({ key, error: error.message }),
    )
    return () => {
      cancelled = true
    }
  }, [key, query])
  const current = state?.key === key ? state : undefined
  return { data: current?.data, error: current?.error, retry: () => setAttempt((n) => n + 1) }
}

export default function Jobs() {
  usePageTitle('Jobs', 'Search open roles by keyword, industry, location, experience, type and salary.')
  const { industries } = useContent()
  const [params, setParams] = useSearchParams()
  const query = params.toString()
  const { data, error, retry } = useJobs(query)
  const value = (name: string) => params.get(name) ?? ''
  const filtered = [...params.keys()].some((k) => k !== 'page')
  // Small screens show the keyword box; the other filters open on request.
  const [open, setOpen] = useState(false)
  const active = [...params.keys()].filter((k) => k !== 'page' && k !== 'q').length

  const results = useRef<HTMLHeadingElement>(null)
  const page = Number(value('page')) || 1
  const shownPage = useRef(page)
  useEffect(() => {
    if (shownPage.current === page) return
    shownPage.current = page
    results.current?.focus({ preventScroll: true })
    results.current?.scrollIntoView?.({ block: 'center' })
  }, [page])

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = new URLSearchParams()
    for (const [name, entry] of new FormData(event.currentTarget)) {
      if (String(entry).trim()) next.set(name, String(entry).trim())
    }
    setParams(next)
  }

  const pages = data ? Math.max(1, Math.ceil(data.total / data.perPage)) : 1
  const pageLink = (n: number) => {
    const next = new URLSearchParams(params)
    if (n > 1) next.set('page', String(n))
    else next.delete('page')
    return `?${next}`
  }

  return (
    <>
      <PageBanner title="Jobs" intro="Search open roles and apply without creating an account." />
      <div className="container-page section grid gap-8 lg:grid-cols-[3fr_9fr]">
        {/* Keyed by the URL, so Back and shared links fill the boxes correctly. */}
        <form key={query} onSubmit={search} role="search" aria-label="Job search" className="card grid gap-4 self-start bg-inverse p-5 sm:grid-cols-2 lg:grid-cols-1">
          <Field label="Keyword" name="q" type="search" defaultValue={value('q')} maxLength={100} />
          <button type="button" className="btn btn-light justify-self-start sm:col-span-2 lg:hidden" aria-expanded={open} aria-controls="more-filters" onClick={() => setOpen(!open)}>
            {open ? 'Fewer filters' : `More filters${active ? ` (${active} on)` : ''}`}
          </button>
          {/* Hidden fields are still sent with the form. */}
          <div id="more-filters" className={`gap-4 sm:col-span-2 sm:grid-cols-2 lg:col-span-1 lg:grid lg:grid-cols-1 ${open ? 'grid' : 'hidden'}`}>
            <Field label="Location" name="location" defaultValue={value('location')} maxLength={80} />
            <Select label="Industry" name="industry" defaultValue={value('industry')}>
              <option value="">All industries</option>
              {industries.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}
            </Select>
            <Select label="Experience" name="experience" defaultValue={value('experience')}>
              <option value="">Any experience</option>
              {Object.entries(experienceBands).map(([v, band]) => <option key={v} value={v}>{band.label}</option>)}
            </Select>
            <Select label="Employment type" name="type" defaultValue={value('type')}>
              <option value="">Any type</option>
              {Object.entries(employmentTypes).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
            </Select>
            <Select label="Minimum salary" name="salary" defaultValue={value('salary')}>
              <option value="">Any salary</option>
              {salarySteps.map((n) => <option key={n} value={n}>₹{n} LPA or more</option>)}
            </Select>
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:col-span-2 lg:col-span-1">
            <button type="submit" className="btn btn-primary">Search</button>
            {filtered && <Link to="/jobs" className="py-2 font-semibold underline">Clear filters</Link>}
          </div>
        </form>

        <section aria-labelledby="results-title" aria-busy={!data && !error} className="min-w-0">
          <h2 ref={results} id="results-title" tabIndex={-1} className="mb-5 text-2xl font-extrabold outline-none">
            {data ? `${data.total} ${data.total === 1 ? 'opening' : 'openings'}, newest first` : 'Openings'}
          </h2>
          {data?.jobs.some((j) => j.isDemo) && <p className="sticker mb-4 bg-mint">Demo data</p>}

          {!data && !error && (
            <div role="status" className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              <span className="sr-only">Loading jobs</span>
              {[1, 2, 3].map((n) => <div key={n} className="card h-56 animate-pulse bg-inverse" />)}
            </div>
          )}

          {error && (
            <div role="alert" className="card bg-coral p-5">
              <p className="font-bold">{error}</p>
              <button type="button" className="btn btn-light mt-4" onClick={retry}>Try again</button>
            </div>
          )}

          {data && data.jobs.length === 0 && (
            <div className="card bg-inverse p-6">
              <p className="text-lg font-bold">{filtered || data.total > 0 ? 'No jobs match this search.' : 'There are no open roles right now.'}</p>
              <p className="mt-2 text-muted">Send us your CV and we will consider you for suitable roles.</p>
              <div className="mt-4 flex flex-wrap gap-4">
                {(filtered || page > 1) && <Link to="/jobs" className="btn btn-light">Clear filters</Link>}
                <Link to="/submit-cv" className="btn btn-primary">Submit CV</Link>
              </div>
            </div>
          )}

          {data && data.jobs.length > 0 && (
            <>
              <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {data.jobs.map((job) => (
                  <li key={job.id}>
                    <JobCard job={job} />
                  </li>
                ))}
              </ul>
              {pages > 1 && (
                <nav aria-label="Pages" className="mt-8 flex flex-wrap items-center gap-4">
                  {data.page > 1 && <Link to={pageLink(data.page - 1)} className="btn btn-light">Previous</Link>}
                  <span className="font-bold">Page {data.page} of {pages}</span>
                  {data.page < pages && <Link to={pageLink(data.page + 1)} className="btn btn-light">Next</Link>}
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </>
  )
}
