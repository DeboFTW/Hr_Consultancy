import { useParams } from 'react-router-dom'
import { IconPanel } from '../components/Art'
import { ButtonLink } from '../components/ButtonLink'
import { PageBanner } from '../components/PageBanner'
import { SectionHeading } from '../components/SectionHeading'
import { industryPages, type IndustryPage as Copy } from '../data/industryPages'
import { useContent } from '../hooks/content'
import { useApiOverlay } from '../hooks/useApiOverlay'
import { usePageTitle } from '../hooks/usePageTitle'
import NotFound from './NotFound'

const emptyPage: Copy = { overview: '', challenges: [], positions: [], solutions: [] }

export default function IndustryPage() {
  const { slug = '' } = useParams()
  const industry = useContent().industries.find((i) => i.slug === slug)
  const fallback = industry && (industryPages[slug] ?? emptyPage)
  const copy = useApiOverlay<Copy>(`/public/industries/${slug}`, fallback, (d) => ({
    overview: d.overview, challenges: d.challenges, positions: d.positions, solutions: d.solutions,
  }))
  if (!industry || !copy) return <NotFound />
  return <Content slug={slug} name={industry.name} copy={copy} />
}

function Content({ slug, name, copy }: { slug: string; name: string; copy: Copy }) {
  usePageTitle(`${name} recruitment`, copy.overview)
  return (
    <>
      <PageBanner
        title={name}
        crumbs={[{ label: 'Industries', to: '/industries' }]}
        intro={copy.overview}
        art={<IconPanel slug={slug} tone="paper" className="card" />}
      />
      <section className="section">
        <div className="container-page">
          <SectionHeading eyebrow="Overview" title="Hiring challenges" />
          <ul className="grid gap-5 md:grid-cols-3">
            {copy.challenges.map((c, i) => (
              <li key={c} className={`card p-5 text-lg font-bold ${['bg-coral', 'bg-inverse', 'bg-mint'][i % 3]}`}>{c}</li>
            ))}
          </ul>
        </div>
      </section>
      <section className="on-dark grid-texture bg-charcoal text-inverse">
        <div className="container-page section">
          <SectionHeading eyebrow="Roles" title="Common positions" dark />
          <ul className="flex flex-wrap gap-4">
            {copy.positions.map((p) => (
              <li key={p} className="sticker bg-lavender !px-4 !py-2 !text-base">{p}</li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section">
        <div className="container-page split !items-start">
          <SectionHeading eyebrow="How we help" title="Recruitment solutions" />
          <div>
            <ul className="space-y-4">
              {copy.solutions.map((s) => (
                <li key={s} className="card bg-inverse p-5">{s}</li>
              ))}
            </ul>
            <ButtonLink to={`/hire-talent?industry=${slug}`} className="mt-7">Send a hiring enquiry</ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}
