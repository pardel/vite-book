import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: { semi: false, singleQuote: true },
  lint: {
    categories: { correctness: 'error' },
    options: { typeAware: true, typeCheck: true },
  },
})
