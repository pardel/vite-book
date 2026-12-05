import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: { semi: false, singleQuote: true },
  lint: {
    categories: { correctness: 'error' },
    rules: {
      // A comment that turns off every rule in a file.
      'unicorn/no-abusive-eslint-disable': 'error',
      // TypeScript's ignore comment, and expect-error without a reason.
      'typescript/ban-ts-comment': 'error',
    },
    options: {
      typeAware: true,
      typeCheck: true,
      // A disable comment that no longer disables anything.
      reportUnusedDisableDirectives: 'error',
    },
  },
})
