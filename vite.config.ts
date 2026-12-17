import { defineConfig, type Plugin } from 'vitest/config'
import react from '@vitejs/plugin-react'

/** In emulator mode, lets the page's CSP reach the local Firebase emulators. */
function allowFirebaseEmulators(): Plugin {
  return {
    name: 'allow-firebase-emulators',
    transformIndexHtml: (html) =>
      html.replace(
        'connect-src \'self\'',
        'connect-src \'self\' http://127.0.0.1:9099 http://127.0.0.1:8080 ws://127.0.0.1:8080'
      ),
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'emulator' ? [allowFirebaseEmulators()] : [])],
  css: {
    postcss: './postcss.config.cjs',
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'node',
    restoreMocks: true,
  },
}))
