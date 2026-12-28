import { usePageTitle } from '../hooks/usePageTitle'
import { AboutSummary, EstablishedBanner } from './home/AboutSummary'
import { ClientMarquee, MottoBanner } from './home/Closing'
import { Counters } from './home/Counters'
import { Hero } from './home/Hero'
import { IndustryCarousel } from './home/IndustryCarousel'
import { LatestJobs } from './home/LatestJobs'
import { ServiceCards } from './home/ServiceCards'
import { Testimonials } from './home/Testimonials'
import { ValuesBand } from './home/ValuesBand'

export function Home() {
  usePageTitle()
  return (
    <>
      <Hero />
      <AboutSummary />
      <EstablishedBanner />
      <ServiceCards />
      <ValuesBand />
      <IndustryCarousel />
      <Counters />
      <Testimonials />
      <MottoBanner />
      <ClientMarquee />
      <LatestJobs />
    </>
  )
}
