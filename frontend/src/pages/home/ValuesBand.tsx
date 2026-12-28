import { Skyline } from '../../components/Art'
import { useContent } from '../../hooks/content'

export function ValuesBand() {
  const { about } = useContent()
  return (
    <section aria-labelledby="values-title" className="on-dark relative overflow-hidden border-y-2 border-ink bg-night">
      <Skyline />
      <div className="container-page relative pt-14 pb-28 md:pb-36">
        <div className="grid-texture card bg-panel/95 p-6 text-center !text-inverse md:p-10">
          <h2 id="values-title" className="section-title">The values we hire by</h2>
          <ul className="mt-7 flex flex-wrap justify-center gap-4">
            {about.values.map((v, i) => (
              <li key={v} className={`sticker !px-4 !py-2 !text-base ${['bg-lavender', 'bg-coral', 'bg-inverse'][i % 3]}`}>
                {v}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
