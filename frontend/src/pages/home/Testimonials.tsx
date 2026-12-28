import { ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import { useState } from 'react'
import { DemoTag } from '../../components/DemoTag'
import { SectionHeading } from '../../components/SectionHeading'
import { useContent } from '../../hooks/content'

export function Testimonials() {
  const { testimonials } = useContent()
  const [index, setIndex] = useState(0)
  const count = testimonials.length
  if (!count) return null
  const t = testimonials[index % count]
  const go = (d: number) => setIndex((i) => (i + d + count) % count)

  return (
    <section aria-roledescription="carousel" aria-label="Testimonials" className="section">
      <div className="container-page split split-reverse !items-start">
        <SectionHeading eyebrow="Testimonials" title="In their words" demo={<DemoTag />} />
        <div>
          <figure className="card bg-lavender p-6 md:p-10" aria-live="polite">
            <Quote className="size-10" aria-hidden="true" />
            <blockquote className="lead mt-4 font-medium">{t.text}</blockquote>
            <figcaption className="mt-5">
              <span className="block font-bold">{t.name}</span>
              <span>{t.designation}, {t.company}</span>
            </figcaption>
          </figure>
          {count > 1 && (
            <div className="mt-5 flex items-center gap-3">
              <button type="button" className="btn btn-light btn-icon" onClick={() => go(-1)} aria-label="Previous testimonial">
                <ChevronLeft aria-hidden="true" />
              </button>
              <button type="button" className="btn btn-light btn-icon" onClick={() => go(1)} aria-label="Next testimonial">
                <ChevronRight aria-hidden="true" />
              </button>
              <span className="label">{(index % count) + 1} / {count}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
