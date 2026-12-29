import { copyFileSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

/**
 * GitHub Pages serves static files only, so a direct hit on /resume (or a refresh, or a shared
 * configurator link) finds no file and falls back to 404.html. Shipping a copy of index.html as
 * 404.html lets the router take over and render the right route.
 */
function spaFallback() {
  return {
    name: 'spa-fallback-404',
    closeBundle() {
      const out = resolve(import.meta.dirname, 'dist')
      copyFileSync(resolve(out, 'index.html'), resolve(out, '404.html'))
    },
  }
}

function brandHtml() {
  const brand = JSON.parse(readFileSync(resolve(import.meta.dirname, 'src/content/brand.json'), 'utf8'))
  const escape = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const values = {
    '{{BRAND_NAME}}': brand.name,
    '{{BRAND_TAGLINE}}': brand.tagline,
    '{{BRAND_DOMAIN}}': brand.domain,
  }
  return {
    name: 'brand-html',
    transformIndexHtml(html) {
      return Object.entries(values).reduce(
        (result, [placeholder, value]) => result.replaceAll(placeholder, escape(value)),
        html,
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), brandHtml(), spaFallback()],
  base: '/website/',
  test: {
    // Tests live at the repository root (./tests), outside the app folder.
    include: ['../tests/unit/**/*.test.ts'],
    environment: 'node',
    globals: true,
  },
  server: { fs: { strict: false } },
})
