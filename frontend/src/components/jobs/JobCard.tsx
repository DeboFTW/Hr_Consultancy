import { Briefcase, Building2, Clock, IndianRupee, MapPin } from 'lucide-react'
import type { Job } from '../../types'
import { ButtonLink } from '../ButtonLink'

export function JobFacts({ job }: { job: Job }) {
  const facts = [
    ['Company', Building2, job.company],
    ['Location', MapPin, job.location],
    ['Experience', Clock, job.experience],
    ['Type', Briefcase, job.type],
    ['Salary', IndianRupee, job.salary],
  ] as const
  return (
    <dl className="space-y-1.5">
      {facts.map(([label, Icon, value]) =>
        value ? (
          <div key={label} className="flex items-center gap-2">
            <dt>
              <Icon className="size-4" aria-hidden="true" />
              <span className="sr-only">{label}</span>
            </dt>
            <dd>{value}</dd>
          </div>
        ) : null,
      )}
    </dl>
  )
}

export function JobCard({ job, heading: Heading = 'h3' }: { job: Job; heading?: 'h2' | 'h3' }) {
  return (
    <article className="card card-hover flex h-full flex-col bg-inverse p-5">
      <Heading className="text-xl font-bold">{job.title}</Heading>
      <div className="mt-3 grow">
        <JobFacts job={job} />
      </div>
      <ButtonLink to={`/jobs/${job.id}`} variant="secondary" className="mt-5 self-start">
        View Details<span className="sr-only">: {job.title}</span>
      </ButtonLink>
    </article>
  )
}
