import { defineConfig } from 'vite-plus'

// The settings every package on the line shares: formatting, and the check.
export default defineConfig({
  fmt: { semi: false, singleQuote: true },
  lint: {
    categories: { correctness: 'error' },
    options: { typeAware: true, typeCheck: true },
  },
})
