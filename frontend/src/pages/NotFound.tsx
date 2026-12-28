import { ButtonLink } from '../components/ButtonLink'
import { usePageTitle } from '../hooks/usePageTitle'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <div className="container-page section text-center">
      <p className="display text-[clamp(4rem,16vw,9rem)] leading-none">404</p>
      <h1 className="section-title mt-2">We could not find that page</h1>
      <p className="lead mx-auto mt-3 max-w-md text-muted">The link may be old, or the address may have a typo.</p>
      <ButtonLink to="/" className="mt-7">Back to home</ButtonLink>
    </div>
  )
}
