import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// Vite knows nothing about .vue files: a plugin teaches it.
export default defineConfig({
  plugins: [vue()],
})
