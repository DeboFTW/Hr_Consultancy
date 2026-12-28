import { Check } from 'lucide-react'
import { HeroArt } from '../components/Art'
import { ButtonLink } from '../components/ButtonLink'
import { PageBanner } from '../components/PageBanner'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { useContent } from '../hooks/content'
import { usePageTitle } from '../hooks/usePageTitle'

export default function About() {
  const { about, isDemo, settings } = useContent()
  usePageTitle('About', about.intro)
  return (
    <>
      <PageBanner title="About us" intro={about.intro} art={<HeroArt art="team" />} />
      <section className="section">
        <div className="container-page split !items-start">
          <div>
            <SectionHeading eyebrow="Our story" title={`How ${settings.companyName} works`} demo={isDemo && <span className="sticker bg-mint">Sample text</span>} />
            <p className="lead">{about.story}</p>
          </div>
          <dl className="grid gap-5">
            <div className="card bg-inverse p-5">
              <dt className="text-xl font-bold">Our mission</dt>
              <dd className="mt-2">{about.mission}</dd>
            </div>
            <div className="card bg-coral p-5">
              <dt className="text-xl font-bold">Our vision</dt>
              <dd className="mt-2">{about.vision}</dd>
            </div>
          </dl>
        </div>
      </section>
      <section className="on-dark grid-texture bg-charcoal text-inverse">
        <div className="container-page section">
          <SectionHeading eyebrow="Core values" title="What we hold to" dark />
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {about.values.map((v) => (
              <li key={v}>
                <details className="card group bg-lavender">
                  <summary className="flex cursor-pointer list-none items-center justify-between p-5 text-lg font-bold">
                    {v}
                    <span aria-hidden="true" className="text-2xl leading-none transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="px-5 pb-5">{about.valueDetails[v]}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section">
        <div className="container-page split !items-start">
          <Reveal>
            <SectionHeading eyebrow="Why choose us" title="Care at every step" />
            <ul className="space-y-4">
              {about.whyUs.map((reason) => (
                <li key={reason} className="card flex gap-3 bg-inverse p-4">
                  <Check className="mt-0.5 size-6 shrink-0 rounded-md border-2 border-ink bg-mint p-0.5" aria-hidden="true" />
                  {reason}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <SectionHeading eyebrow="Our approach" title="From brief to joining" />
            <ol className="space-y-4">
              {about.approach.map((step, i) => (
                <li key={step} className="flex items-center gap-4">
                  <span className="card grid size-11 shrink-0 place-items-center bg-coral font-extrabold">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>
      <section className="border-y-2 border-ink bg-coral">
        <div className="container-page section text-center">
          <h2 className="section-title">Hiring, or looking for work?</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <ButtonLink to="/hire-talent" variant="dark">Hire Talent</ButtonLink>
            <ButtonLink to="/submit-cv" variant="light">Submit CV</ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}
