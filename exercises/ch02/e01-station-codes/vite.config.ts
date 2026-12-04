import { defineConfig } from 'vite'

// 2.1 Station codes
//
// src/main.ts imports from '@stations/codes'. Teach Vite that
// '@stations' means the src/stations folder, so that both the dev server
// (`npm run yard 2.1`) and the build can resolve it. Then run
// `npm run check 2.1`.
export default defineConfig({})
