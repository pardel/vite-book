import { loadNotices } from './notices'

document.querySelector('#notices')!.innerHTML = loadNotices()
  .map((n) => `<article><h2>${n.title}</h2><p><time>${n.date}</time></p><p>${n.body}</p></article>`)
  .join('')
