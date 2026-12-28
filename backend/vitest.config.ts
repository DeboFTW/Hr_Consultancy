import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    globalSetup: './test/global-setup.ts',
    fileParallelism: false, // files share one local database
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
})
