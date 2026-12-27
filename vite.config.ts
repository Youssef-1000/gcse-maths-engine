import { workingAssets } from './scripts/working-assets.ts'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    manifest: true,
    license: { fileName: 'third-party.md' },
    rolldownOptions: {
      input: ['index.html', 'youssef-bentley/index.html'],
      output: {
        // Avoid a separate request for each small shared helper or icon.
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            // Keep the shared maths helpers with the already eager dependencies.
            { name: 'runtime', tags: ['$initial'], test: /node_modules|engine\/core\.ts/ },
            { name: 'activity-ui', test: /CopyLink\.tsx|icons\/(chevron-right|file-text|link-horizontal|check|copy|arrow-left|lightbulb)\.mjs/ },
            { name: 'syllabus', test: /\/(igcse-topics|topic-links)\.ts$/ },
            { name: 'frequencies', test: /\/(question-topics|appearances)\.ts$|\/topic-ui\.tsx$/ },
          ],
        },
      },
    },
  },
  plugins: [
    workingAssets(),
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
