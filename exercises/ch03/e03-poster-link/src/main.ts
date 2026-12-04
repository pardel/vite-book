import timetable from './assets/timetable.pdf'

const link = document.querySelector<HTMLAnchorElement>('#download')!
link.href = timetable
