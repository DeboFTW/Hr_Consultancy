import { useState, type FormEvent } from 'react'
import { FormMessage, TextArea } from '../../components/form/Fields'
import { api } from '../../services/api'
import { moment, useAction } from '../data'
import { Panel } from '../ui'

export function Notes({ notes, path, onSaved }: { notes: any[]; path: string; onSaved: () => void }) {
  const [body, setBody] = useState('')
  const { busy, error, run } = useAction()
  async function add(event: FormEvent) {
    event.preventDefault()
    if (await run(() => api(path, { body }))) {
      setBody('')
      onSaved()
    }
  }
  return (
    <Panel title="Internal notes">
      <form onSubmit={add} className="grid gap-3">
        <TextArea label="New note" name="note" rows={3} value={body} onChange={(e) => setBody(e.target.value)} />
        <FormMessage kind="error">{error}</FormMessage>
        <button type="submit" className="btn btn-secondary justify-self-start" disabled={busy}>Add note</button>
      </form>
      <ul className="mt-4 space-y-3">
        {notes.map((n) => (
          <li key={n.id} className="rounded-lg border-2 border-ink p-3">
            <p className="break-words whitespace-pre-line">{n.body}</p>
            <p className="mt-1 text-sm text-muted">{n.profiles?.full_name ?? 'Former staff'}, {moment(n.created_at)}</p>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
