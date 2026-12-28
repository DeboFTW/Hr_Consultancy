import { Link } from 'react-router-dom'
import { applicationStatuses, enquiryKinds, enquiryStatuses } from '../../../../shared/admin'
import { day, useLoad } from '../data'
import { useCan } from '../staff'
import { Badge, ErrorBox, Heading, Loading, Panel, Table } from '../ui'

export default function Overview() {
  const { data, error, reload } = useLoad<any>('/admin/overview')
  const can = useCan()
  if (!data) return <>{<Heading title="Overview" />}<ErrorBox message={error} onRetry={reload} />{!error && <Loading />}</>

  const tiles: [string, number, string][] = [
    ['Candidates', data.candidates, '/admin/candidates'],
    [can('jobs.manage') ? 'Jobs' : 'Assigned jobs', data.jobs.total, '/admin/jobs'],
    ['Open jobs', data.jobs.open, '/admin/jobs?status=published'],
    ['Applications', data.applications.total, '/admin/applications'],
    ['Pending applications', data.applications.pending, '/admin/applications'],
    ...(data.enquiries ? ([['Enquiries', data.enquiries.total, '/admin/enquiries'], ['New enquiries', data.enquiries.new, '/admin/enquiries?status=new']] as [string, number, string][]) : []),
  ]
  const most = Math.max(1, ...Object.values<number>(data.applications.byStatus))

  return (
    <>
      <Heading title="Overview" />
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map(([label, value, to]) => (
          <li key={label}>
            <Link to={to} className="card card-hover block h-full bg-inverse p-4">
              <span className="block text-4xl font-extrabold">{value}</span>
              <span className="font-bold">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Applications by status">
          <dl className="space-y-2">
            {Object.entries(applicationStatuses).map(([key, label]) => (
              <div key={key} className="grid grid-cols-[10rem_1fr_3ch] items-center gap-2">
                <dt>{label}</dt>
                <dd aria-hidden="true">
                  <div className="h-4 rounded border-2 border-ink bg-lavender" style={{ width: `${(data.applications.byStatus[key] / most) * 100}%`, borderWidth: data.applications.byStatus[key] ? 2 : 0 }} />
                </dd>
                <dd className="text-right font-bold">{data.applications.byStatus[key]}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel title="Recent applications">
          <Table<any>
            label="Recent applications"
            empty="No applications yet."
            rows={data.applications.recent}
            rowKey={(r) => r.id}
            columns={[
              { label: 'Candidate', cell: (r) => <Link className="underline" to={`/admin/applications/${r.id}`}>{r.candidates.full_name}</Link> },
              { label: 'Status', cell: (r) => <Badge>{applicationStatuses[r.status as keyof typeof applicationStatuses]}</Badge> },
              { label: 'Received', cell: (r) => day(r.created_at) },
            ]}
          />
        </Panel>
        {data.enquiries && (
          <div className="lg:col-span-2">
            <Panel title="Recent enquiries">
              <Table<any>
                label="Recent enquiries"
                empty="No enquiries yet."
                rows={data.enquiries.recent}
                rowKey={(r) => r.id}
                columns={[
                  { label: 'Name', cell: (r) => <Link className="underline" to={`/admin/enquiries/${r.kind}/${r.id}`}>{r.name}</Link> },
                  { label: 'Type', cell: (r) => enquiryKinds[r.kind as keyof typeof enquiryKinds] },
                  { label: 'Status', cell: (r) => <Badge>{enquiryStatuses[r.status as keyof typeof enquiryStatuses]}</Badge> },
                  { label: 'Received', cell: (r) => day(r.created_at) },
                ]}
              />
            </Panel>
          </div>
        )}
      </div>
    </>
  )
}
