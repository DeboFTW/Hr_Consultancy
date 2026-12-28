import { api } from '../../services/api'
import { useLoad } from '../data'
import { FieldForm, type FieldDef } from '../FieldForm'
import { ErrorBox, Heading, Loading, Panel } from '../ui'

const socialKeys = ['facebook', 'instagram', 'linkedin', 'whatsapp'] as const

const groups: { title: string; fields: FieldDef[] }[] = [
  {
    title: 'Company',
    fields: [
      { key: 'company_name', label: 'Company name' },
      { key: 'founded_year', label: 'Year founded', type: 'number' },
      { key: 'intro', label: 'Short introduction', type: 'textarea' },
      { key: 'logo_url', label: 'Logo for light backgrounds', type: 'image' },
      { key: 'logo_dark_url', label: 'Logo for the dark footer', type: 'image' },
      { key: 'developer_credit', label: 'Developer credit in the footer' },
    ],
  },
  {
    title: 'Contacts and social links',
    fields: [
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'phone', label: 'Phone' },
      { key: 'address', label: 'Address', type: 'textarea' },
      { key: 'facebook', label: 'Facebook link', type: 'url' },
      { key: 'instagram', label: 'Instagram link', type: 'url' },
      { key: 'linkedin', label: 'LinkedIn link', type: 'url' },
      { key: 'whatsapp', label: 'WhatsApp link', type: 'url', hint: 'For example https://wa.me/919800000000' },
    ],
  },
  {
    title: 'Offices',
    fields: [
      {
        key: 'offices', label: 'Offices', type: 'rows',
        fields: [
          { key: 'name', label: 'Office name' },
          { key: 'phone', label: 'Office phone' },
          { key: 'email', label: 'Office email', type: 'email' },
          { key: 'mapQuery', label: 'Map search', hint: 'What to search on Google Maps. The first office is shown.' },
          { key: 'address', label: 'Office address', type: 'textarea' },
        ],
      },
    ],
  },
  {
    title: 'Email and analytics',
    fields: [
      { key: 'candidate_emails', label: 'Email candidates (turn on only after your sending domain is verified)', type: 'checkbox' },
      { key: 'ga_id', label: 'Google Analytics tracking ID', hint: 'Like G-XXXXXXXXXX. Visitors are asked before it loads.' },
    ],
  },
  {
    title: 'Data and privacy',
    fields: [
      { key: 'resume_max_bytes', label: 'Largest resume file', type: 'select', choices: [1, 2, 3, 4, 5].map((n) => [String(n * 1_048_576), `${n} MB`]) },
      { key: 'retention_months', label: 'Review candidate records after (months)', type: 'number' },
      { key: 'is_demo', label: 'Label the website as demo data', type: 'checkbox' },
    ],
  },
]

export default function Settings() {
  const { data, error, reload } = useLoad<{ settings: Record<string, any> }>('/admin/settings')
  if (!data) return <><Heading title="Settings" /><ErrorBox message={error} onRetry={reload} />{!error && <Loading />}</>
  const stored = data.settings

  async function save(values: Record<string, any>) {
    const changes: Record<string, unknown> = { ...values }
    if ('facebook' in values) {
      for (const key of socialKeys) delete changes[key]
      changes.social = Object.fromEntries(socialKeys.map((k) => [k, values[k]]))
    }
    if ('resume_max_bytes' in values) changes.resume_max_bytes = Number(values.resume_max_bytes)
    for (const [key, value] of Object.entries(changes)) await api(`/admin/settings/${key}`, { value }, 'PUT')
    reload()
  }

  return (
    <>
      <Heading title="Settings" />
      <p className="mb-5">Leave a box empty to hide it on the website. Changes can take a minute to appear.</p>
      <div className="space-y-6">
        {groups.map((group) => (
          <Panel key={group.title} title={group.title}>
            <FieldForm label={group.title} fields={group.fields} values={{ ...stored, ...stored.social }} onSubmit={save} />
          </Panel>
        ))}
      </div>
    </>
  )
}
