# Verdict: the Edgware departures board

Decision: **Not ready.** The Northern Heights can take it over once the feed key is out of the page and has been replaced. The rest is small, and two of the defects are already fixed.

## Must fix before the Northern Heights takes it over

- **`.env:4` and `src/feed.ts:6`: the feed key is published.** Every `VITE_` variable is written into the script that every visitor downloads, so `VITE_FEED_KEY` is in `dist/assets/` as plain text, and `.env` says that the key can also change the feed. Anyone who opens the board can change what every Edgware screen shows. The key has to be replaced, not only removed, because every copy of the script already served has it. The page should fetch from a small endpoint on Edgware's own server, which adds the key itself. (Chapter 5)
- **There is no `.gitignore`.** `.env`, with the key in it, is in the repository, with `node_modules/` and `dist/` beside it. Add one before the next commit, and treat the key as published in the repository's history as well.
- **`src/board.ts:13` sorted the departures as text** (fixed). The feed's hours have no leading zero, so "10:15" sorted before "9:05", and every morning the board showed the wrong next train until ten o'clock. There is now a test of Edgware's report, and it fails on the old code. (Chapter 14)
- **`vite.config.ts:10` and `src/render.test.ts:1`: `npm run ready` failed on a fresh clone** (fixed). The `manualChunks` object fails Vite 8's build, and the board's DOM test had no DOM. The README says `ready` is run before every deploy, which cannot have been true since Vite 8. (Chapters 7, 14 and 31)

## Also raised, not blocking

- **`vite.config.ts:6`: `sourcemap: true` publishes the source** next to the script, with every comment in it. `'hidden'` keeps the maps for error reports without serving them. (Chapter 6)
- **`src/main.ts:11`: every error becomes "Live departures are not available".** A typo in the code and a feed that is down look the same, and nothing is logged. Catch what is expected (the feed's errors), and let the rest be seen. (Chapter 12)
- **`package.json:10`: nothing checks the types.** Vite does not, and `ready` runs only the tests and the build. Add `tsc --noEmit`, with `typescript` as a dev dependency, or move the project to Vite+ and `vp check`. (Chapters 1 and 22)
- **`README.md:8`: "`dist/` is copied to the web server as it is."** Ask how the server caches it: `index.html` must be revalidated, and only hashed files may be cached as immutable. (Chapter 9)

## What was done well

- The board's logic is in `board.ts`, separate from the page, so it can be, and is, tested without a browser.
- The tests that exist say what they check in their names, and check the rules: cancelled wins over late, and sorting does not change the list it was given.
- The page says something useful when the feed is down, rather than showing an empty table.
- date-fns was meant to be in a chunk of its own, for caching, which is still right in Vite 8, written differently.
