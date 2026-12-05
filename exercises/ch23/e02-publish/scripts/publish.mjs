// Sends dist/ to the railway's web server. (Here, it writes a line to
// published.log instead: the web server does not need to know about this
// course.)
import { appendFileSync, readdirSync } from 'node:fs'

const files = readdirSync('dist', { recursive: true }).length
const line = `${new Date().toISOString()} published ${files} files\n`
appendFileSync('published.log', line)
console.log(`Published ${files} files to northern-heights.example`)
