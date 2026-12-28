import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { HeroArt } from '../../components/Art'
import { ButtonLink } from '../../components/ButtonLink'
import { Wave } from '../../components/Wave'
import { useContent } from '../../hooks/content'
import { useAutoRotate } from '../../hooks/useAutoRotate'

export function Hero() {
  const { slides } = useContent()
  const rotation = useAutoRotate(slides.length)
  const { playing, go, toggle, hold } = rotation
  const index = rotation.index % slides.length // the list can change when content arrives
  return (
    // Pulled up so the lavender runs behind the sticky navbar.
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="-mt-20 bg-lavender pt-20"
      onMouseEnter={() => hold(true)}
      onMouseLeave={() => hold(false)}
      onFocus={() => hold(true)}
      onBlur={() => hold(false)}
    >
      <div className="container-page pt-8 pb-6 md:pt-14">
        <div className="grid" aria-live={playing ? 'off' : 'polite'}>
          {slides.map((slide, i) => {
            const active = i === index
            const Title = active ? 'h1' : 'p'
            return (
              <div
                key={slide.headline}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${slides.length}`}
                inert={!active}
                aria-hidden={!active}
                className={`split col-start-1 row-start-1 transition duration-300 ${active ? '' : 'invisible translate-y-3 opacity-0'}`}
              >
                <div>
                  <Title className="display hero-title">{slide.headline}</Title>
                  <p className="lead mt-5 max-w-xl">{slide.description}</p>
                  <div className="mt-7 flex flex-wrap gap-4">
                    <ButtonLink to="/hire-talent">Find Talent</ButtonLink>
                    <ButtonLink to="/jobs" variant="dark">Find Jobs</ButtonLink>
                  </div>
                </div>
                <HeroArt art={slide.art} />
              </div>
            )
          })}
        </div>
        <div className="mt-6 flex items-center gap-3">
          <button type="button" className="btn btn-light btn-icon" onClick={() => go(index - 1)} aria-label="Previous slide">
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-light btn-icon" onClick={toggle} aria-label={playing ? 'Pause slides' : 'Play slides'}>
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </button>
          <button type="button" className="btn btn-light btn-icon" onClick={() => go(index + 1)} aria-label="Next slide">
            <ChevronRight aria-hidden="true" />
          </button>
          <div className="ml-2 flex">
            {slides.map((s, i) => (
              <button
                key={s.headline}
                type="button"
                aria-label={`Show slide ${i + 1}`}
                aria-current={i === index}
                onClick={() => go(i)}
                className="grid h-8 min-w-6 cursor-pointer place-items-center px-1"
              >
                <span className={`block h-3.5 rounded-full border-2 border-ink transition-all ${i === index ? 'w-8 bg-coral' : 'w-3.5 bg-inverse'}`} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <Wave />
    </section>
  )
}
