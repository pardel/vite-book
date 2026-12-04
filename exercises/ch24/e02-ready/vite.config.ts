import { defineConfig } from 'vite-plus'

// The settings every station shares: formatting, and the check.
export default defineConfig({
  fmt: { semi: false, singleQuote: true },
  lint: {
    categories: { correctness: 'error' },
    options: { typeAware: true, typeCheck: true },
  },
})
