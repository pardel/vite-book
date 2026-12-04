import styles from './notices.module.css'

export interface Notice {
  date: string
  text: string
}

export function renderNotices(el: Element, notices: Notice[]): void {
  el.innerHTML = `<ul class="${styles.panel}">${notices
    .map((n) => `<li class="${styles.row}"><time>${n.date}</time> ${n.text}</li>`)
    .join('')}</ul>`
}
