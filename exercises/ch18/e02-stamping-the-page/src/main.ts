const edition = document.querySelector<HTMLMetaElement>('meta[name="northern-heights:edition"]')?.content
document.querySelector('#app')!.insertAdjacentHTML('beforeend', `<p>Timetable edition ${edition ?? 'unknown'}</p>`)
