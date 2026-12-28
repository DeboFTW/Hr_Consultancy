import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { enquiryKinds, enquiryStatuses } from '../../../../shared/admin'
import { Field, FormMessage, Select } from '../../components/form/Fields'
import { api } from '../../services/api'
import { day, moment, useAction, useLoad, type Page } from '../data'
import { Badge, ErrorBox, Facts, Filters, Heading, Loading, options, Pager, Panel, Table } from '../ui'

const kindName = (k: string) => enquiryKinds[k as keyof typeof enquiryKinds]
const statusName = (s: string) => enquiryStatuses[s as keyof typeof enquiryStatuses]

export function Enquiries() {
  const [params] = useSearchParams()
  const { data, error, reload } = useLoad<Page<any>>(`/admin/enquiries?${params}`)
  return (
    <>
      <Heading title="Enquiries" />
      <Filters>
        {(value) => (
          <>
            <Field label="Name" name="q" defaultValue={value('q')} />
            <Select label="Type" name="kind" defaultValue={value('kind')}>
              <option value="">Any type</option>
              {options(enquiryKinds)}
            </Select>
            <Select label="Status" name="status" defaultValue={value('status')}>
              <option value="">Any status</option>
              {options(enquiryStatuses)}
            </Select>
          </>
        )}
      </Filters>
      <ErrorBox message={error} onRetry={reload} />
      {!data && !error && <Loading />}
      {data && (
        <Panel>
          <Table<any>
            label="Enquiries"
            empty="No enquiries match."
            rows={data.items}
            rowKey={(r) => r.id}
            columns={[
              { label: 'Name', cell: (r) => <><Link className="font-bold underline" to={`/admin/enquiries/${r.kind}/${r.id}`}>{r.name}</Link><div className="text-sm text-muted">{r.company_name ?? r.email}</div></> },
              { label: 'Type', cell: (r) => kindName(r.kind) },
              { label: 'Subject', cell: (r) => r.subject },
              { label: 'Status', cell: (r) => <Badge tone={r.status === 'new' ? 'bg-coral' : 'bg-lavender'}>{statusName(r.status)}</Badge> },
              { label: 'Received', cell: (r) => day(r.created_at) },
            ]}
          />
          <Pager data={data} />
        </Panel>
      )}
    </>
  )
}

export function Enquiry() {
  const { kind = '', id = '' } = useParams()
  const path = `/admin/enquiries/${kind}/${id}`
  const { data, error, reload } = useLoad<{ enquiry: any }>(path)
  const action = useAction()
  const navigate = useNavigate()
  if (!data) return <><Heading title="Enquiry" /><ErrorBox message={error} onRetry={reload} />{!error && <Loading />}</>
  const e = data.enquiry

  const remove = () => {
    if (!window.confirm('Permanently delete this enquiry? This cannot be undone.')) return
    void action.run(async () => {
      await api(path, undefined, 'DELETE')
      navigate('/admin/enquiries', { replace: true })
    })
  }
  const employer: [string, string][] = e.company_name
    ? [['Company', e.company_name], ['Designation', e.designation], ['Industry', e.industries?.name], ['Job location', e.location], ['Roles needed', e.roles_needed], ['Positions', e.positions], ['Experience level', e.experience_level], ['Timeline', e.timeline]]
    : []

  return (
    <>
      <Heading title={`${kindName(kind)} enquiry ${e.reference}`} />
      <div className="mb-4"><FormMessage kind="error">{action.error}</FormMessage></div>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Panel title={e.name}>
          <Facts
            items={[
              ['Email', <a className="underline" href={`mailto:${e.email}`}>{e.email}</a>],
              ...(e.phone ? ([['Phone', <a className="underline" href={`tel:${e.phone}`}>{e.phone}</a>]] as [string, React.ReactNode][]) : []),
              ...(e.services ? ([['Service', e.services.title]] as [string, string][]) : []),
              ['Subject', e.subject],
              ...employer,
              ['Message', e.message],
              ['Received', moment(e.created_at)],
            ]}
          />
        </Panel>
        <Panel title="Handling">
          <Select label="Status" name="status" value={e.status} disabled={action.busy} onChange={(ev) => void action.run(() => api(`${path}/status`, { status: ev.target.value })).then(reload)}>
            {options(enquiryStatuses)}
          </Select>
          <button type="button" className="btn mt-4 bg-coral" onClick={remove}>Delete permanently</button>
        </Panel>
      </div>
    </>
  )
}
