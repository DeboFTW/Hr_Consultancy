import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { NavLink } from 'react-router-dom'
import logoIcon from '../assets/logo-icon.svg'
import { ButtonLink } from '../components/ButtonLink'
import { SocialLinks } from '../components/SocialLinks'
import { serviceLinks } from '../data/site'
import type { LinkItem } from '../types'

export function MobileDrawer({ links, onClose }: { links: LinkItem[]; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.querySelector('button')?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab' || !panel.current) return
      const items = panel.current.querySelectorAll<HTMLElement>('a[href], button')
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    // Close if the window grows to the desktop layout.
    const desktop = window.matchMedia?.('(min-width: 64rem)')
    const onResize = () => desktop?.matches && onClose()

    document.addEventListener('keydown', onKey)
    desktop?.addEventListener('change', onResize)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', onKey)
      desktop?.removeEventListener('change', onResize)
      opener?.focus()
    }
  }, [onClose])

  const item = 'block rounded-lg px-3 py-2.5 font-semibold hover:bg-lavender aria-[current=page]:bg-lavender'

  return createPortal(
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-charcoal/60" onClick={onClose} />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-y-0 right-0 w-[min(20rem,90vw)] overflow-y-auto border-l-2 border-ink bg-paper p-4"
      >
        <div className="mb-4 flex items-center justify-between">
          <img src={logoIcon} alt="" className="size-11" />
          <button type="button" className="btn btn-light btn-icon" onClick={onClose} aria-label="Close menu">
            <X aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Mobile">
          <ul>
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.to === '/'} className={item} onClick={onClose}>
                  {l.label}
                </NavLink>
                {l.to === '/services' && (
                  <ul className="ml-3 border-l-2 border-ink pl-2">
                    {serviceLinks.map((s) => (
                      <li key={s.to}>
                        <NavLink to={s.to} className={`${item} !py-2 !font-medium`} onClick={onClose}>
                          {s.label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-5 grid gap-3" onClick={onClose}>
          <ButtonLink to="/submit-cv">Submit CV</ButtonLink>
          <ButtonLink to="/hire-talent" variant="secondary">
            Hire Talent
          </ButtonLink>
        </div>
        <SocialLinks className="mt-5" />
      </motion.div>
    </div>,
    document.body,
  )
}
