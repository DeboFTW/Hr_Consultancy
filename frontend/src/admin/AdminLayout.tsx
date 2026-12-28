import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { can, roleNames, type Permission } from '../../../shared/admin'
import logoIcon from '../assets/logo-icon.svg'
import { Loader } from '../components/Loader'
import { api, RequestError } from '../services/api'
import { StaffContext, type Staff } from './staff'

const links: [label: string, to: string, needs: Permission][] = [
  ['Overview', '/admin', 'candidates.manage'],
  ['Candidates', '/admin/candidates', 'candidates.manage'],
  ['Applications', '/admin/applications', 'candidates.manage'],
  ['Jobs', '/admin/jobs', 'jobs.assigned'],
  ['Enquiries', '/admin/enquiries', 'enquiries.manage'],
  ['Content', '/admin/content', 'content.manage'],
  ['Settings', '/admin/settings', 'settings.manage'],
  ['Users', '/admin/users', 'users.manage'],
  ['Audit log', '/admin/audit', 'users.manage'],
]

/** Protected shell. The API enforces access on its own. */
export default function AdminLayout() {
  const navigate = useNavigate()
  const [staff, setStaff] = useState<Staff>()
  const [failure, setFailure] = useState<RequestError>()
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    setMenu(false)
  }, [pathname])

  useEffect(() => {
    api<{ staff: Staff }>('/auth/me').then((r) => setStaff(r.staff), setFailure)
  }, [])

  if (failure?.status === 401) return <Navigate to="/admin/login" replace />
  if (failure) {
    return (
      <main className="container-page section">
        <p role="alert" className="card bg-coral p-6 font-semibold">{failure.message}</p>
      </main>
    )
  }
  if (!staff) return <Loader />

  const logout = () => api('/auth/logout', {}).then(() => navigate('/admin/login', { replace: true }), setFailure)

  return (
    <StaffContext.Provider value={staff}>
      <header className="border-b-2 border-ink bg-inverse">
        <div className="container-page flex min-h-16 flex-wrap items-center justify-between gap-3 py-2">
          <Link to="/" aria-label="Open the website">
            <img src={logoIcon} alt="" className="size-11" />
          </Link>
          <div className="flex min-w-0 flex-wrap items-center justify-end gap-3">
            <p className="text-right text-sm">
              <strong className="block">{staff.name}</strong>
              <span className="text-muted">{staff.roles.map((r) => roleNames[r]).join(', ')}</span>
            </p>
            <button type="button" className="btn btn-light lg:hidden" aria-expanded={menu} aria-controls="admin-nav" onClick={() => setMenu(!menu)}>Menu</button>
            <button type="button" className="btn btn-dark" onClick={logout}>Sign out</button>
          </div>
        </div>
        <nav id="admin-nav" aria-label="Admin" className={`container-page flex-wrap gap-1 py-2 lg:flex ${menu ? 'flex' : 'hidden'}`}>
          {links.filter(([, , needs]) => can(staff.roles, needs)).map(([label, to]) => (
            <NavLink key={to} to={to} end={to === '/admin'} className="rounded-lg px-3 py-2 font-semibold hover:bg-lavender aria-[current=page]:bg-lavender">
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="container-page py-8">
        <Outlet />
      </main>
    </StaffContext.Provider>
  )
}
