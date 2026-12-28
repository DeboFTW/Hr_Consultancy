import { useEffect, useRef } from 'react'

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string
  remove(id: string): void
}
declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let script: Promise<void> | undefined
function loadScript() {
  script ??= new Promise((resolve, reject) => {
    const tag = document.createElement('script')
    tag.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    tag.onload = () => resolve()
    tag.onerror = () => {
      script = undefined // allow a retry
      reject(new Error('Turnstile did not load'))
    }
    document.head.appendChild(tag)
  })
  return script
}

/** Cloudflare's bot check. Loaded only on pages with a form. */
export function Turnstile({ siteKey, onToken }: { siteKey: string; onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let id: string | undefined
    let gone = false
    loadScript().then(
      () => {
        if (gone || !box.current || !window.turnstile) return
        id = window.turnstile.render(box.current, {
          sitekey: siteKey,
          size: 'flexible',
          callback: onToken,
          'expired-callback': () => onToken(''),
          'error-callback': () => onToken(''),
        })
      },
      () => {},
    )
    return () => {
      gone = true
      if (id) window.turnstile?.remove(id)
    }
  }, [siteKey, onToken])
  return <div ref={box} className="min-h-[65px]" />
}
