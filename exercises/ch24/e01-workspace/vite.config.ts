import { defineConfig } from 'vite-plus'

// The settings every station shares: formatting, and the check.
//
// Exercise 24.1: make this folder a workspace with two packages, the
// site (apps/site) and the fares library (packages/fares), and make the
// site depend on the library, so that `npx vp run -r build` builds the
// library first, then the site.
export default defineConfig({
  fmt: { semi: false, singleQuote: true },
  lint: {
    categories: { correctness: 'error' },
    options: { typeAware: true, typeCheck: true },
  },
})
