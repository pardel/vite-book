import { defineConfig } from 'vite'

// The journey planner. Its tests are configured in vitest.config.ts, and
// its formatting in .prettierrc.
//
// Exercise 21.1: make this the project's only configuration file. Import
// defineConfig from 'vite-plus', move the test settings into a `test`
// block and the formatting settings into an `fmt` block, and delete
// vitest.config.ts and .prettierrc. Then change the scripts in
// package.json to use vp.
export default defineConfig({
  base: '/journeys/',
})
