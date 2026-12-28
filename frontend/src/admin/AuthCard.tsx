import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import logo from '../assets/logo.svg'

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-lavender px-4 py-10">
      <div className="card w-full max-w-md bg-inverse p-6 sm:p-8">
        <Link to="/" aria-label="Back to the website">
          <img src={logo} alt="" width="154" height="56" className="h-14 w-auto" />
        </Link>
        <h1 className="mt-6 mb-5 text-2xl font-extrabold">{title}</h1>
        {children}
      </div>
    </main>
  )
}
