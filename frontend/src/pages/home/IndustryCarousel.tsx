import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { IconPanel } from '../../components/Art'
import { SectionHeading } from '../../components/SectionHeading'
import { useContent } from '../../hooks/content'

const tones = ['coral', 'lavender', 'mint'] as const

export function IndustryCarousel() {
  const { industries } = useContent()
  const track = useRef<HTMLUListElement>(null)
  const scroll = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8 })
  return (
    <section className="section">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-x-6">
          <SectionHeading eyebrow="Industries" title={`Hiring across ${industries.length} industries`} />
          <div className="mb-10 flex gap-3">
            <button type="button" className="btn btn-light btn-icon" onClick={() => scroll(-1)} aria-label="Previous industries">
              <ChevronLeft aria-hidden="true" />
            </button>
            <button type="button" className="btn btn-light btn-icon" onClick={() => scroll(1)} aria-label="Next industries">
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>
        <ul ref={track} className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth p-1 pb-4 motion-reduce:scroll-auto">
          {industries.map((ind, i) => (
            <li key={ind.slug} className="w-[72%] shrink-0 snap-start sm:w-[40%] lg:w-[23%]">
              <Link to={`/industries/${ind.slug}`} className="card card-hover block h-full overflow-hidden bg-inverse">
                <IconPanel slug={ind.slug} tone={tones[i % 3]} className="border-b-2 border-ink" />
                <span className="block p-4 font-bold">{ind.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
