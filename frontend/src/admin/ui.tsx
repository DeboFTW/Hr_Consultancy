import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Page } from './data'

export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  usePageTitle(`${title} - Admin`)
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl font-extrabold break-words">{title}</h1>
      {children}
    </div>
  )
}

export function Panel({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="card min-w-0 bg-inverse p-4 sm:p-5">
      {(title || actions) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="text-xl font-bold">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}

export function ErrorBox({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  if (!message) return null
  return (
    <div role="alert" className="card bg-coral p-4">
      <p className="font-semibold">{message}</p>
      {onRetry && <button type="button" className="btn btn-light mt-3" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function Loading() {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">Loading</span>
      {[1, 2, 3].map((n) => <div key={n} className="card h-14 animate-pulse bg-inverse" />)}
    </div>
  )
}

export function Badge({ children, tone = 'bg-lavender' }: { children: ReactNode; tone?: string }) {
  return <span className={`sticker ${tone}`}>{children}</span>
}

export interface Column<T> {
  label: string
  cell: (row: T) => ReactNode
}

export function Table<T>({ columns, rows, rowKey, empty, label }: { columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string; empty: string; label: string }) {
  if (!rows.length) return <p className="py-4 text-muted">{empty}</p>
  return (
    // The roles keep table meaning when small screens restyle the rows as cards.
    <table role="table" aria-label={label} className="data-table">
      <thead role="rowgroup">
        <tr role="row">{columns.map((c) => <th key={c.label} role="columnheader" scope="col">{c.label}</th>)}</tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((row) => (
          <tr key={rowKey(row)} role="row">
            {columns.map((c) => <td key={c.label} role="cell" data-label={c.label}><div className="min-w-0">{c.cell(row)}</div></td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function Pager({ data }: { data: Page<unknown> }) {
  const [params] = useSearchParams()
  const pages = Math.max(1, Math.ceil(data.total / data.perPage))
  const to = (page: number) => {
    const next = new URLSearchParams(params)
    next.set('page', String(page))
    return `?${next}`
  }
  return (
    <nav aria-label="Pages" className="mt-4 flex flex-wrap items-center gap-3">
      <span className="font-bold">{data.total} total</span>
      {pages > 1 && <span>Page {data.page} of {pages}</span>}
      {data.page > 1 && <Link className="btn btn-light" to={to(data.page - 1)}>Previous</Link>}
      {data.page < pages && <Link className="btn btn-light" to={to(data.page + 1)}>Next</Link>}
    </nav>
  )
}

/** Filters that live in the URL, so a filtered list can be reloaded and shared. */
export function Filters({ children }: { children: (value: (name: string) => string) => ReactNode }) {
  const [params, setParams] = useSearchParams()
  // Small screens open the filters on request, so results are not pushed out of sight.
  const [open, setOpen] = useState(false)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = new URLSearchParams()
    for (const [name, entry] of new FormData(event.currentTarget)) {
      if (String(entry).trim()) next.set(name, String(entry).trim())
    }
    setParams(next)
  }
  return (
    <>
      <button type="button" className="btn btn-light mb-4 md:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Hide filters' : params.size ? 'Filters (on)' : 'Filters'}
      </button>
      <form key={params.toString()} onSubmit={submit} role="search" className={`card mb-5 gap-3 bg-inverse p-4 sm:grid-cols-2 md:grid lg:grid-cols-4 ${open ? 'grid' : 'hidden'}`}>
        {children((name) => params.get(name) ?? '')}
        <div className="flex items-end gap-4">
          <button type="submit" className="btn btn-primary">Search</button>
          {params.size > 0 && <Link to="?" className="py-2 font-semibold underline">Clear</Link>}
        </div>
      </form>
    </>
  )
}

export const options = (map: Record<string, string>) =>
  Object.entries(map).map(([value, label]) => <option key={value} value={value}>{label}</option>)

export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="label text-muted">{label}</dt>
          <dd className="break-words whitespace-pre-line">{value || '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
