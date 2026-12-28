// Google Analytics, loaded only after consent.
export type Choice = 'yes' | 'no'
export const CONSENT_EVENT = 'analytics-consent'
const KEY = 'analytics-consent'

type Tag = { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } & Record<string, unknown>
const tag = window as unknown as Tag

export function readChoice(): Choice | null {
  try {
    const value = localStorage.getItem(KEY)
    return value === 'yes' || value === 'no' ? value : null
  } catch {
    return null // storage blocked: ask again next time
  }
}

export function saveChoice(choice: Choice) {
  try {
    localStorage.setItem(KEY, choice)
  } catch {
    /* the choice still applies until the page is closed */
  }
}

/** Shows the question again, from the link in the footer. */
export const askAgain = () => window.dispatchEvent(new Event(CONSENT_EVENT))

export function startAnalytics(id: string) {
  tag[`ga-disable-${id}`] = false
  if (document.getElementById('ga-script')) return
  tag.dataLayer = tag.dataLayer ?? []
  // Google's library expects the arguments object itself, not an array.
  tag.gtag = function () {
    tag.dataLayer!.push(arguments)
  }
  tag.gtag('js', new Date())
  tag.gtag('config', id, { send_page_view: false })
  const script = document.createElement('script')
  script.id = 'ga-script'
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(script)
}

/** The path only: search words and reset links in the address are never sent. */
export function sendPageView(id: string, pathname: string) {
  tag.gtag?.('event', 'page_view', { send_to: id, page_location: window.location.origin + pathname, page_title: document.title })
}

export function stopAnalytics(id: string) {
  tag[`ga-disable-${id}`] = true
  const domains = ['', `; domain=.${window.location.hostname}`]
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim()
    if (name.startsWith('_ga')) for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain}`
  }
}
