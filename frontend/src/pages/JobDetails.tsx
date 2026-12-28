import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApplyForm } from '../components/jobs/ApplyForm'
import { JobFacts } from '../components/jobs/JobCard'
import { Loader } from '../components/Loader'
import { PageBanner } from '../components/PageBanner'
import { usePageTitle } from '../hooks/usePageTitle'
import { api, RequestError } from '../services/api'
import type { JobDetail } from '../types'

const crumbs = [{ label: 'Jobs', to: '/jobs' }]
const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean)
const day = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

export default function JobDetails() {
  const { id = '' } = useParams()
  return <Job key={id} id={id} />
}

function Job({ id }: { id: string }) {
  const [job, setJob] = useState<JobDetail>()
  const [failure, setFailure] = useState<{ gone: boolean; message: string }>()
  const [attempt, setAttempt] = useState(0)
  usePageTitle(job?.title ?? (failure?.gone ? 'Job not open' : 'Job'), job && `${job.title} in ${job.location}. ${job.description}`.slice(0, 160))

  useEffect(() => {
    let cancelled = false
    api<JobDetail>(`/public/jobs/${encodeURIComponent(id)}`).then(
      (data) => !cancelled && setJob(data),
      (error: Error) => !cancelled && setFailure({ gone: error instanceof RequestError && error.status === 404, message: error.message }),
    )
    return () => {
      cancelled = true
    }
  }, [id, attempt])

  if (failure) {
    return (
      <>
        <PageBanner
          title={failure.gone ? 'This job is no longer open' : 'The job did not load'}
          crumbs={crumbs}
          intro={failure.gone ? 'It may have been filled, or the last date to apply has passed.' : failure.message}
        />
        <div className="container-page section flex flex-wrap gap-4">
          {!failure.gone && (
            <button type="button" className="btn btn-light" onClick={() => (setFailure(undefined), setAttempt((n) => n + 1))}>Try again</button>
          )}
          <Link to="/jobs" className="btn btn-primary">See open jobs</Link>
          <Link to="/submit-cv" className="btn btn-light">Submit CV</Link>
        </div>
      </>
    )
  }
  if (!job) return <Loader />

  const lists = [
    ['Responsibilities', lines(job.responsibilities)],
    ['Requirements', lines(job.requirements)],
  ] as const
  return (
    <>
      <PageBanner title={job.title} crumbs={crumbs} intro={job.industry}>
        <a href="#apply" className="btn btn-primary mt-6">Apply Now</a>
      </PageBanner>
      <div className="container-page section grid gap-10 lg:grid-cols-[8fr_4fr]">
        <aside aria-label="Job summary" className="card self-start bg-inverse p-5 lg:sticky lg:top-24 lg:order-2">
          {job.isDemo && <p className="sticker mb-4 bg-mint">Demo data</p>}
          <JobFacts job={job} />
          {job.deadline && <p className="mt-4 font-bold">Apply by {day(job.deadline)}</p>}
        </aside>
        <div className="min-w-0 space-y-10">
          {job.description && (
            <section>
              <h2 className="section-title mb-4">About the role</h2>
              {lines(job.description).map((p, i) => <p key={i} className="mt-3 break-words">{p}</p>)}
            </section>
          )}
          {lists.map(([heading, items]) =>
            items.length ? (
              <section key={heading}>
                <h2 className="section-title mb-4">{heading}</h2>
                <ul className="list-disc space-y-2 pl-5">
                  {items.map((item, i) => <li key={i} className="break-words">{item}</li>)}
                </ul>
              </section>
            ) : null,
          )}
          {job.skills.length > 0 && (
            <section>
              <h2 className="section-title mb-4">Skills</h2>
              <ul className="flex flex-wrap gap-3">
                {job.skills.map((s) => <li key={s} className="sticker bg-lavender">{s}</li>)}
              </ul>
            </section>
          )}
          <section id="apply" aria-labelledby="apply-title" className="scroll-mt-24">
            <h2 id="apply-title" className="section-title mb-5">Apply for this job</h2>
            <ApplyForm jobId={job.id} title={job.title} />
          </section>
        </div>
      </div>
    </>
  )
}
