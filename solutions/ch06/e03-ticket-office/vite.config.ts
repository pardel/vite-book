import { defineConfig } from 'vite'

// The ticket office's server (not ours) renders every page. It needs to
// know which files to put in its <script> and <link> tags.
export default defineConfig({
  // Start from the script itself: there is no index.html.
  input: 'src/main.ts',
  build: {
    // Write .vite/manifest.json, mapping src/main.ts to its hashed files.
    manifest: true,
  },
})
