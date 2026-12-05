import { defineConfig } from 'vite'

// Vite 8 builds with Rolldown and Oxc, not esbuild, so esbuild's options do
// nothing. Rolldown can drop console.log calls instead: it treats them as
// calls with no effect, and removes them. console.error and console.warn stay.
// (build.rolldownOptions.output.minify.compress.dropConsole would drop them all.)
export default defineConfig({
  build: {
    target: 'es2022',
    rolldownOptions: {
      treeshake: { manualPureFunctions: ['console.log'] },
    },
  },
})
