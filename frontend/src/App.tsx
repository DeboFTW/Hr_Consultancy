import { MotionConfig } from 'framer-motion'
import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Loader } from './components/Loader'
import { SiteLayout } from './layouts/SiteLayout'
import { Home } from './pages/Home'

const NotFound = lazy(() => import('./pages/NotFound'))
const AdminRoutes = lazy(() => import('./admin/AdminRoutes'))
const Privacy = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Privacy })))
const Terms = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Terms })))

const pages = [
  ['about', lazy(() => import('./pages/About'))],
  ['services', lazy(() => import('./pages/Services'))],
  ['services/:slug', lazy(() => import('./pages/ServicePage'))],
  ['industries', lazy(() => import('./pages/Industries'))],
  ['industries/:slug', lazy(() => import('./pages/IndustryPage'))],
  ['contact', lazy(() => import('./pages/Contact'))],
  ['hire-talent', lazy(() => import('./pages/HireTalent'))],
  ['submit-cv', lazy(() => import('./pages/SubmitCv'))],
  ['jobs', lazy(() => import('./pages/Jobs'))],
  ['jobs/:id', lazy(() => import('./pages/JobDetails'))],
  ['privacy-policy', Privacy],
  ['terms', Terms],
] as const

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route
          path="admin/*"
          element={
            <Suspense fallback={<Loader />}>
              <AdminRoutes />
            </Suspense>
          }
        />
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          {pages.map(([path, Page]) => (
            <Route key={path} path={path} element={<Page />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </MotionConfig>
  )
}
