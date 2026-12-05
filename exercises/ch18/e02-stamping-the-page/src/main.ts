const edition = document.querySelector<HTMLMetaElement>('meta[name="larkspur:edition"]')?.content
document.querySelector('#app')!.insertAdjacentHTML('beforeend', `<p>Timetable edition ${edition ?? 'unknown'}</p>`)
