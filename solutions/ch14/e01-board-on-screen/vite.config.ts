/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  test: {
    // The board draws into a page, so the tests need one.
    environment: 'jsdom',
  },
})
