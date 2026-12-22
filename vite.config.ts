import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    license: { fileName: 'third-party.md' },
    rolldownOptions: { input: ['index.html', 'youssef-bentley/index.html'] },
  },
  plugins: [
    {
      name: 'site-files',
      generateBundle() {
        for (const [fileName, path] of [
          ['CNAME', 'CNAME'],
          ['LICENSE', 'LICENSE'],
          ['dm-sans-license.txt', 'node_modules/@fontsource-variable/dm-sans/LICENSE'],
        ]) {
          this.emitFile({ type: 'asset', fileName, source: readFileSync(path) })
        }
      },
    },
  ],
})
