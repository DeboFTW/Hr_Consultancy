export function Loader() {
  return (
    <div role="status" className="loader flex min-h-60 items-center justify-center gap-2">
      <span className="bg-lavender" />
      <span className="bg-coral [animation-delay:150ms]" />
      <span className="bg-mint [animation-delay:300ms]" />
      <span className="sr-only !h-px !w-px !border-0">Loading</span>
    </div>
  )
}
