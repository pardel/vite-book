/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  test: {
    // Put every vi.spyOn back as it was after each test.
    restoreMocks: true,
  },
})
