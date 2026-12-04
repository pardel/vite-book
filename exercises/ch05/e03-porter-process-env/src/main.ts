const api = process.env.TICKETS_API_URL

const list = document.querySelector('#availability')!
list.innerHTML = `<li>Live seat counts from <code>${api}</code> appear here.</li>`
