import { useEffect, useState } from 'react'
import { api } from '../services/api'

/** Loads a reply from the API, again whenever the path changes or "reload" is called. */
export function useLoad<T>(path: string) {
  const [state, setState] = useState<{ path: string; data?: T; error?: string }>()
  const [version, setVersion] = useState(0)
  useEffect(() => {
    let cancelled = false
    api<T>(path).then(
      (data) => !cancelled && setState({ path, data }),
      (error: Error) => !cancelled && setState({ path, error: error.message }),
    )
    return () => {
      cancelled = true
    }
  }, [path, version])
  // Old data stays on screen while the same path reloads.
  const current = state?.path === path ? state : undefined
  return { data: current?.data, error: current?.error, reload: () => setVersion((v) => v + 1) }
}

/** Runs a change, keeping the error for display. Ignores a second click while busy. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function run(change: () => Promise<unknown>) {
    if (busy) return false
    setBusy(true)
    setError('')
    try {
      await change()
      return true
    } catch (failure) {
      setError((failure as Error).message)
      return false
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, run }
}

export interface Page<T> {
  items: T[]
  total: number
  page: number
  perPage: number
}

export const day = (value: string) => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
export const moment = (value: string, timeZone?: string) =>
  new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone })
