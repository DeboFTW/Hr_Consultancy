import { useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'

/** Slide index that advances on a timer. Starts paused for reduced-motion users. */
export function useAutoRotate(count: number, delay = 6000) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [userChoice, setPlaying] = useState<boolean | null>(null)
  const [held, setHeld] = useState(false)
  const playing = userChoice ?? !reduced

  useEffect(() => {
    if (!playing || held || count < 2) return
    const id = setTimeout(() => setIndex((i) => (i + 1) % count), delay)
    return () => clearTimeout(id)
  }, [index, playing, held, count, delay])

  return {
    index,
    playing,
    go: (i: number) => setIndex((i + count) % count),
    toggle: () => setPlaying(!playing),
    hold: setHeld,
  }
}
