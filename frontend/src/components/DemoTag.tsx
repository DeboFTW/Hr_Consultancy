import { useContent } from '../hooks/content'

export function DemoTag({ className = '' }: { className?: string }) {
  if (!useContent().isDemo) return null
  return <span className={`sticker bg-mint ${className}`}>Demo data</span>
}
