import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// base: '/' keeps asset URLs absolute, so refreshing a nested route such as
// /student/complaints/HC-2026-12345 still finds the JS/CSS bundles.
// (A relative './' base breaks on refresh with BrowserRouter.)
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
