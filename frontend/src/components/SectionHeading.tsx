import type { ReactNode } from 'react'

interface Props {
  eyebrow: string
  title: string
  children?: ReactNode
  demo?: ReactNode
  dark?: boolean
}

export function SectionHeading({ eyebrow, title, children, demo, dark }: Props) {
  return (
    <div className="mb-10 max-w-2xl">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="sticker bg-coral">{eyebrow}</span>
        {demo}
      </div>
      <h2 className="section-title">{title}</h2>
      {children && <p className={`lead mt-3 ${dark ? 'text-inverse/80' : 'text-muted'}`}>{children}</p>}
    </div>
  )
}
