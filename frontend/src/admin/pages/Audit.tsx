import { useSearchParams } from 'react-router-dom'
import { moment, useLoad, type Page } from '../data'
import { ErrorBox, Heading, Loading, Pager, Panel, Table } from '../ui'

export default function Audit() {
  const [params] = useSearchParams()
  const { data, error, reload } = useLoad<Page<any>>(`/admin/audit?${params}`)
  return (
    <>
      <Heading title="Audit log" />
      <ErrorBox message={error} onRetry={reload} />
      {!data && !error && <Loading />}
      {data && (
        <Panel>
          <Table<any>
            label="Audit log"
            empty="Nothing recorded yet."
            rows={data.items}
            rowKey={(r) => r.id}
            columns={[
              { label: 'When', cell: (r) => moment(r.created_at) },
              { label: 'Who', cell: (r) => r.profiles?.full_name ?? 'Former staff' },
              { label: 'Action', cell: (r) => r.action },
              { label: 'Record', cell: (r) => <span className="font-mono text-sm">{[r.entity, r.entity_id ?? r.meta.key].filter(Boolean).join(' ')}</span> },
            ]}
          />
          <Pager data={data} />
        </Panel>
      )}
    </>
  )
}
