import { PageBanner } from '../components/PageBanner'
import { usePageTitle } from '../hooks/usePageTitle'
import { ServiceCards } from './home/ServiceCards'

export default function Services() {
  usePageTitle('Services', 'Executive search, talent acquisition, bulk hiring and resume writing.')
  return (
    <>
      <PageBanner title="Services" intro="Support for employers who are hiring and for people planning their next move." />
      <ServiceCards />
    </>
  )
}
