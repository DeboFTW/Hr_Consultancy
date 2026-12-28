import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface Props {
  to: string
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'dark' | 'light'
  className?: string
}

export function ButtonLink({ to, children, variant = 'primary', className = '' }: Props) {
  return (
    <Link to={to} className={`btn btn-${variant} ${className}`}>
      {children}
    </Link>
  )
}
