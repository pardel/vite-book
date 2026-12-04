import { bundleAnalyzerPlugin } from 'rolldown/experimental'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  build: {
    rolldownOptions: {
      // `vite build --mode analyze` writes dist/analyze-data.md as well.
      plugins: mode === 'analyze' ? [bundleAnalyzerPlugin({ format: 'md' })] : [],
    },
  },
}))
