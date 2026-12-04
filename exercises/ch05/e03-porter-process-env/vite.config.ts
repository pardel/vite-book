import { defineConfig, loadEnv } from 'vite'

// Make the environment available to the app as process.env, as usual.
export default defineConfig(({ mode }) => ({
  define: {
    'process.env': JSON.stringify(loadEnv(mode, process.cwd(), '')),
  },
}))
