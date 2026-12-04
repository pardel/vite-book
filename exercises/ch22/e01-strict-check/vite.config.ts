import { defineConfig } from 'vite-plus'

// Exercise 22.1: make vp check fail on the two kinds of problem in src/,
// then fix them.
//
// - A likely bug that Oxlint finds should fail the check, not only warn.
// - A type error should fail the check. Out of the box, vp check does not
//   check types at all.
export default defineConfig({
  fmt: { semi: false, singleQuote: true },
  lint: {},
})
