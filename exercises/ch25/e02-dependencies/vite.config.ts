import { defineConfig } from 'vite-plus'

// Exercise 25.2: the departures library is 75 kB, for one function. Run
// npx vp pack and look at dist/index.mjs. Then make the library use the
// date-fns its users install, instead of carrying a copy of its own.
export default defineConfig({
  fmt: { semi: false, singleQuote: true },
  pack: {
    dts: true,
    exports: true,
  },
})
