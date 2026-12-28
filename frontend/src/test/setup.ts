import '@testing-library/jest-dom/vitest'
import { configure } from '@testing-library/react'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
globalThis.IntersectionObserver = Observer as unknown as typeof IntersectionObserver
// Recent Chrome returns a Promise here; an effect must not pass it on as its cleanup.
window.scrollTo = (() => Promise.resolve()) as unknown as typeof window.scrollTo
window.matchMedia = (query: string) =>
  ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }) as unknown as MediaQueryList

// The first visit to a lazy page compiles it, which can exceed the 1 second default.
configure({ asyncUtilTimeout: 5000 })
afterEach(cleanup)
