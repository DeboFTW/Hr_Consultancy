import { useCallback, useRef, useState } from 'react'
import { useContent } from '../../hooks/content'
import { Turnstile } from './Turnstile'

/** The bot check widget and its current token. Call reset() after each send: tokens work once. */
export function useHumanCheck() {
  const { turnstileSiteKey } = useContent()
  const token = useRef('')
  const [round, setRound] = useState(0)
  const onToken = useCallback((value: string) => {
    token.current = value
  }, [])
  return {
    widget: turnstileSiteKey ? <Turnstile key={round} siteKey={turnstileSiteKey} onToken={onToken} /> : null,
    /** Throws while the check is still running, so nothing is sent without it. */
    getToken() {
      if (turnstileSiteKey && !token.current) throw new Error('Please wait for the security check to finish, then send again.')
      return token.current
    },
    reset() {
      token.current = ''
      setRound((r) => r + 1)
    },
  }
}
