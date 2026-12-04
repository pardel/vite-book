import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: { semi: false, singleQuote: true },
  pack: {
    // ES modules for import, CommonJS for require().
    format: ['esm', 'cjs'],
    // index.d.mts and index.d.cts, for TypeScript users of each.
    dts: true,
    // Write package.json's exports, main, module and types to match.
    exports: true,
  },
})
