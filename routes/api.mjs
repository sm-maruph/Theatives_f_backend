import { login, logout, owner } from '../controllers/admin.mjs'
import { finance } from '../controllers/finance.mjs'

function json(res, status, body) {
  res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'})
  res.end(JSON.stringify(body))
}

async function readJson(req, limit) {
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) {
    throw Object.assign(new Error('Expected application/json.'), {status: 415})
  }
  let size = 0
  const chunks = []
  for await (const chunk of req.iterator({destroyOnReturn: false})) {
    size += chunk.length
    if (size > limit) throw Object.assign(new Error('Request too large.'), {status: 413})
    chunks.push(chunk)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString())
  } catch {
    throw Object.assign(new Error('Invalid JSON.'), {status: 400})
  }
}

export async function route(req, res) {
  try {
    const path = new URL(req.url, 'http://localhost').pathname
    if (path === '/admin/api/login' && req.method === 'POST') return await login(req, res, json, readJson)
    if (path === '/admin/api/logout' && req.method === 'POST') return logout(req, res, json)
    if (!['/admin/api/session','/admin/api/finance'].includes(path)) return json(res, 404, {error: 'Route not found.'})
    const id = owner(req)
    if (!id) return json(res, 401, {error: 'Please sign in.'})
    if (path === '/admin/api/session') {
      return req.method === 'GET' ? json(res, 200, {signedIn: true}) : json(res, 405, {error: 'Method not allowed.'})
    }
    return await finance(req, res, json, readJson, id)
  } catch (error) {
    if (error.status) return json(res, error.status, {error: error.message})
    console.error(error.message)
    return json(res, 502, {error: 'Database unavailable. Check the Supabase configuration and schema.'})
  }
}
