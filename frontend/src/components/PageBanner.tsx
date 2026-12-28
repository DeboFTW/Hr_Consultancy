import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { LinkItem } from '../types'
import { Wave } from './Wave'

interface Props {
  title: string
  crumbs?: LinkItem[]
  intro?: string
  children?: ReactNode
  art?: ReactNode
}

export function PageBanner({ title, crumbs = [], intro, children, art }: Props) {
  return (
    <div className="-mt-20 bg-lavender pt-20">
      <div className="container-page pt-8 pb-4 md:pt-12">
        <nav aria-label="Breadcrumb" className="label mb-4">
          <ol className="flex flex-wrap gap-x-2">
            {[{ label: 'Home', to: '/' }, ...crumbs].map((c) => (
              <li key={c.to} className="flex gap-2">
                <Link to={c.to} className="py-1 underline underline-offset-4">{c.label}</Link>
                <span aria-hidden="true">/</span>
              </li>
            ))}
            <li aria-current="page" className="py-1">{title}</li>
          </ol>
        </nav>
        <div className={art ? 'split' : ''}>
          <div>
            <h1 className="display text-[clamp(2rem,5.5vw,4.5rem)] leading-[1.05]">{title}</h1>
            {intro && <p className="lead mt-4 max-w-2xl">{intro}</p>}
            {children}
          </div>
          {art && <div className="mx-auto w-full max-w-sm">{art}</div>}
        </div>
      </div>
      <Wave />
    </div>
  )
}
