import { PageBanner } from '../components/PageBanner'
import { usePageTitle } from '../hooks/usePageTitle'
import { ServiceCards } from './home/ServiceCards'

export default function Services() {
  usePageTitle()
  return (
    <>
      <PageBanner title="Services" intro="Support for employers who are hiring and for people planning their next move." />
      <ServiceCards />
    </>
  )
}
