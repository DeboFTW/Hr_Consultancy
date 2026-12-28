import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { pageMeta } from '../../../shared/seo'
import { useContent } from './content'

/** Public pages take their title from shared/seo.ts; pages with their own data pass it in. */
export function usePageTitle(title?: string, description?: string) {
  const { companyName } = useContent().settings
  const { pathname } = useLocation()
  const meta = pageMeta(pathname)
  const heading = title ?? meta?.title
  const summary = description ?? meta?.description
  useEffect(() => {
    document.title = heading ? `${heading} | ${companyName}` : companyName
    if (summary) document.querySelector('meta[name="description"]')?.setAttribute('content', summary)
  }, [heading, summary, companyName])
}
