import { Link, useParams, useSearchParams } from 'react-router-dom'
import { applicationStatuses, interviewModes, timeZones } from '../../../../shared/admin'
import { Field, FormMessage, Select } from '../../components/form/Fields'
import { api } from '../../services/api'
import { day, moment, useAction, useLoad, type Page } from '../data'
import { FieldForm, type FieldDef } from '../FieldForm'
import { Badge, ErrorBox, Facts, Filters, Heading, Loading, options, Pager, Panel, Table } from '../ui'
import { Notes } from './Notes'
import { downloadResume } from './resume'

const statusName = (s: string) => applicationStatuses[s as keyof typeof applicationStatuses]

export function Applications() {
  const [params] = useSearchParams()
  const { data, error, reload } = useLoad<Page<any>>(`/admin/applications?${params}`)
  return (
    <>
      <Heading title="Applications" />
      <Filters>
        {(value) => (
          <>
            <Field label="Candidate name, email or mobile" name="q" defaultValue={value('q')} />
            <Select label="Status" name="status" defaultValue={value('status')}>
              <option value="">Any status</option>
              {options(applicationStatuses)}
            </Select>
            {value('job') && <input type="hidden" name="job" value={value('job')} />}
          </>
        )}
      </Filters>
      <ErrorBox message={error} onRetry={reload} />
      {!data && !error && <Loading />}
      {data && (
        <Panel>
          <Table<any>
            label="Applications"
            empty="No applications match."
            rows={data.items}
            rowKey={(r) => r.id}
            columns={[
              { label: 'Candidate', cell: (r) => <><Link className="font-bold underline" to={`/admin/applications/${r.id}`}>{r.candidates.full_name}</Link><div className="text-sm text-muted">{r.candidates.email}</div></> },
              { label: 'Job', cell: (r) => r.title },
              { label: 'Status', cell: (r) => <Badge>{statusName(r.status)}</Badge> },
              { label: 'Reference', cell: (r) => r.reference },
              { label: 'Received', cell: (r) => day(r.created_at) },
            ]}
          />
          <Pager data={data} />
        </Panel>
      )}
    </>
  )
}

const interviewFields: FieldDef[] = [
  { key: 'date', label: 'Date', type: 'date' },
  { key: 'time', label: 'Time', type: 'time' },
  { key: 'time_zone', label: 'Time zone', type: 'select', choices: timeZones.map((z) => [z, z]) },
  { key: 'mode', label: 'Mode', type: 'select', choices: Object.entries(interviewModes) },
  { key: 'location', label: 'Location or link' },
  { key: 'interviewer', label: 'Interviewer' },
]

export function Application() {
  const { id = '' } = useParams()
  return <Record key={id} id={id} />
}

function Record({ id }: { id: string }) {
  const { data, error, reload } = useLoad<{ application: any }>(`/admin/applications/${id}`)
  const action = useAction()
  if (!data) return <><Heading title="Application" /><ErrorBox message={error} onRetry={reload} />{!error && <Loading />}</>
  const a = data.application
  const person = a.candidates

  return (
    <>
      <Heading title={`${person.full_name}: ${a.title}`}>
        <Badge>{statusName(a.status)}</Badge>
      </Heading>
      <div className="mb-4"><FormMessage kind="error">{action.error}</FormMessage></div>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0 space-y-6">
          <Panel title="Application" actions={<Link className="btn btn-light" to={`/admin/candidates/${person.id}`}>Open candidate</Link>}>
            <Facts
              items={[
                ['Email', person.email],
                ['Mobile', person.mobile],
                ['Location', person.location],
                ['Experience', person.experience_years === null ? '' : `${person.experience_years} years`],
                ['Current company', person.current_company],
                ['Reference', a.reference],
                ['Received', moment(a.created_at)],
                ['Candidate note', a.note],
              ]}
            />
            {a.resumes && (
              <button type="button" className="btn btn-secondary mt-4" onClick={() => void action.run(() => downloadResume(a.resumes.id))}>Download resume</button>
            )}
          </Panel>
          <Panel title="Interviews">
            <ul className="mb-4 space-y-3">
              {a.interviews.map((i: any) => (
                <li key={i.id} className="rounded-lg border-2 border-ink p-3">
                  <p className="font-bold">{moment(i.starts_at, i.time_zone)} ({i.time_zone})</p>
                  <p className="break-words">{interviewModes[i.mode as keyof typeof interviewModes]} with {i.interviewer}{i.location && `, ${i.location}`}</p>
                  <button
                    type="button"
                    className="mt-1 py-1 font-semibold underline"
                    onClick={() => window.confirm('Remove this interview?') && void action.run(() => api(`/admin/applications/${id}/interviews/${i.id}`, undefined, 'DELETE')).then(reload)}
                  >
                    Remove interview
                  </button>
                </li>
              ))}
            </ul>
            <h3 className="mb-2 font-bold">Schedule an interview</h3>
            <p className="mb-3 text-sm text-muted">No email is sent to the candidate yet, so tell them directly.</p>
            <FieldForm
              key={a.interviews.length}
              label="Schedule interview"
              submit="Schedule"
              fields={interviewFields}
              values={{ time_zone: 'Asia/Kolkata', mode: 'video' }}
              onSubmit={async (values) => {
                await api(`/admin/applications/${id}/interviews`, { ...values, date: values.date ?? '' })
                reload()
              }}
            />
          </Panel>
          <Notes notes={a.recruiter_notes} path={`/admin/applications/${id}/notes`} onSaved={reload} />
        </div>
        <div className="min-w-0 space-y-6">
          <Panel title="Status">
            <Select
              label="Application status"
              name="status"
              value={a.status}
              disabled={action.busy}
              onChange={(e) => void action.run(() => api(`/admin/applications/${id}/status`, { status: e.target.value })).then(reload)}
            >
              {options(applicationStatuses)}
            </Select>
          </Panel>
          <Panel title="History">
            <ol aria-label="Status history" className="space-y-2 text-sm">
              {a.application_history.map((h: any) => (
                <li key={h.created_at}>
                  <p className="font-bold">{statusName(h.to_status)}</p>
                  <p className="text-muted">{h.profiles?.full_name ?? 'Website'}, {moment(h.created_at)}</p>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  )
}
