import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useContent } from '../hooks/content'
import { CONSENT_EVENT, readChoice, saveChoice, sendPageView, startAnalytics, stopAnalytics, type Choice } from '../services/analytics'

/** Nothing from Google is requested until the visitor allows it. */
export function Analytics() {
  const { analyticsId } = useContent()
  const { pathname } = useLocation()
  const [choice, setChoice] = useState<Choice | null>(readChoice)

  useEffect(() => {
    const reopen = () => setChoice(null)
    window.addEventListener(CONSENT_EVENT, reopen)
    return () => window.removeEventListener(CONSENT_EVENT, reopen)
  }, [])

  useEffect(() => {
    if (!analyticsId || choice !== 'yes') return
    startAnalytics(analyticsId)
    // After the page has set its title.
    const timer = setTimeout(() => sendPageView(analyticsId, pathname), 100)
    return () => clearTimeout(timer)
  }, [analyticsId, choice, pathname])

  function choose(next: Choice) {
    saveChoice(next)
    if (next === 'no' && analyticsId) stopAnalytics(analyticsId)
    setChoice(next)
  }

  if (!analyticsId || choice) return null
  return (
    <section aria-label="Analytics cookies" className="card fixed inset-x-4 bottom-4 z-50 bg-inverse p-5 sm:right-auto sm:max-w-md">
      <p className="font-bold">May we use analytics cookies?</p>
      <p className="mt-1">
        They show us which pages are used. <Link to="/privacy-policy" className="underline">Privacy Policy</Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" onClick={() => choose('yes')}>Allow</button>
        <button type="button" className="btn btn-light" onClick={() => choose('no')}>No thanks</button>
      </div>
    </section>
  )
}
