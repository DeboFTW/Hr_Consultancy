import { useState } from 'react'
import { NavLink, useParams } from 'react-router-dom'
import { FormMessage } from '../../components/form/Fields'
import { aboutPage } from '../../data/site'
import { api } from '../../services/api'
import { useAction, useLoad } from '../data'
import { FieldForm, type FieldDef } from '../FieldForm'
import { Badge, ErrorBox, Heading, Loading, Panel, Table } from '../ui'

interface Resource {
  label: string
  fields: FieldDef[]
  name: (row: any) => string
  /** Fixed pages can only be edited. */
  fixed?: boolean
  blank?: object
}

const sortField: FieldDef = { key: 'sort', label: 'Order', type: 'number', hint: 'Lower numbers come first.' }
const approved: FieldDef = { key: 'approved', label: 'Approved: show on the website', type: 'checkbox' }

const resources: Record<string, Resource> = {
  slides: {
    label: 'Hero slides',
    name: (r) => r.headline,
    blank: { art: 'talent', sort: 0, active: true },
    fields: [
      { key: 'headline', label: 'Headline', wide: true },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'art', label: 'Illustration', type: 'select', choices: [['talent', 'Talent'], ['team', 'Team'], ['career', 'Career']] },
      sortField,
      { key: 'active', label: 'Show this slide', type: 'checkbox' },
    ],
  },
  testimonials: {
    label: 'Testimonials',
    name: (r) => r.name,
    blank: { sort: 0 },
    fields: [
      { key: 'name', label: 'Name' },
      { key: 'designation', label: 'Designation' },
      { key: 'company', label: 'Company' },
      sortField,
      { key: 'body', label: 'Quote', type: 'textarea', hint: 'Only genuine words the person has agreed to.' },
      approved,
    ],
  },
  logos: {
    label: 'Client logos',
    name: (r) => r.name,
    blank: { sort: 0 },
    fields: [{ key: 'name', label: 'Client name' }, sortField, { key: 'image_url', label: 'Logo image', type: 'image' }, approved],
  },
  services: {
    label: 'Services',
    name: (r) => r.title,
    fixed: true,
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'description', label: 'Short description', type: 'textarea' },
      { key: 'intro', label: 'Page introduction', type: 'textarea' },
      { key: 'sections', label: 'Sections', type: 'rows', fields: [{ key: 'heading', label: 'Heading' }, { key: 'text', label: 'Text', type: 'textarea' }] },
      { key: 'benefits', label: 'Benefits', type: 'lines' },
      { key: 'process', label: 'Process steps', type: 'lines' },
    ],
  },
  industries: {
    label: 'Industries',
    name: (r) => r.name,
    fixed: true,
    fields: [
      { key: 'name', label: 'Name' },
      { key: 'overview', label: 'Overview', type: 'textarea' },
      { key: 'challenges', label: 'Hiring challenges', type: 'lines' },
      { key: 'positions', label: 'Common positions', type: 'lines' },
      { key: 'solutions', label: 'Recruitment solutions', type: 'lines' },
    ],
  },
}

const tabs: [string, string][] = [...Object.entries(resources).map(([k, r]): [string, string] => [k, r.label]), ['about', 'About page'], ['counters', 'Counters']]

export default function Content() {
  const { tab = 'slides' } = useParams()
  return (
    <>
      <Heading title="Website content" />
      <nav aria-label="Content sections" className="mb-5 flex flex-wrap gap-2">
        {tabs.map(([key, label]) => (
          <NavLink key={key} to={`/admin/content/${key}`} className={`btn btn-light ${key === tab ? '!bg-lavender' : ''}`} aria-current={key === tab ? 'page' : undefined}>
            {label}
          </NavLink>
        ))}
      </nav>
      {resources[tab] ? <List key={tab} name={tab} resource={resources[tab]} /> : <Setting key={tab} name={tab} />}
    </>
  )
}

// The service page text is stored together in "body".
const flatten = (row: any) => (row.body ? { ...row, ...row.body } : row)
function nest(name: string, values: any) {
  if (name !== 'services') return values
  const { intro, sections, benefits, process, ...rest } = values
  return { ...rest, body: { intro, sections, benefits, process } }
}

