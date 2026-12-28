import { ButtonLink } from '../../components/ButtonLink'
import { DemoTag } from '../../components/DemoTag'
import { JobCard } from '../../components/jobs/JobCard'
import { SectionHeading } from '../../components/SectionHeading'
import { useContent } from '../../hooks/content'

export function LatestJobs() {
  const { jobs, loading } = useContent()
  if (loading) {
    return (
      <div role="status" className="container-page section grid gap-6 md:grid-cols-3">
        <span className="sr-only">Loading latest openings</span>
        {[1, 2, 3].map((n) => (
          <div key={n} className="card h-56 animate-pulse bg-inverse" />
        ))}
      </div>
    )
  }
  if (!jobs.length) return null
  return (
    <section className="section">
      <div className="container-page">
        <SectionHeading eyebrow="Jobs" title="Latest openings" demo={<DemoTag />} />
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <li key={job.id}>
              <JobCard job={job} />
            </li>
          ))}
        </ul>
        <ButtonLink to="/jobs" variant="dark" className="mt-8">All jobs</ButtonLink>
      </div>
    </section>
  )
}
