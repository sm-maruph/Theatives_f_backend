import { randomBytes } from 'node:crypto'
import { configured, verifyPassword } from '../database.mjs'
import { findAdmin } from '../models/admin.mjs'

const duration = 8 * 60 * 60
const sessions = new Map()
const cookieAttributes = '; Path=/admin; HttpOnly; SameSite=Strict'
  + (process.env.RENDER === 'true' ? '; Secure' : '') + '; Max-Age='

function token(req) {
  if (req.useBearerSession) return /^Bearer ([\w-]+)$/i.exec(req.headers.authorization || '')?.[1]
  return /(?:^|;\s*)theatives_admin=([\w-]+)/.exec(req.headers.cookie || '')?.[1]
}

export function owner(req) {
  const session = sessions.get(token(req))
  if (session?.expires > Date.now()) return session.owner
  sessions.delete(token(req))
}

export async function login(req, res, json, readJson) {
  if (!configured) return json(res, 503, {error: 'Configure Supabase in backend/.env.'})
  const {email, password} = await readJson(req, 4096) ?? {}
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return json(res, 400, {error: 'Enter your email and password.'})
  }
  const account = await findAdmin(email.trim().toLowerCase())
  const matches = await verifyPassword(password, account?.password_hash)
  if (!account || !matches) return json(res, 401, {error: 'Incorrect email or password.'})
  const now = Date.now()
  for (const [id, session] of sessions) {
    if (session.expires <= now) sessions.delete(id)
  }
  sessions.delete(token(req))
  const id = randomBytes(32).toString('base64url')
  sessions.set(id, {owner: account.id, expires: now + duration * 1000})
  if (req.useBearerSession) return json(res, 200, {signedIn: true, token: id})
  res.setHeader('Set-Cookie', 'theatives_admin=' + id + cookieAttributes + duration)
  return json(res, 200, {signedIn: true})
}

export function logout(req, res, json) {
  sessions.delete(token(req))
  if (!req.useBearerSession) res.setHeader('Set-Cookie', 'theatives_admin=' + cookieAttributes + '0')
  return json(res, 200, {signedIn: false})
}