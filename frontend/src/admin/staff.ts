import { createContext, useContext } from 'react'
import { can, type Permission, type Role } from '../../../shared/admin'

export interface Staff {
  id: string
  name: string
  email: string
  roles: Role[]
}

export const StaffContext = createContext<Staff>({ id: '', name: '', email: '', roles: [] })

export const useStaff = () => useContext(StaffContext)
/** Hides what a role cannot use. The API checks every request again. */
export function useCan() {
  const { roles } = useStaff()
  return (permission: Permission) => can(roles, permission)
}
