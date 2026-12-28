import { Pause, Play } from 'lucide-react'
import { useState } from 'react'
import { ButtonLink } from '../../components/ButtonLink'
import { DemoTag } from '../../components/DemoTag'
import { Wave } from '../../components/Wave'
import { useContent } from '../../hooks/content'

export function MottoBanner() {
  return (
    <section aria-label="Contact us">
      <Wave fill="var(--accent-lavender)" flip />
      <div className="bg-lavender">
        <div className="container-page section text-center">
          <h2 className="display mx-auto max-w-5xl text-[clamp(1.75rem,4.5vw,3.75rem)]">
            Talent Is Our Business. Your Success Is Our Mission.
          </h2>
          <ButtonLink to="/contact" className="mt-8">Contact Us</ButtonLink>
        </div>
      </div>
    </section>
  )
}

export function ClientMarquee() {
  const { clientLogos } = useContent()
  const [paused, setPaused] = useState(false)
  if (!clientLogos.length) return null

  const logos = (copy: boolean) => (
    <ul
      aria-hidden={copy || undefined}
      className={`flex shrink-0 gap-5 pr-5 ${copy ? 'motion-reduce:hidden' : 'motion-reduce:flex-wrap motion-reduce:justify-center'}`}
    >
      {clientLogos.map(({ name, imageUrl }) => (
        <li key={name} className="card grid h-20 w-48 shrink-0 place-items-center bg-inverse px-3 text-center font-bold">
          {imageUrl ? <img src={imageUrl} alt={name} loading="lazy" className="max-h-14 max-w-full object-contain" /> : name}
        </li>
      ))}
    </ul>
  )

  return (
    <section aria-label="Clients" className="section">
      <div className="container-page mb-6 flex flex-wrap items-center gap-3">
        <h2 className="section-title">Clients</h2>
        <DemoTag />
        <button type="button" className="btn btn-light ml-auto motion-reduce:!hidden" onClick={() => setPaused((p) => !p)}>
          {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
          {paused ? 'Play' : 'Pause'}
          <span className="sr-only"> client logos</span>
        </button>
      </div>
      <div className="overflow-hidden py-1">
        <div className={`marquee-track motion-reduce:!w-full motion-reduce:justify-center ${paused ? 'marquee-paused' : ''}`}>
          {logos(false)}
          {logos(true)}
        </div>
      </div>
    </section>
  )
}
