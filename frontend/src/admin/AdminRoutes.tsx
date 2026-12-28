import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import NotFound from '../pages/NotFound'
import AdminLayout from './AdminLayout'
import ForgotPassword from './ForgotPassword'
import Login from './Login'
import { Application, Applications } from './pages/Applications'
import Audit from './pages/Audit'
import { Candidate, Candidates } from './pages/Candidates'
import Content from './pages/Content'
import { Enquiries, Enquiry } from './pages/Enquiries'
import { JobEdit, Jobs } from './pages/Jobs'
import Overview from './pages/Overview'
import Settings from './pages/Settings'
import Users from './pages/Users'
import ResetPassword from './ResetPassword'

export default function AdminRoutes() {
  useEffect(() => {
    const meta = document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' }))
    return () => meta.remove()
  }, [])
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route path="forgot-password" element={<ForgotPassword />} />
      <Route path="reset-password" element={<ResetPassword />} />
      <Route element={<AdminLayout />}>
        <Route index element={<Overview />} />
        <Route path="candidates" element={<Candidates />} />
        <Route path="candidates/:id" element={<Candidate />} />
        <Route path="applications" element={<Applications />} />
        <Route path="applications/:id" element={<Application />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/:id" element={<JobEdit />} />
        <Route path="enquiries" element={<Enquiries />} />
        <Route path="enquiries/:kind/:id" element={<Enquiry />} />
        <Route path="content" element={<Content />} />
        <Route path="content/:tab" element={<Content />} />
        <Route path="settings" element={<Settings />} />
        <Route path="users" element={<Users />} />
        <Route path="audit" element={<Audit />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
