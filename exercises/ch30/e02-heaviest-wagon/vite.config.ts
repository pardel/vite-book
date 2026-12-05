import { defineConfig } from 'vite'

// Exercise 30.2: the home page's script is far bigger than a page that
// shows one line of text needs to be.
//
// 1. Add Rolldown's bundle analyzer, so that `npx vite build --mode analyze`
//    writes a report of what is in the bundle. Only in that mode: the
//    report is written into dist/, and dist/ is published.
// 2. Read the report, and make the home page's script small.
export default defineConfig({})
