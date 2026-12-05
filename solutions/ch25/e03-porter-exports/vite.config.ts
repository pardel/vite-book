import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: { semi: false, singleQuote: true },
  pack: {
    format: ['esm', 'cjs'],
    dts: true,
    // The exports map is written from what was built, so it cannot point
    // at a file the build does not write.
    exports: true,
    // And the package is checked as npm would publish it. (publint is a
    // devDependency of the course; a project installs it itself.)
    publint: true,
  },
})
