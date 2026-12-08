import { defineConfig } from 'vite'
import { readdirSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const root = import.meta.dirname

// Every folder/<name>/index.html becomes its own page — no need to edit this file per sketch
const sketches = readdirSync(resolve(root, 'folder'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .filter((name) => existsSync(resolve(root, 'folder', name, 'index.html')))
  .sort()

// Versions one level down: folder/<name>/<sub>/index.html (e.g. noise-text-svg/noise-v2)
const subSketches = sketches.flatMap((name) =>
  readdirSync(resolve(root, 'folder', name), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .filter((entry) => existsSync(resolve(root, 'folder', name, entry.name, 'index.html')))
    .map((entry) => `${name}/${entry.name}`)
    .sort(),
)

// Extra real pages inside a sketch folder
const extraPages = ['halftone-effect/coalition.html']

export default defineConfig({
  base: '/Creative-Coding/',
  define: {
    __SKETCHES__: JSON.stringify(sketches),
    __SUB_SKETCHES__: JSON.stringify(subSketches),
  },
  build: {
    chunkSizeWarningLimit: 1500, // p5 alone is ~1 MB
    rolldownOptions: {
      input: {
        main: resolve(root, 'index.html'),
        ...Object.fromEntries(
          sketches.map((name) => [name, resolve(root, 'folder', name, 'index.html')]),
        ),
        ...Object.fromEntries(
          subSketches.map((path) => [
            path.replace(/[\\/]/g, '-'),
            resolve(root, 'folder', path, 'index.html'),
          ]),
        ),
        ...Object.fromEntries(
          extraPages.map((file) => [
            file.replace(/[\\/]/g, '-').replace(/\.html$/, ''),
            resolve(root, 'folder', file),
          ]),
        ),
      },
    },
  },
})
