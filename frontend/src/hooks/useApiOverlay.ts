import { useEffect, useState } from 'react'
import { showDemoByDefault } from '../data/content'
import { api } from '../services/api'

/** Shows the built-in copy at once, then the edited version from the API when it arrives. */
export function useApiOverlay<T>(path: string, fallback: T | undefined, map: (data: any) => Partial<T>): T | undefined {
  const [loaded, setLoaded] = useState<{ path: string; data: Partial<T> }>()
  useEffect(() => {
    if (showDemoByDefault) return
    let cancelled = false
    api(path).then((data) => !cancelled && setLoaded({ path, data: map(data) }), () => {})
    return () => {
      cancelled = true
    }
  }, [path]) // eslint-disable-line -- map is stable per page
  if (!fallback) return undefined
  return loaded?.path === path ? { ...fallback, ...loaded.data } : fallback
}
