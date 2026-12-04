import { defineConfig } from 'vite'

// 1.3 The yard moves
//
// The volunteers keep the site in the `site/` folder, next to this file.
// Configure Vite so that:
//
//   - the project root is `site/`, where index.html is;
//   - `vite build` writes the output to `dist/` next to THIS file,
//     not to `site/dist/`;
//   - the build prints no warnings;
//   - it works whether Vite is run from this folder or from anywhere else,
//     such as the root of the repository.
//
// Then run `npm run check 1.3`.
export default defineConfig({})
