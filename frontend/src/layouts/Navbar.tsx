import { Menu } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '../assets/logo.svg'
import logoIcon from '../assets/logo-icon.svg'
import { ButtonLink } from '../components/ButtonLink'
import { useContent } from '../hooks/content'
import { MobileDrawer } from './MobileDrawer'
import { ServicesMenu } from './ServicesMenu'

const before = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
]
const after = [
  { label: 'Industries', to: '/industries' },
  { label: 'Jobs', to: '/jobs' },
  { label: 'Contact', to: '/contact' },
]
const mobileLinks = [...before, { label: 'Services', to: '/services' }, ...after]

export function Navbar() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const { pathname } = useLocation()
  const { companyName, logoUrl } = useContent().settings
  useEffect(close, [pathname, close])

  const link = (l: { label: string; to: string }) => (
    <li key={l.to}>
      <NavLink
        to={l.to}
        end={l.to === '/'}
        className="block rounded-lg px-3 py-2 font-semibold hover:bg-lavender aria-[current=page]:bg-lavender"
      >
        {l.label}
      </NavLink>
    </li>
  )

  return (
    <header className="sticky top-0 z-40 px-2 py-2 sm:px-4">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 border-2 border-ink bg-inverse px-3 shadow-[3px_3px_0_var(--border-ink)]">
        <Link to="/" aria-label={`${companyName} home`} className="shrink-0">
          {logoUrl ? (
            <img src={logoUrl} alt="" className="h-11 w-auto max-w-40 object-contain sm:h-12" />
          ) : (
            <>
              <img src={logo} alt="" width="132" height="48" className="hidden h-12 w-auto sm:block" />
              <img src={logoIcon} alt="" width="44" height="44" className="size-11 sm:hidden" />
            </>
          )}
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {before.map(link)}
            <ServicesMenu />
            {after.map(link)}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <ButtonLink to="/submit-cv">Submit CV</ButtonLink>
          <button
            type="button"
            className="btn btn-light btn-icon lg:!hidden"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu aria-hidden="true" />
          </button>
        </div>
      </div>
      {open && <MobileDrawer links={mobileLinks} onClose={close} />}
    </header>
  )
}
