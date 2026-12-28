import { useState, type FormEvent } from 'react'
import { Checkbox, Field, FormMessage, Select, TextArea } from '../components/form/Fields'
import { api } from '../services/api'
import { useAction } from './data'

export interface FieldDef {
  key: string
  label: string
  /** "lines" is a list typed one per line; "rows" a repeatable group; "checks" a set of tick boxes. */
  type?: 'text' | 'email' | 'url' | 'number' | 'date' | 'time' | 'textarea' | 'lines' | 'checkbox' | 'select' | 'checks' | 'rows' | 'image'
  choices?: [value: string, label: string][]
  fields?: FieldDef[]
  hint?: string
  wide?: boolean
}

type Values = Record<string, any>

/** From stored values to what the boxes hold. */
function toForm(fields: FieldDef[], values: Values): Values {
  return Object.fromEntries(
    fields.map(({ key, type = 'text', fields: sub }) => {
      const v = values[key]
      if (type === 'lines') return [key, (v ?? []).join('\n')]
      if (type === 'checkbox') return [key, !!v]
      if (type === 'checks') return [key, v ?? []]
      if (type === 'rows') return [key, (v ?? []).map((row: Values) => toForm(sub!, row))]
      return [key, v == null ? '' : String(v)]
    }),
  )
}

/** And back. An empty number or date means "not given". */
function fromForm(fields: FieldDef[], form: Values): Values {
  return Object.fromEntries(
    fields.map(({ key, type = 'text', fields: sub }) => {
      const v = form[key]
      if (type === 'lines') return [key, String(v).split('\n').map((l) => l.trim()).filter(Boolean)]
      if (type === 'number') return [key, v.trim() === '' ? null : Number(v)]
      if (type === 'date') return [key, v || null]
      if (type === 'rows') return [key, v.map((row: Values) => fromForm(sub!, row))]
      return [key, v]
    }),
  )
}

async function uploadImage(file: File): Promise<string> {
  const { uploadUrl, publicUrl } = await api<{ uploadUrl: string; publicUrl: string }>('/admin/images', { type: file.type, size: file.size })
  const put = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file }).catch(() => null)
  if (!put?.ok) throw new Error('The image did not upload. Try again.')
  return publicUrl
}

function ImageInput({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (url: string) => void }) {
  const { busy, error, run } = useAction()
  return (
    <div className="space-y-2">
      <Field
        label={label}
        name={id}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hint={busy ? 'Uploading…' : 'PNG, JPG or WebP, up to 1 MB. Save the form to use it.'}
        error={error || undefined}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void run(async () => onChange(await uploadImage(file)))
        }}
      />
      {value && (
        <div className="flex items-center gap-4">
          <img src={value} alt="Current image" className="h-12 max-w-40 rounded border-2 border-ink bg-inverse object-contain" />
          <button type="button" className="font-semibold underline" onClick={() => onChange('')}>Remove image</button>
        </div>
      )}
    </div>
  )
}

function Inputs({ fields, form, set, prefix }: { fields: FieldDef[]; form: Values; set: (key: string, value: unknown) => void; prefix: string }) {
  return (
    <>
      {fields.map((def) => {
        const { key, label, type = 'text', hint, choices = [] } = def
        const name = `${prefix}${key}`
        const value = form[key]
        const wide = def.wide ?? ['textarea', 'lines', 'rows', 'checks'].includes(type)
        const input = () => {
          if (type === 'textarea' || type === 'lines') {
            return <TextArea label={label} name={name} hint={hint ?? (type === 'lines' ? 'One per line.' : undefined)} rows={4} value={value} onChange={(e) => set(key, e.target.value)} />
          }
          if (type === 'checkbox') return <Checkbox label={label} name={name} checked={value} onChange={(e) => set(key, e.target.checked)} />
          if (type === 'select') {
            return (
              <Select label={label} name={name} hint={hint} value={value} onChange={(e) => set(key, e.target.value)}>
                {choices.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
              </Select>
            )
          }
          if (type === 'image') return <ImageInput id={name} label={label} value={value} onChange={(url) => set(key, url)} />
          if (type === 'checks') {
            return (
              <fieldset>
                <legend className="label mb-1">{label}</legend>
                {!choices.length && <p className="text-muted">{hint}</p>}
                <div className="grid gap-x-4 sm:grid-cols-2">
                  {choices.map(([v, text]) => (
                    <Checkbox
                      key={v}
                      label={text}
                      name={`${name}-${v}`}
                      checked={value.includes(v)}
                      onChange={(e) => set(key, e.target.checked ? [...value, v] : value.filter((x: string) => x !== v))}
                    />
                  ))}
                </div>
              </fieldset>
            )
          }
          if (type === 'rows') {
            const rows: Values[] = value
            return (
              <fieldset className="space-y-3">
                <legend className="label mb-1">{label}</legend>
                {rows.map((row, i) => (
                  <div key={i} role="group" aria-label={`${label} ${i + 1}`} className="grid gap-3 rounded-lg border-2 border-ink p-3 sm:grid-cols-2">
                    <Inputs fields={def.fields!} form={row} prefix={`${name}-${i}-`} set={(k, v) => set(key, rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)))} />
                    <button type="button" className="justify-self-start font-semibold underline sm:col-span-2" onClick={() => set(key, rows.filter((_, j) => j !== i))}>
                      Remove {i + 1}
                    </button>
                  </div>
                ))}
                <button type="button" className="btn btn-light" onClick={() => set(key, [...rows, toForm(def.fields!, {})])}>Add to {label.toLowerCase()}</button>
              </fieldset>
            )
          }
          return <Field label={label} name={name} type={type === 'number' ? 'text' : type} inputMode={type === 'number' ? 'decimal' : undefined} hint={hint} value={value} onChange={(e) => set(key, e.target.value)} />
        }
        return <div key={key} className={wide ? 'min-w-0 sm:col-span-2' : 'min-w-0'}>{input()}</div>
      })}
    </>
  )
}

interface Props {
  label: string
  fields: FieldDef[]
  values?: Values
  submit?: string
  onSubmit: (values: any) => Promise<unknown>
  onCancel?: () => void
}

/** A form described by a list of fields. The server validates; its message is shown here. */
export function FieldForm({ label, fields, values = {}, submit = 'Save', onSubmit, onCancel }: Props) {
  const [form, setForm] = useState(() => toForm(fields, values))
  const [saved, setSaved] = useState(false)
  const { busy, error, run } = useAction()
  const set = (key: string, value: unknown) => {
    setSaved(false)
    setForm((f) => ({ ...f, [key]: value }))
  }
  async function send(event: FormEvent) {
    event.preventDefault()
    setSaved(false)
    setSaved(await run(() => onSubmit(fromForm(fields, form))))
  }
  return (
    <form aria-label={label} onSubmit={send} noValidate className="grid gap-4 sm:grid-cols-2">
      <Inputs fields={fields} form={form} set={set} prefix={`${label.replace(/\W+/g, '-')}-`} />
      <div className="grid gap-3 sm:col-span-2">
        <FormMessage kind="error">{error}</FormMessage>
        <FormMessage kind="success">{saved && 'Saved.'}</FormMessage>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : submit}</button>
          {onCancel && <button type="button" className="btn btn-light" onClick={onCancel}>Cancel</button>}
        </div>
      </div>
    </form>
  )
}
