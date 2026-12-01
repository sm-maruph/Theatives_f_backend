import { createServer } from 'node:http'
import { route } from './routes/api.mjs'

const port = Number(process.env.API_PORT || 5174)
const server = createServer(route)
server.listen(port, '127.0.0.1', () => {
  const actualPort = server.address().port
  console.log('Finance API listening on http://127.0.0.1:' + actualPort)
  process.send?.(actualPort)
})
if (process.send) process.on('disconnect', () => process.exit())
