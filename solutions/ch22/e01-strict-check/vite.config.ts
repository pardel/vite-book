import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: { semi: false, singleQuote: true },
  lint: {
    // Oxlint's correctness rules find code that is wrong or useless. They
    // are warnings out of the box, and a warning does not fail vp check.
    categories: { correctness: 'error' },
    // typeAware lets rules use TypeScript's types; typeCheck reports type
    // errors. vp check checks types only with both.
    options: { typeAware: true, typeCheck: true },
  },
})
