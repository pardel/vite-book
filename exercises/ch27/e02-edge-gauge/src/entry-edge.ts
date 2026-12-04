// The departure board as an edge function: a small server that the
// hosting company runs in many places at once, close to each passenger.
//
// It is not Node. There is no file system and no node_modules: the
// function is one file, uploaded on its own, that must contain all the
// code it needs. It answers requests through the standard fetch API.
import { format } from 'date-fns'
import { render } from './entry-server'

export default {
  async fetch(request: Request): Promise<Response> {
    const { status, html } = render(new URL(request.url).pathname)
    const stamp = `<p>Drawn at ${format(new Date(), 'HH:mm')} by the ${__RUNTIME__} server</p>`
    return new Response(html + stamp, { status, headers: { 'Content-Type': 'text/html' } })
  },
}
