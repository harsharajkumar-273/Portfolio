import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Keep writing search in sync with the actual articles at dev/build time.
function writingSearch() {
  const id = 'virtual:portfolio-writing'
  const directory = fileURLToPath(new URL('./public/writing/', import.meta.url))
  return {
    name: 'portfolio-writing-search',
    resolveId(source) { if (source === id) return `\0${id}` },
    load(source) {
      if (source !== `\0${id}`) return
      const pages = readdirSync(directory, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => {
        const path = `${directory}${entry.name}/index.html`
        this.addWatchFile(path)
        return { slug: entry.name, html: readFileSync(path, 'utf8') }
      })
      return `export default ${JSON.stringify(pages)}`
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), writingSearch()],
  base: process.env.VITE_BASE_PATH || '/'
})
