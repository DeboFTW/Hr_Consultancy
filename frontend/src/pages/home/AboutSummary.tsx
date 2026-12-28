import { HeroArt } from '../../components/Art'
import { ButtonLink } from '../../components/ButtonLink'
import { Reveal } from '../../components/Reveal'
import { SectionHeading } from '../../components/SectionHeading'
import { useContent } from '../../hooks/content'

export function AboutSummary() {
  const { about } = useContent()
  return (
    <section className="section">
      <div className="container-page split">
        <Reveal>
          <SectionHeading eyebrow="About us" title="People first, then positions">
            {about.intro}
          </SectionHeading>
          <dl className="grid gap-5 sm:grid-cols-2">
            <div className="card bg-inverse p-5">
              <dt className="font-bold">Our mission</dt>
              <dd className="mt-1 text-muted">{about.mission}</dd>
            </div>
            <div className="card bg-inverse p-5">
              <dt className="font-bold">Our vision</dt>
              <dd className="mt-1 text-muted">{about.vision}</dd>
            </div>
          </dl>
          <ul aria-label="Core values" className="mt-6 flex flex-wrap gap-3">
            {about.values.map((v) => (
              <li key={v} className="sticker bg-paper">{v}</li>
            ))}
          </ul>
          <ButtonLink to="/about" variant="secondary" className="mt-8">Explore More</ButtonLink>
        </Reveal>
        <Reveal delay={0.1} className="card bg-lavender p-4">
          <HeroArt art="team" />
        </Reveal>
      </div>
    </section>
  )
}

export function EstablishedBanner() {
  const { isDemo, settings: { foundedYear } } = useContent()
  if (!foundedYear) return null
  return (
    <section aria-label="Established" className="border-y-2 border-ink bg-coral py-8">
      <div className="container-page flex flex-wrap items-center justify-center gap-4">
        <p className="display text-center text-[clamp(1.75rem,5vw,3.5rem)] leading-tight">Established in {foundedYear}</p>
        {isDemo && <span className="sticker bg-mint">Demo year</span>}
      </div>
    </section>
  )
}
