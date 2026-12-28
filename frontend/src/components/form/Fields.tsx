import type { InputHTMLAttributes, ReactNode, Ref, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

const control = 'min-h-11 w-full rounded-lg border-2 border-ink bg-inverse px-3 aria-[invalid=true]:border-[#a3200d]'

interface Common {
  label: string
  name: string
  error?: string
  hint?: string
}

function Wrap({ label, name, error, hint, children }: Common & { children: (a11y: object) => ReactNode }) {
  const id = `field-${name}`
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ')
  return (
    <div>
      <label htmlFor={id} className="label mb-1 block">{label}</label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': describedBy || undefined })}
      {hint && <p id={`${id}-hint`} className="mt-1 text-sm text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-[#a3200d]">{error}</p>}
    </div>
  )
}

export function Field({ label, error, hint, ...input }: Common & InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }) {
  return (
    <Wrap label={label} name={input.name} error={error} hint={hint}>
      {(a11y) => <input className={control} {...a11y} {...input} />}
    </Wrap>
  )
}

export function TextArea({ label, error, hint, ...input }: Common & TextareaHTMLAttributes<HTMLTextAreaElement> & { ref?: Ref<HTMLTextAreaElement> }) {
  return (
    <Wrap label={label} name={input.name} error={error} hint={hint}>
      {(a11y) => <textarea rows={5} className={`${control} py-2`} {...a11y} {...input} />}
    </Wrap>
  )
}

export function Select({ label, error, hint, children, ...input }: Common & SelectHTMLAttributes<HTMLSelectElement> & { ref?: Ref<HTMLSelectElement> }) {
  return (
    <Wrap label={label} name={input.name} error={error} hint={hint}>
      {(a11y) => (
        <select className={control} {...a11y} {...input}>
          {children}
        </select>
      )}
    </Wrap>
  )
}

export function Checkbox({ label, error, ...input }: Omit<Common, 'label'> & { label: ReactNode } & InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }) {
  const id = `field-${input.name}`
  return (
    <div>
      <label className="flex cursor-pointer gap-3 py-1">
        <input id={id} type="checkbox" className="mt-1 size-5 shrink-0 accent-[var(--border-ink)]" aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...input} />
        <span>{label}</span>
      </label>
      {error && <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-[#a3200d]">{error}</p>}
    </div>
  )
}

export function FormMessage({ kind, children }: { kind: 'error' | 'success'; children?: ReactNode }) {
  if (!children) return null
  return (
    <p role={kind === 'error' ? 'alert' : 'status'} className={`rounded-lg border-2 border-ink p-3 font-semibold ${kind === 'error' ? 'bg-coral' : 'bg-mint'}`}>
      {children}
    </p>
  )
}
