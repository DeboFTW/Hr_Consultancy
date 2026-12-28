import { useEffect } from 'react'
import { useContent } from './content'

export function usePageTitle(title?: string, description?: string) {
  const { companyName } = useContent().settings
  useEffect(() => {
    document.title = title ? `${title} | ${companyName}` : companyName
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description, companyName])
}
