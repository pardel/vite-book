// 2.3 One field
//
// The office keeps everything about the line in line.json, including
// staff phone numbers that must not be published. This page only needs
// two fields, but the build puts the whole file into the JavaScript that
// every visitor downloads. Check for yourself:
//
//   npx vite build exercises/ch02/e03-one-field
//
// then look inside dist/assets/*.js.
//
// Change the import below so that only the two fields this page uses end
// up in the build. Keep reading them from line.json.
import line from './line.json'

document.querySelector('#name')!.textContent = line.name
document.querySelector('#reopens')!.textContent = `Reopening ${line.reopens}`
