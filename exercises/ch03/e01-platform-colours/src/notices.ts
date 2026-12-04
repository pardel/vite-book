import './notices.css'

export interface Notice {
  date: string
  text: string
}

export function renderNotices(el: Element, notices: Notice[]): void {
  el.innerHTML = `<ul class="panel">${notices
    .map((n) => `<li class="row"><time>${n.date}</time> ${n.text}</li>`)
    .join('')}</ul>`
}
