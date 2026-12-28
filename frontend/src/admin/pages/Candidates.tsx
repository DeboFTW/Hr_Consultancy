import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { applicationStatuses } from '../../../../shared/admin'
import { experienceBands } from '../../../../shared/jobs'
import { Field, FormMessage, Select } from '../../components/form/Fields'
import { api } from '../../services/api'
import { day, useAction, useLoad, type Page } from '../data'
import { FieldForm, type FieldDef } from '../FieldForm'
import { useCan } from '../staff'
import { Badge, ErrorBox, Facts, Filters, Heading, Loading, options, Pager, Panel, Table } from '../ui'
import { Notes } from './Notes'
import { downloadResume } from './resume'

const views = { active: 'Active', archived: 'Archived', retention: 'Due for retention review', deletion: 'Deletion requested' }

export function Candidates() {
  const [params] = useSearchParams()
  const { data, error, reload } = useLoad<Page<any>>(`/admin/candidates?${params}`)
  const industries = useLoad<{ industries: { id: string; name: string }[] }>('/admin/jobs/options').data?.industries ?? []
  return (
    <>
      <Heading title="Candidates" />
      <Filters>
        {(value) => (
          <>
            <Field label="Name, email or mobile" name="q" defaultValue={value('q')} />
            <Field label="Skill" name="skill" defaultValue={value('skill')} />
            <Field label="Location" name="location" defaultValue={value('location')} />
            <Select key={industries.length} label="Industry" name="industry" defaultValue={value('industry')}>
              <option value="">Any industry</option>
              {industries.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </Select>
            <Select label="Experience" name="experience" defaultValue={value('experience')}>
              <option value="">Any experience</option>
              {Object.entries(experienceBands).map(([v, b]) => <option key={v} value={v}>{b.label}</option>)}
            </Select>
            <Select label="Show" name="view" defaultValue={value('view')}>{options(views)}</Select>
          </>
        )}
      </Filters>
      <ErrorBox message={error} onRetry={reload} />
      {!data && !error && <Loading />}
      {data && (
        <Panel>
          <Table<any>
            label="Candidates"
            empty="No candidates match."
            rows={data.items}
            rowKey={(r) => r.id}
            columns={[
              { label: 'Name', cell: (r) => <><Link className="font-bold underline" to={`/admin/candidates/${r.id}`}>{r.full_name}</Link><div className="text-sm text-muted">{r.email}</div></> },
              { label: 'Location', cell: (r) => r.location },
              { label: 'Experience', cell: (r) => (r.experience_years === null ? '—' : `${r.experience_years} years`) },
              { label: 'Skills', cell: (r) => r.candidate_skills.map((s: any) => s.skill).join(', ') || '—' },
              { label: 'Added', cell: (r) => day(r.created_at) },
            ]}
          />
          <Pager data={data} />
        </Panel>
      )}
    </>
  )
}

export function Candidate() {
  const { id = '' } = useParams()
  return <Record key={id} id={id} />
}

function Record({ id }: { id: string }) {
  const { data, error, reload } = useLoad<{ candidate: any; duplicates: any[] }>(`/admin/candidates/${id}`)
  const industries = useLoad<{ industries: { id: string; name: string }[] }>('/admin/jobs/options').data?.industries
  const [editing, setEditing] = useState(false)
  const action = useAction()
  const can = useCan()
  const navigate = useNavigate()

  if (!data) return <><Heading title="Candidate" /><ErrorBox message={error} onRetry={reload} />{!error && <Loading />}</>
  const c = data.candidate

  const act = (name: string) => action.run(() => api(`/admin/candidates/${id}/action`, { action: name })).then(reload)
  const merge = (other: any) => {
    if (!window.confirm(`Move everything from ${other.full_name} (${other.email}) into this record? This cannot be undone.`)) return
    void action.run(() => api(`/admin/candidates/${id}/merge`, { sourceId: other.id })).then(reload)
  }
  const remove = () => {
    if (!window.confirm(`Permanently delete ${c.full_name}, their applications, notes and resume files? This cannot be undone.`)) return
    void action.run(async () => {
      await api(`/admin/candidates/${id}`, undefined, 'DELETE')
      navigate('/admin/candidates', { replace: true })
    })
  }
  const fields: FieldDef[] = [
    { key: 'full_name', label: 'Full name' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'mobile', label: 'Mobile' },
    { key: 'location', label: 'Location' },
    { key: 'current_company', label: 'Current company' },
    { key: 'designation', label: 'Designation' },
    { key: 'experience_years', label: 'Experience in years', type: 'number' },
    { key: 'salary_inr', label: 'Annual salary, INR', type: 'number' },
    { key: 'industry_id', label: 'Industry', type: 'select', choices: [['', 'Not set'], ...(industries ?? []).map((i): [string, string] => [i.id, i.name])] },
    { key: 'portfolio_url', label: 'Portfolio link', type: 'url' },
    { key: 'skills', label: 'Skills', hint: 'Separate with commas.', wide: true },
  ]
  const skills = c.candidate_skills.map((s: any) => s.skill).join(', ')

  return (
    <>
      <Heading title={c.full_name}>
        <div className="flex flex-wrap gap-2">
          {c.archived_at && <Badge tone="bg-coral">Archived</Badge>}
          {c.deletion_requested_at && <Badge tone="bg-coral">Deletion requested {day(c.deletion_requested_at)}</Badge>}
          {c.retention_review_at && <Badge tone="bg-coral">Due for retention review</Badge>}
        </div>
      </Heading>
      {c.merged_into && <p className="card mb-4 bg-coral p-4">This record was merged. <Link className="underline" to={`/admin/candidates/${c.merged_into}`}>Open the current record</Link>.</p>}
      <div className="mb-4"><FormMessage kind="error">{action.error}</FormMessage></div>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0 space-y-6">
          <Panel title="Details" actions={!editing && <button type="button" className="btn btn-light" onClick={() => setEditing(true)}>Edit</button>}>
            {editing && industries ? (
              <FieldForm
                label="Edit candidate"
                fields={fields}
                values={{ ...c, skills }}
                onSubmit={async (values) => {
                  await api(`/admin/candidates/${id}`, { ...values, industry_id: values.industry_id || null }, 'PUT')
                  setEditing(false)
                  reload()
                }}
                onCancel={() => setEditing(false)}
              />
            ) : (
              <Facts
                items={[
                  ['Email', <a className="underline" href={`mailto:${c.email}`}>{c.email}</a>],
                  ['Mobile', <a className="underline" href={`tel:${c.mobile}`}>{c.mobile}</a>],
                  ['Location', c.location],
                  ['Current role', [c.designation, c.current_company].filter(Boolean).join(' at ')],
                  ['Experience', c.experience_years === null ? '' : `${c.experience_years} years`],
                  ['Annual salary', c.salary_inr === null ? '' : `₹${Number(c.salary_inr).toLocaleString('en-IN')}`],
                  ['Industry or function', c.industries?.name ?? c.profile_area],
                  ['Portfolio', c.portfolio_url && <a className="underline" href={c.portfolio_url} target="_blank" rel="noreferrer">{c.portfolio_url}</a>],
                  ['Skills', skills],
                  ['Education', c.candidate_education.map((e: any) => [e.qualification, e.institute].filter(Boolean).join(', ')).join('\n')],
                  ['Added', `${day(c.created_at)} (${c.source.replace('_', ' ')})`],
                  ['Reference', c.reference],
                ]}
              />
            )}
          </Panel>
          <Panel title="Applications">
            <Table<any>
              label="Applications"
              empty="No applications."
              rows={c.job_applications}
              rowKey={(a) => a.id}
              columns={[
                { label: 'Job', cell: (a) => <Link className="underline" to={`/admin/applications/${a.id}`}>{a.title}</Link> },
                { label: 'Status', cell: (a) => <Badge>{applicationStatuses[a.status as keyof typeof applicationStatuses]}</Badge> },
                { label: 'Received', cell: (a) => day(a.created_at) },
              ]}
            />
          </Panel>
          <Notes notes={c.recruiter_notes} path={`/admin/candidates/${id}/notes`} onSaved={reload} />
        </div>
        <div className="min-w-0 space-y-6">
          <Panel title="Resumes">
            {!c.resumes.length && <p className="text-muted">No resume.</p>}
            <ul className="space-y-3">
              {c.resumes.filter((r: any) => r.verified_at).map((r: any) => (
                <li key={r.id}>
                  <p className="break-all">{r.original_name}</p>
                  <button type="button" className="btn btn-secondary mt-1" onClick={() => void action.run(() => downloadResume(r.id))}>
                    Download<span className="sr-only"> {r.original_name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
          {data.duplicates.length > 0 && (
            <Panel title="Possible duplicates">
              <p className="mb-2 text-sm text-muted">Same email or mobile. Merging moves their resumes, applications and notes here.</p>
              <ul className="space-y-3">
                {data.duplicates.map((d) => (
                  <li key={d.id}>
                    <Link className="font-bold underline" to={`/admin/candidates/${d.id}`}>{d.full_name}</Link>
                    <p className="text-sm break-all">{d.email}, {d.mobile}, {day(d.created_at)}</p>
                    <button type="button" className="btn btn-light mt-1" disabled={action.busy} onClick={() => merge(d)}>Merge into this record</button>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          <Panel title="Record">
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-light" onClick={() => act(c.archived_at ? 'restore' : 'archive')}>{c.archived_at ? 'Restore' : 'Archive'}</button>
              <button type="button" className="btn btn-light" onClick={() => act(c.deletion_requested_at ? 'cancel_deletion' : 'request_deletion')}>
                {c.deletion_requested_at ? 'Cancel deletion request' : 'Record a deletion request'}
              </button>
              {c.retention_review_at && <button type="button" className="btn btn-light" onClick={() => act('keep')}>Keep after review</button>}
              {can('candidates.delete') && <button type="button" className="btn bg-coral" disabled={action.busy} onClick={remove}>Delete permanently</button>}
            </div>
          </Panel>
          <Panel title="Consent">
            {!c.consent_records.length && <p className="text-muted">No consent on record.</p>}
            <ul className="space-y-3 text-sm">
              {c.consent_records.map((r: any) => (
                <li key={r.consented_at}>
                  <p className="font-bold">{day(r.consented_at)}, version {r.consent_version}</p>
                  <p>{r.consent_text}</p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  )
}
