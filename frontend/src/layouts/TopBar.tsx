import { Mail, Phone } from 'lucide-react'
import { DemoTag } from '../components/DemoTag'
import { SocialLinks } from '../components/SocialLinks'
import { useContent } from '../hooks/content'

export function TopBar() {
  const { email, phone, social } = useContent().settings
  if (!email && !phone && !Object.values(social).some(Boolean)) return null
  return (
    <aside aria-label="Contact details" className="on-dark bg-charcoal text-inverse">
      <div className="container-page flex min-h-11 flex-wrap items-center justify-between gap-x-4 text-sm">
        <div className="flex flex-wrap items-center gap-x-5">
          {email && (
            <a href={`mailto:${email}`} className="flex items-center gap-2 py-2 hover:underline">
              <Mail className="size-4" aria-hidden="true" /> {email}
            </a>
          )}
          {phone && (
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="flex items-center gap-2 py-2 hover:underline">
              <Phone className="size-4" aria-hidden="true" /> {phone}
            </a>
          )}
          <DemoTag className="hidden !py-0 md:inline-flex" />
        </div>
        <SocialLinks className="hidden sm:flex" />
      </div>
    </aside>
  )
}
