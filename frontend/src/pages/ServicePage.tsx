import { Check } from 'lucide-react'
import { NavLink, useParams } from 'react-router-dom'
import { IconPanel } from '../components/Art'
import { PageBanner } from '../components/PageBanner'
import { servicePages, type ServicePage as Copy } from '../data/servicePages'
import { useContent } from '../hooks/content'
import { useApiOverlay } from '../hooks/useApiOverlay'
import { usePageTitle } from '../hooks/usePageTitle'
import { ConsultationForm } from './forms/ConsultationForm'
import NotFound from './NotFound'

const emptyPage: Copy = { intro: '', sections: [], benefits: [], process: [] }

export default function ServicePage() {
  const { slug = '' } = useParams()
  const service = useContent().services.find((s) => s.slug === slug)
  const fallback = service && (servicePages[slug] ?? emptyPage)
  const copy = useApiOverlay<Copy>(`/public/services/${slug}`, fallback, (d) => d.body)
  if (!service || !copy) return <NotFound />
  return <Content key={slug} slug={slug} title={service.title} description={service.description} copy={copy} />
}

function Content({ slug, title, description, copy }: { slug: string; title: string; description: string; copy: Copy }) {
  usePageTitle(title, description)
  const { services } = useContent()
  return (
    <>
      <PageBanner title={title} crumbs={[{ label: 'Services', to: '/services' }]} intro={copy.intro} />
      <div className="container-page section grid gap-10 lg:grid-cols-[3fr_9fr]">
        <aside aria-label="All services" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="card space-y-1 bg-inverse p-3">
            {services.map((s) => (
              <li key={s.slug}>
                <NavLink to={`/services/${s.slug}`} className="block rounded-lg px-3 py-2.5 font-semibold hover:bg-lavender aria-[current=page]:bg-lavender">
                  {s.title}
                </NavLink>
              </li>
            ))}
          </ul>
        </aside>
        <div className="min-w-0 space-y-12">
          <IconPanel slug={slug} tone="coral" className="card !aspect-[5/2]" />
          <div className="grid gap-6 md:grid-cols-2">
            {copy.sections.map((s) => (
              <section key={s.heading} className="card bg-inverse p-5">
                <h2 className="text-xl font-bold">{s.heading}</h2>
                <p className="mt-2 text-muted">{s.text}</p>
              </section>
            ))}
          </div>
          <section>
            <h2 className="section-title mb-5">Benefits</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {copy.benefits.map((b) => (
                <li key={b} className="flex gap-3">
                  <Check className="mt-0.5 size-6 shrink-0 rounded-md border-2 border-ink bg-mint p-0.5" aria-hidden="true" />
                  {b}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="section-title mb-5">Process</h2>
            <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {copy.process.map((step, i) => (
                <li key={step} className="card bg-lavender p-4">
                  <span className="display block text-4xl">{i + 1}</span>
                  <span className="font-bold">{step}</span>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="consult-title">
            <h2 id="consult-title" className="section-title mb-5">Request a consultation</h2>
            <ConsultationForm service={slug} />
          </section>
        </div>
      </div>
    </>
  )
}
