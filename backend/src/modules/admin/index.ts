import { Hono } from 'hono'
import { requireStaff, type AuthEnv } from '../../middleware/auth'
import { adminResumeRoutes } from '../resumes/routes'
import { applicationRoutes } from './applications'
import { candidateRoutes } from './candidates'
import { contentAdminRoutes, imageRoutes, settingsRoutes } from './content'
import { enquiryRoutes } from './enquiries'
import { jobAdminRoutes } from './jobs'
import { auditRoutes, overviewRoutes } from './overview'
import { userRoutes } from './users'

/** Everything here needs a signed-in staff member; each route then checks the role. */
export const adminRoutes = new Hono<AuthEnv>()
  .use(requireStaff)
  .route('/overview', overviewRoutes)
  .route('/candidates', candidateRoutes)
  .route('/jobs', jobAdminRoutes)
  .route('/applications', applicationRoutes)
  .route('/enquiries', enquiryRoutes)
  .route('/content', contentAdminRoutes)
  .route('/settings', settingsRoutes)
  .route('/images', imageRoutes)
  .route('/users', userRoutes)
  .route('/audit', auditRoutes)
  .route('/resumes', adminResumeRoutes)
