const api = import.meta.env.VITE_TICKETS_API_URL

const list = document.querySelector('#availability')!
list.innerHTML = `<li>Live seat counts from <code>${api}</code> appear here.</li>`
