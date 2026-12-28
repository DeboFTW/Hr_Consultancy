import { useState } from 'react'
import { api } from '../../services/api'
import { useHumanCheck } from './useHumanCheck'

/** Sends a public form with a bot check token and keeps the reference or error. */
export function useSubmit(path: string, extra: object = {}) {
  const [reference, setReference] = useState('')
  const [failure, setFailure] = useState('')
  const human = useHumanCheck()

  return {
    reference,
    failure,
    widget: human.widget,
    async send(values: object) {
      setFailure('')
      try {
        const turnstileToken = human.getToken()
        const result = await api<{ reference: string }>(path, { ...values, ...extra, turnstileToken }).finally(human.reset)
        setReference(result.reference)
      } catch (error) {
        setFailure((error as Error).message)
      }
    },
    again() {
      setReference('')
      human.reset()
    },
  }
}
