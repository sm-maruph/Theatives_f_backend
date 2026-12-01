import { createHash, timingSafeEqual } from 'node:crypto'
import { createServer } from 'node:http'
import { route } from './routes/api.mjs'

const publicService = process.env.RENDER === 'true' && !process.send
const proxyKey = process.env.BACKEND_PROXY_KEY
const frontendOrigin = !process.send && process.env.FRONTEND_ORIGIN
if (frontendOrigin) {
  const url = new URL(frontendOrigin)
  if (url.origin !== frontendOrigin || !['http:', 'https:'].includes(url.protocol) || (publicService && url.protocol !== 'https:')) {
    throw new Error('Set FRONTEND_ORIGIN to your frontend origin without a path or trailing slash.')
  }
}
if (publicService && !proxyKey && !frontendOrigin) {
  throw new Error('Set FRONTEND_ORIGIN for a static frontend or BACKEND_PROXY_KEY for a Node frontend.')
}

const port = Number(publicService ? process.env.PORT || 10000 : process.env.API_PORT || 5174)
const host = publicService ? '0.0.0.0' : '127.0.0.1'
const digest = value => createHash('sha256').update(value).digest()
const expected = !process.send && proxyKey && digest(proxyKey)

const server = createServer((req, res) => {
  const fromProxy = expected && timingSafeEqual(expected, digest(req.headers['x-backend-proxy-key'] || ''))
  const fromFrontend = frontendOrigin && req.headers.origin === frontendOrigin
  if (frontendOrigin) res.setHeader('Vary', 'Origin')
  if ((expected || frontendOrigin) && !fromProxy && !fromFrontend) {
    res.writeHead(403, {'Content-Type': 'application/json', 'Cache-Control': 'no-store'})
    return res.end(JSON.stringify({error: 'Forbidden'}))
  }
  if (fromFrontend) {
    res.setHeader('Access-Control-Allow-Origin', frontendOrigin)
    res.setHeader('Access-Control-Allow-Credentials', 'true')
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      })
      return res.end()
    }
  }
  return route(req, res)
})

server.listen(port, host, () => {
  const actualPort = server.address().port
  console.log('Finance API listening on http://' + host + ':' + actualPort)
  process.send?.(actualPort)
})
if (process.send) process.on('disconnect', () => process.exit())
