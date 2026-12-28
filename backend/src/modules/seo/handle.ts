import type { Env } from '../../config/env'
import { renderPage, robots, sitemap } from './pages'

/** Everything outside /api: the sitemap, robots.txt, files and pages. */
export async function handleSite(request: Request, env: Env) {
  const { pathname } = new URL(request.url)
  if (pathname === '/robots.txt') return robots(request, env)
  if (pathname === '/sitemap.xml') {
    return sitemap(request, env).catch((error) => {
      console.error('Sitemap failed', error)
      return new Response('Temporarily unavailable.', { status: 503 })
    })
  }
  const isFile = /\.[a-z0-9]+$/i.test(pathname) && pathname !== '/index.html'
  if (isFile || (request.method !== 'GET' && request.method !== 'HEAD')) return env.ASSETS!.fetch(request)
  return renderPage(request, env)
}
