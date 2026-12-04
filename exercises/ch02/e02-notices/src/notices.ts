// 2.2 Notices
//
// Every notice is a Markdown file in ./notices, named
// YYYY-MM-DD-some-words.md. The first line is "# The title" and the rest
// is the body.
//
// Write loadNotices() so that the page always shows every file in that
// folder, newest first, without a list of file names anywhere in the code.
// The code runs in the browser, so it cannot read the disk: let Vite find
// the files at build time with import.meta.glob.

export interface Notice {
  /** "YYYY-MM-DD", from the file name. */
  date: string
  /** The first line, without the "# ". */
  title: string
  /** Everything after the first line, trimmed. */
  body: string
}

/** Every notice, newest first. */
export function loadNotices(): Notice[] {
  throw new Error('Not built yet: loadNotices (exercise 2.2)')
}
