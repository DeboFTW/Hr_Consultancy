import { useEffect, useState, type ReactNode } from 'react'
import { getContent, showDemoByDefault } from '../data/content'
import { ContentContext } from '../hooks/content'
import type { SiteContent } from '../types'
import { api } from './api'

/** Lays API content over the built-in copy, keeping the copy wherever the API has nothing. */
export function mergeContent(base: SiteContent, data: SiteContent): SiteContent {
  const settings = Object.fromEntries(Object.entries(data.settings).filter(([, v]) => v !== null && v !== undefined))
  return {
    ...base,
    ...data,
    loading: false,
    settings: { ...base.settings, ...settings, foundedYear: data.settings.foundedYear },
    about: { ...base.about, ...data.about },
    offices: data.offices ?? base.offices,
    turnstileSiteKey: data.turnstileSiteKey ?? '',
    analyticsId: data.analyticsId ?? '',
    resumeMaxBytes: data.resumeMaxBytes ?? base.resumeMaxBytes,
    slides: data.slides.length ? data.slides : base.slides,
    services: data.services.length ? data.services : base.services,
    industries: data.industries.length ? data.industries : base.industries,
  }
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState(() => ({ ...getContent(showDemoByDefault), loading: !showDemoByDefault }))

  useEffect(() => {
    if (showDemoByDefault) return
    let cancelled = false
    api<SiteContent>('/public/home')
      .then((data) => !cancelled && setContent((c) => ({ ...mergeContent(c, data), loading: false })))
      .catch(() => !cancelled && setContent((c) => ({ ...c, loading: false })))
    return () => {
      cancelled = true
    }
  }, [])

  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>
}
