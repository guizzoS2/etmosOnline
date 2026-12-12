import { defineConfig } from 'vitest/config'

// Firestore security rules tests. They need the Firestore emulator, so they
// run through `npm run test:rules` instead of the default `npm test`.
export default defineConfig({
  test: {
    include: ['tests/rules/**/*.test.ts'],
    environment: 'node',
    testTimeout: 15000,
    hookTimeout: 30000,
    fileParallelism: false,
  },
})
