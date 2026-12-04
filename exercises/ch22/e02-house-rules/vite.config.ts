import { defineConfig } from 'vite-plus'

// Exercise 22.2: the railway's house rules, which code review has been
// enforcing by hand. Add them to the lint block as errors, and make the
// code follow them.
//
// 1. Always === and !==, never == or != (Oxlint's eqeqeq rule).
// 2. No console.log left in the code. console.error and console.warn are
//    allowed, for real problems (no-console, with an allow list).
// 3. No `any` that someone forgot to replace (typescript/no-explicit-any).
export default defineConfig({
  fmt: { semi: false, singleQuote: true },
  lint: {
    categories: { correctness: 'error' },
    options: { typeAware: true, typeCheck: true },
  },
})
