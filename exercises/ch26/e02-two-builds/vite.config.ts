import { defineConfig } from 'vite'

// A server-rendered site is two builds of the same code:
//
// - the client: index.html and what it loads, for the browser, in dist/client;
// - the server: src/entry-server.ts, for Node, in dist/server, as
//   dist/server/entry-server.js.
//
// `npx vite build`, with no other arguments, should write both.
export default defineConfig({})
