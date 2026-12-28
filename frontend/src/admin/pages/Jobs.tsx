import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { jobStatuses } from '../../../../shared/admin'
import { employmentTypes } from '../../../../shared/jobs'
import { Field, FormMessage, Select } from '../../components/form/Fields'
import { api } from '../../services/api'
import { day, useAction, useLoad, type Page } from '../data'
import { FieldForm, type FieldDef } from '../FieldForm'
import { useCan } from '../staff'
import { Badge, ErrorBox, Filters, Heading, Loading, options, Pager, Panel, Table } from '../ui'

const statusName = (s: string) => jobStatuses[s as keyof typeof jobStatuses]
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })

/** A published job past its last date is no longer on the website, so say so. */
function Status({ job }: { job: { status: string; deadline: string | null } }) {
  if (job.status === 'published' && job.deadline && job.deadline < today()) return <Badge tone="bg-coral">Expired</Badge>
  return <Badge tone={job.status === 'published' ? 'bg-mint' : 'bg-lavender'}>{statusName(job.status)}</Badge>
}

export function Jobs() {
  const [params] = useSearchParams()
  const { data, error, reload } = useLoad<Page<any>>(`/admin/jobs?${params}`)
  const can = useCan()
  return (
    <>
      <Heading title="Jobs">{can('jobs.manage') && <Link to="/admin/jobs/new" className="btn btn-primary">New job</Link>}</Heading>
      {!can('jobs.manage') && <p className="mb-4">You see the jobs assigned to you.</p>}
      <Filters>
        {(value) => (
          <>
            <Field label="Title" name="q" defaultValue={value('q')} />
            <Select label="Status" name="status" defaultValue={value('status')}>
              <option value="">Any status</option>
              {options(jobStatuses)}
            </Select>
          </>
        )}
      </Filters>
      <ErrorBox message={error} onRetry={reload} />
      {!data && !error && <Loading />}
      {data && (
        <Panel>
          <Table<any>
            label="Jobs"
            empty="No jobs match."
            rows={data.items}
            rowKey={(r) => r.id}
            columns={[
              { label: 'Title', cell: (r) => <><Link className="font-bold underline" to={`/admin/jobs/${r.id}`}>{r.title}</Link><div className="text-sm text-muted">{[r.companies?.name, r.confidential && 'confidential'].filter(Boolean).join(', ')}</div></> },
              { label: 'Location', cell: (r) => r.location },
              { label: 'Status', cell: (r) => <Status job={r} /> },
              { label: 'Apply by', cell: (r) => (r.deadline ? day(r.deadline) : '—') },
              { label: 'Applications', cell: (r) => <Link className="underline" to={`/admin/applications?job=${r.id}`} aria-label={`${r.job_applications[0].count} applications for ${r.title}`}>{r.job_applications[0].count}</Link> },
            ]}
          />
          <Pager data={data} />
        </Panel>
      )}
    </>
  )
}

interface Options {
  industries: { id: string; name: string }[]
  companies: string[]
  recruiters: { id: string; name: string }[]
}

export function JobEdit() {
  const { id = '' } = useParams()
  return <Editor key={id} id={id === 'new' ? null : id} />
}

function Editor({ id }: { id: string | null }) {
  const job = useLoad<{ job: any }>(id ? `/admin/jobs/${id}` : '/admin/jobs?page=1')
  const lists = useLoad<Options>('/admin/jobs/options')
  const action = useAction()
  const can = useCan()
  const navigate = useNavigate()
  const title = id ? 'Edit job' : 'New job'
  const error = job.error ?? lists.error
  if (error || !lists.data || (id && !job.data)) return <><Heading title={title} /><ErrorBox message={error} />{!error && <Loading />}</>

  const current = id ? job.data!.job : null
  const admin = can('jobs.manage')
  const fields: FieldDef[] = [
    { key: 'title', label: 'Job title' },
    { key: 'location', label: 'Location' },
    { key: 'industry_id', label: 'Industry', type: 'select', choices: [['', 'Not set'], ...lists.data.industries.map((i): [string, string] => [i.id, i.name])] },
    { key: 'employment_type', label: 'Employment type', type: 'select', choices: Object.entries(employmentTypes) },
    { key: 'experience_min', label: 'Minimum experience, years', type: 'number' },
    { key: 'experience_max', label: 'Maximum experience, years', type: 'number', hint: 'Leave empty for no upper limit.' },
    { key: 'salary_min', label: 'Minimum salary, INR a year', type: 'number' },
    { key: 'salary_max', label: 'Maximum salary, INR a year', type: 'number' },
    { key: 'deadline', label: 'Last date to apply', type: 'date' },
    { key: 'skills', label: 'Skills', type: 'lines' },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'responsibilities', label: 'Responsibilities', type: 'textarea', hint: 'One per line.' },
    { key: 'requirements', label: 'Requirements', type: 'textarea', hint: 'One per line.' },
    ...(admin
      ? ([
          { key: 'company', label: 'Company', hint: lists.data.companies.length ? `Existing: ${lists.data.companies.slice(0, 5).join(', ')}` : undefined },
          { key: 'confidential', label: 'Hide the company name on the website', type: 'checkbox' },
          { key: 'recruiters', label: 'Assigned recruiters', type: 'checks', choices: lists.data.recruiters.map((r): [string, string] => [r.id, r.name]), hint: 'No recruiter accounts yet.' },
        ] as FieldDef[])
      : []),
  ]
  const values = current
    ? { ...current, company: current.companies?.name ?? '', recruiters: current.job_assignments.map((a: any) => a.user_id) }
    : { employment_type: 'full_time', experience_min: 0 }

  const setStatus = (status: string) => action.run(() => api(`/admin/jobs/${id}/status`, { status })).then(job.reload)

  return (
    <>
      <Heading title={title}>{current && <Status job={current} />}</Heading>
      {current && (
        <div className="mb-5 space-y-3">
          <FormMessage kind="error">{action.error}</FormMessage>
          <div className="flex flex-wrap gap-3">
            {admin && current.status !== 'published' && <button type="button" className="btn bg-mint" onClick={() => setStatus('published')}>Publish</button>}
            {admin && current.status === 'published' && <button type="button" className="btn btn-light" onClick={() => setStatus('closed')}>Close</button>}
            {admin && current.status !== 'archived' && <button type="button" className="btn btn-light" onClick={() => setStatus('archived')}>Archive</button>}
            <Link className="btn btn-light" to={`/admin/applications?job=${id}`}>View applications</Link>
          </div>
        </div>
      )}
      <Panel>
        <FieldForm
          label={title}
          fields={fields}
          values={values}
          submit={id ? 'Save changes' : 'Save as draft'}
          onSubmit={async (form) => {
            const body = {
              company: '', confidential: current?.confidential ?? false, recruiters: [],
              ...form, industry_id: form.industry_id || null, experience_min: form.experience_min ?? 0,
            }
            const saved = await api<{ id: string }>(id ? `/admin/jobs/${id}` : '/admin/jobs', body, id ? 'PUT' : 'POST')
            if (!id) navigate(`/admin/jobs/${saved.id}`, { replace: true })
          }}
        />
      </Panel>
    </>
  )
}
