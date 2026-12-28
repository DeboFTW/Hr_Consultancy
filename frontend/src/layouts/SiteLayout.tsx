import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Analytics } from '../components/Analytics'
import { Loader } from '../components/Loader'
import { normalisePath } from '../../../shared/seo'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { TopBar } from './TopBar'

export function SiteLayout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    // The Worker sets this for the first page; keep it right while browsing.
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', window.location.origin + normalisePath(pathname))
  }, [pathname])
  return (
    <>
      <a href="#main" className="btn btn-primary sr-only focus:not-sr-only focus:!fixed focus:top-2 focus:left-2 focus:z-[60]">
        Skip to content
      </a>
      <TopBar />
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <Analytics />
    </>
  )
}
