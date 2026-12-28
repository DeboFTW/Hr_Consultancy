import { askAgain } from '../services/analytics'
import { Mail, MapPin, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import logoDark from '../assets/logo-dark.svg'
import { DemoTag } from '../components/DemoTag'
import { SocialLinks } from '../components/SocialLinks'
import { pageLinks, serviceLinks } from '../data/site'
import { useContent } from '../hooks/content'
import type { LinkItem } from '../types'

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 text-base font-bold text-lavender">{title}</h2>
      {children}
    </div>
  )
}

const list = (links: LinkItem[]) => (
  <ul>
    {links.map((l) => (
      <li key={l.to}>
        <Link to={l.to} className="inline-block py-1 text-inverse/85 hover:text-inverse hover:underline">
          {l.label}
        </Link>
      </li>
    ))}
  </ul>
)

export function Footer() {
  const { settings, analyticsId } = useContent()
  const { email, phone, address } = settings
  return (
    <footer className="on-dark grid-texture bg-charcoal text-inverse">
      <div className="container-page section grid gap-10 sm:grid-cols-2 lg:grid-cols-[5fr_3fr_3fr_4fr]">
        <div>
          <img src={settings.logoDarkUrl || logoDark} alt={settings.companyName} width="220" height="80" className="h-20 w-auto max-w-full object-contain object-left" />
          <p className="mt-4 max-w-xs text-inverse/85">{settings.intro}</p>
          <SocialLinks className="mt-4 -ml-2" />
        </div>
        <Column title="Services">{list(serviceLinks)}</Column>
        <Column title="Pages">{list(pageLinks)}</Column>
        {(email || phone || address) && (
          <Column title="Contact">
            <ul className="space-y-2 text-inverse/85">
              {email && (
                <li className="flex gap-2">
                  <Mail className="mt-1 size-4 shrink-0" aria-hidden="true" />
                  <a href={`mailto:${email}`} className="break-all hover:underline">{email}</a>
                </li>
              )}
              {phone && (
                <li className="flex gap-2">
                  <Phone className="mt-1 size-4 shrink-0" aria-hidden="true" />
                  <a href={`tel:${phone.replace(/\s/g, '')}`} className="hover:underline">{phone}</a>
                </li>
              )}
              {address && (
                <li className="flex gap-2">
                  <MapPin className="mt-1 size-4 shrink-0" aria-hidden="true" />
                  {address}
                </li>
              )}
            </ul>
            <DemoTag className="mt-4" />
          </Column>
        )}
      </div>
      <div className="border-t border-inverse/20">
        <div className="container-page flex flex-wrap justify-between gap-3 py-5 text-sm text-inverse/80">
          <p>© {new Date().getFullYear()} {settings.companyName}</p>
          {settings.developerCredit && <p>{settings.developerCredit}</p>}
          <p className="flex gap-4">
            <Link to="/privacy-policy" className="hover:underline">Privacy Policy</Link>
            <Link to="/terms" className="hover:underline">Terms</Link>
            {analyticsId && <button type="button" className="hover:underline" onClick={askAgain}>Cookie settings</button>}
          </p>
        </div>
      </div>
    </footer>
  )
}
