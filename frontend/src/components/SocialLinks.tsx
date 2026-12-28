import { useContent } from '../hooks/content'

// Lucide ships no brand icons, so these are simple original glyphs.
const icons = {
  facebook: <path d="M14 22v-8h3l.5-4H14V8c0-1.2.4-2 2-2h2V2.3C17.500 2.2 16.4 2 15.2 2 12.400 2 10 3.700 10 7v3H7v4h3v8Z" fill="currentColor" />,
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
    </g>
  ),
  linkedin: <path d="M4 9h4v12H4zM6 3a2.2 2.2 0 1 1 0 4.400A2.200 2.200 0 0 1 6 3Zm4 6h3.800v1.700A4 4 0 0 1 17.500 9C20.500 9 21 11 21 13.800V21h-4v-6.400c0-1.500 0-3-1.700-3S14 13 14 14.500V21h-4Z" fill="currentColor" />,
  whatsapp: (
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M3 21l1.700-5A9 9 0 1 1 8 19.300Z" />
      <path d="M9 8c-1 3.500 3.500 8 7 7l.3-2-2.300-1-1 1.200c-1.300-.6-2.6-1.900-3.200-3.200L11 9l-1-2Z" />
    </g>
  ),
} as const

const names = { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', whatsapp: 'WhatsApp' }

export function SocialLinks({ className = '' }: { className?: string }) {
  const { social } = useContent().settings
  const keys = (Object.keys(icons) as (keyof typeof icons)[]).filter((k) => social[k])
  if (!keys.length) return null
  return (
    <ul className={`flex gap-1 ${className}`}>
      {keys.map((k) => (
        <li key={k}>
          <a
            href={social[k]}
            target="_blank"
            rel="noreferrer"
            aria-label={names[k]}
            className="grid size-9 place-items-center rounded-lg hover:bg-lavender hover:text-ink"
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              {icons[k]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  )
}
