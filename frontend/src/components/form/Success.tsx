import { CircleCheck } from 'lucide-react'
import { useEffect, useRef } from 'react'

/** Confirmation with a reference number. Takes focus so it is announced and visible. */
export function Success({ reference, children, onAgain }: { reference: string; children: string; onAgain?: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    heading.current?.parentElement?.scrollIntoView?.({ block: 'center' }) // clear of the sticky navbar
  }, [])
  return (
    <div className="card bg-mint p-6">
      <CircleCheck className="size-10" aria-hidden="true" />
      <h2 ref={heading} tabIndex={-1} className="mt-3 text-2xl font-extrabold">Thank you, we have it</h2>
      <p className="mt-2">{children}</p>
      <p className="mt-3">
        Your reference number is <strong className="rounded bg-inverse px-2 py-0.5 font-mono">{reference}</strong>. Keep it for any follow-up.
      </p>
      {onAgain && (
        <button type="button" className="btn btn-light mt-5" onClick={onAgain}>Send another</button>
      )}
    </div>
  )
}
