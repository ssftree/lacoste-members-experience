// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore vitest/config vs vite version mismatch — runtime compatible, types diverge
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react() as any],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    globals: true,
  },
})
