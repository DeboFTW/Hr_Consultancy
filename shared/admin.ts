// Staff roles and the values the admin screens and API share.

export type Role = 'super_admin' | 'hr_admin' | 'recruiter'

export const roleNames: Record<Role, string> = { super_admin: 'Super Admin', hr_admin: 'HR Admin', recruiter: 'Recruiter' }

const all: Role[] = ['super_admin', 'hr_admin', 'recruiter']
const admins: Role[] = ['super_admin', 'hr_admin']

/** The role table from spec section 8. The database policies enforce the same rules. */
export const permissions = {
  'users.manage': ['super_admin'],
  'settings.manage': ['super_admin'],
  'content.manage': admins,
  'jobs.manage': admins,
  'jobs.assigned': all,
  'candidates.manage': all,
  'candidates.delete': admins,
  'enquiries.manage': admins,
} satisfies Record<string, Role[]>

export type Permission = keyof typeof permissions

export const can = (roles: Role[], permission: Permission) =>
  roles.some((r) => (permissions[permission] as Role[]).includes(r))

export const jobStatuses = { draft: 'Draft', published: 'Published', closed: 'Closed', archived: 'Archived' } as const

export const applicationStatuses = {
  received: 'Received',
  under_review: 'Under Review',
  shortlisted: 'Shortlisted',
  interview_scheduled: 'Interview Scheduled',
  selected: 'Selected',
  rejected: 'Rejected',
} as const

export const enquiryStatuses = { new: 'New', in_progress: 'In Progress', contacted: 'Contacted', resolved: 'Resolved' } as const

export const enquiryKinds = { contact: 'Contact', employer: 'Employer', consultation: 'Consultation' } as const

export const interviewModes = { video: 'Video', phone: 'Phone', in_person: 'In person' } as const

export const timeZones = [
  'Asia/Kolkata', 'Asia/Dubai', 'Asia/Riyadh', 'Asia/Singapore', 'Europe/London', 'Europe/Berlin', 'America/New_York', 'UTC',
] as const

export const PER_PAGE = 20
