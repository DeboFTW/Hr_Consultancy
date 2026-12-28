import { Link } from 'react-router-dom'
import { IconPanel } from '../components/Art'
import { PageBanner } from '../components/PageBanner'
import { useContent } from '../hooks/content'
import { usePageTitle } from '../hooks/usePageTitle'

const tones = ['coral', 'lavender', 'mint'] as const

export default function Industries() {
  const { industries } = useContent()
  usePageTitle('Industries', `Recruitment across ${industries.length} industries.`)
  return (
    <>
      <PageBanner title="Industries" intro="Every sector hires differently. Choose yours to see the roles and challenges we plan for." />
      <ul className="container-page section grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {industries.map((ind, i) => (
          <li key={ind.slug}>
            <Link to={`/industries/${ind.slug}`} className="card card-hover block h-full overflow-hidden bg-inverse">
              <IconPanel slug={ind.slug} tone={tones[i % 3]} className="border-b-2 border-ink" />
              <h2 className="p-4 font-bold">{ind.name}</h2>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
