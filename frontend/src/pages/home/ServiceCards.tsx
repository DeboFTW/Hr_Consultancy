import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { IconPanel } from '../../components/Art'
import { Reveal } from '../../components/Reveal'
import { SectionHeading } from '../../components/SectionHeading'
import { useContent } from '../../hooks/content'

const tones = ['lavender', 'coral', 'mint', 'lavender'] as const

export function ServiceCards() {
  const { services } = useContent()
  return (
    <section className="section">
      <div className="container-page">
        <SectionHeading eyebrow="What we do" title="Services for employers and candidates" />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <li key={s.slug}>
              <Reveal delay={i * 0.05} className="h-full">
                <article className="card card-hover flex h-full flex-col overflow-hidden bg-inverse">
                  <IconPanel slug={s.slug} tone={tones[i % tones.length]} className="border-b-2 border-ink" />
                  <div className="flex grow flex-col p-5">
                    <h3 className="text-xl font-bold">{s.title}</h3>
                    <p className="mt-2 grow text-muted">{s.description}</p>
                    <Link to={`/services/${s.slug}`} className="label mt-4 inline-flex items-center gap-1 py-1 underline underline-offset-4">
                      Read More<span className="sr-only"> about {s.title}</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
