/* The internal pages: the design system's catalogue, and whatever is being tried out. Every .html in internal/ is one; to add a page, add its
 * file. `npm run dev` serves them at /internal/<name>.html, and `npm run build:internal` writes them to dist-internal/ at the same
 * addresses, with no service worker. The clock's own build (vite.config.js) knows nothing about them. */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const path = to => fileURLToPath(new URL(to, import.meta.url))
const pages = readdirSync(path('./internal')).filter(file => file.endsWith('.html'))

export default defineConfig({
  plugins: [vue(), licenses()],
  css: { preprocessorOptions: { scss: { api: 'modern' } } },
  resolve: { alias: { '@': path('./src') } },
  build: {
    outDir: 'dist-internal',
    rollupOptions: { input: Object.fromEntries(pages.map(file => [file.slice(0, -5), path(`./internal/${file}`)])) }
  }
})

/** licenses.txt: the licence of every package in the build, as their authors ask of whoever hands it out. The fonts come in through CSS,
 *  so they are taken from package.json. */
function licenses() {
  return {
    name: 'licenses',
    generateBundle(_, bundle) {
      const { dependencies } = JSON.parse(readFileSync(path('./package.json'), 'utf8'))
      const folders = new Set(Object.keys(dependencies).filter(name => name.startsWith('@fontsource')).map(name => path(`./node_modules/${name}`)))
      for (const chunk of Object.values(bundle)) for (const id of Object.keys(chunk.modules ?? {})) {
        const folder = id.replace(/^\0/, '').match(/^(.*\/node_modules\/(?:@[^/]+\/)?[^/]+)\//)?.[1]
        if (folder && existsSync(`${folder}/package.json`)) folders.add(folder)
      }
      const texts = [...folders].map(folder => {
        const { name, version, license } = JSON.parse(readFileSync(`${folder}/package.json`, 'utf8'))
        const file = readdirSync(folder).find(entry => /^licen[cs]e/i.test(entry))
        return `${name} ${version} (${license})\n\n${file ? readFileSync(`${folder}/${file}`, 'utf8').trim() : 'Its package carries no licence text.'}`
      })
      this.emitFile({ type: 'asset', fileName: 'licenses.txt', source: texts.sort().join(`\n\n${'-'.repeat(80)}\n\n`) + '\n' })
    }
  }
}