function List({ name, resource }: { name: string; resource: Resource }) {
  const { data, error, reload } = useLoad<{ items: any[] }>(`/admin/content/${name}`)
  const [editing, setEditing] = useState<any>()
  const action = useAction()

  async function save(values: any) {
    const body = nest(name, values)
    if ('sort' in body) body.sort ??= 0
    await api(`/admin/content/${name}${editing.id ? `/${editing.id}` : ''}`, body, editing.id ? 'PUT' : 'POST')
    setEditing(undefined)
    reload()
  }
  const remove = (row: any) =>
    window.confirm(`Delete "${resource.name(row)}"?`) &&
    void action.run(() => api(`/admin/content/${name}/${row.id}`, undefined, 'DELETE')).then(() => (setEditing(undefined), reload()))

  if (!data) return <><ErrorBox message={error} onRetry={reload} />{!error && <Loading />}</>
  return (
    <div className="space-y-5">
      <FormMessage kind="error">{action.error}</FormMessage>
      {editing && (
        <Panel title={editing.id ? `Edit: ${resource.name(editing)}` : 'New item'}>
          <FieldForm key={editing.id ?? 'new'} label="Content item" fields={resource.fields} values={flatten(editing)} onSubmit={save} onCancel={() => setEditing(undefined)} />
        </Panel>
      )}
      <Panel title={resource.label} actions={!resource.fixed && <button type="button" className="btn btn-primary" onClick={() => setEditing({ ...resource.blank })}>New</button>}>
        <Table<any>
          label={resource.label}
          empty="Nothing here yet, so this section is hidden on the website."
          rows={data.items}
          rowKey={(r) => r.id}
          columns={[
            { label: 'Name', cell: (r) => <span className="font-bold">{resource.name(r)}</span> },
            {
              label: 'State',
              cell: (r) => (
                <span className="flex flex-wrap gap-2">
                  {'approved' in r && <Badge tone={r.approved ? 'bg-mint' : 'bg-coral'}>{r.approved ? 'Approved' : 'Hidden'}</Badge>}
                  {'active' in r && <Badge tone={r.active ? 'bg-mint' : 'bg-coral'}>{r.active ? 'Shown' : 'Hidden'}</Badge>}
                  {r.is_demo && <Badge>Demo</Badge>}
                  {resource.fixed && <span>Page /{name}/{r.slug}</span>}
                </span>
              ),
            },
            {
              label: 'Actions',
              cell: (r) => (
                <span className="flex flex-wrap justify-end gap-4 md:justify-start">
                  <button type="button" className="py-1 font-semibold underline" onClick={() => (setEditing(r), window.scrollTo({ top: 0 }))}>
                    Edit<span className="sr-only"> {resource.name(r)}</span>
                  </button>
                  {!resource.fixed && (
                    <button type="button" className="py-1 font-semibold underline" onClick={() => remove(r)}>
                      Delete<span className="sr-only"> {resource.name(r)}</span>
                    </button>
                  )}
                </span>
              ),
            },
          ]}
        />
      </Panel>
    </div>
  )
}

const aboutFields: FieldDef[] = [
  { key: 'intro', label: 'Introduction', type: 'textarea' },
  { key: 'story', label: 'Our story', type: 'textarea' },
  { key: 'mission', label: 'Mission', type: 'textarea' },
  { key: 'vision', label: 'Vision', type: 'textarea' },
  { key: 'values', label: 'Core values', type: 'rows', fields: [{ key: 'name', label: 'Value' }, { key: 'detail', label: 'What it means', type: 'textarea' }] },
  { key: 'whyUs', label: 'Why choose us', type: 'lines' },
  { key: 'approach', label: 'Our approach', type: 'lines' },
]
const counterFields: FieldDef[] = [
  { key: 'counters', label: 'Counters', type: 'rows', fields: [{ key: 'label', label: 'Label' }, { key: 'value', label: 'Number', type: 'number' }] },
]

function Setting({ name }: { name: string }) {
  const { data, error, reload } = useLoad<{ settings: any }>('/admin/settings')
  if (name !== 'about' && name !== 'counters') return <p>There is no such section.</p>
  if (!data) return <><ErrorBox message={error} onRetry={reload} />{!error && <Loading />}</>
  const put = (value: unknown) => api(`/admin/settings/${name}`, { value }, 'PUT')

  if (name === 'counters') {
    return (
      <Panel title="Counters">
        <p className="mb-3">Real, checkable numbers only. With none, the section is hidden.</p>
        <FieldForm label="Counters" fields={counterFields} values={{ counters: data.settings.counters }} onSubmit={({ counters }) => put(counters)} />
      </Panel>
    )
  }
  // Until edited, the longer parts of the page use the built-in text.
  const about = { ...aboutPage, ...data.settings.about }
  return (
    <Panel title="About page">
      <FieldForm
        label="About page"
        fields={aboutFields}
        values={{ ...about, values: about.values.map((v: string) => ({ name: v, detail: about.valueDetails[v] ?? '' })) }}
        onSubmit={({ values, ...rest }) =>
          put({
            ...rest,
            values: values.map((v: any) => v.name).filter(Boolean),
            valueDetails: Object.fromEntries(values.filter((v: any) => v.name).map((v: any) => [v.name, v.detail])),
          })
        }
      />
    </Panel>
  )
}
