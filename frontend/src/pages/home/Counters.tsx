import { animate, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { DemoTag } from '../../components/DemoTag'
import { useContent } from '../../hooks/content'

function Count({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true })
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (!seen || reduced) return
    const run = animate(0, value, { duration: 1.2, onUpdate: (v) => setShown(Math.round(v)) })
    return () => run.stop()
  }, [seen, reduced, value])

  return (
    <span ref={ref}>
      <span aria-hidden="true">{(reduced ? value : shown).toLocaleString('en-IN')}+</span>
      <span className="sr-only">{value.toLocaleString('en-IN')}+</span>
    </span>
  )
}

export function Counters() {
  const { counters } = useContent()
  if (!counters.length) return null
  return (
    <section aria-label="Our numbers" className="on-dark grid-texture bg-charcoal text-inverse">
      <div className="container-page section">
        <DemoTag className="mb-6" />
        <dl className="grid gap-6 md:grid-cols-3">
          {counters.map((c, i) => (
            <div key={c.label} className={`card flex flex-col-reverse p-6 text-center ${['bg-lavender', 'bg-coral', 'bg-mint'][i % 3]}`}>
              <dt className="font-bold">{c.label}</dt>
              <dd className="display text-5xl lg:text-6xl">
                <Count value={c.value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
