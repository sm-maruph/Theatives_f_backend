import { createHash, timingSafeEqual } from 'node:crypto'
import { createServer } from 'node:http'
import { route } from './routes/api.mjs'

const publicService = process.env.RENDER === 'true' && !process.send
const proxyKey = process.env.BACKEND_PROXY_KEY
if (publicService && !proxyKey) throw new Error('Set BACKEND_PROXY_KEY on the backend service.')

const port = Number(publicService ? process.env.PORT || 10000 : process.env.API_PORT || 5174)
const host = publicService ? '0.0.0.0' : '127.0.0.1'
const digest = value => createHash('sha256').update(value).digest()
const expected = !process.send && proxyKey && digest(proxyKey)

const server = createServer((req, res) => {
  if (expected && !timingSafeEqual(expected, digest(req.headers['x-backend-proxy-key'] || ''))) {
    res.writeHead(403, {'Content-Type': 'application/json', 'Cache-Control': 'no-store'})
    return res.end(JSON.stringify({error: 'Forbidden'}))
  }
  return route(req, res)
})

server.listen(port, host, () => {
  const actualPort = server.address().port
  console.log('Finance API listening on http://' + host + ':' + actualPort)
  process.send?.(actualPort)
})
if (process.send) process.on('disconnect', () => process.exit())
