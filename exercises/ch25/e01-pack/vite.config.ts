import { defineConfig } from 'vite-plus'

// Exercise 25.1: Fernhaven's ticket machines run an old Node program that
// uses require(). Larkspur's new board uses import, and TypeScript.
//
// Make vp pack build the library for both, with type declarations, and
// write the exports map in package.json to match what it builds.
export default defineConfig({
  fmt: { semi: false, singleQuote: true },
  pack: {},
})
