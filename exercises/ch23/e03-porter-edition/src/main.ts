declare const __EDITION__: string

const app = document.querySelector('#app')!
app.innerHTML = `<h1>The ${__EDITION__} timetable</h1>`
