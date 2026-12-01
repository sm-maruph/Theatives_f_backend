import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { loadEnvFile } from 'node:process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

try {
  loadEnvFile(fileURLToPath(new URL('./.env', import.meta.url)))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}

const derive = promisify(scrypt)
const key = process.env.SUPABASE_SECRET_KEY
const project = process.env.SUPABASE_URL
const dummyHash = '0'.repeat(32) + ':' + '0'.repeat(128)
export const configured = Boolean(key && project)

export async function supabase(path, options = {}) {
  if (!configured) throw new Error('Supabase configuration is missing')
  const response = await fetch(new URL('/rest/v1/' + path, project), {
    ...options,
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    headers: {
      apikey: key,
      ...(key.startsWith('eyJ') ? {Authorization: 'Bearer ' + key} : {}),
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  if (!response.ok) throw new Error('Supabase Data API returned HTTP ' + response.status)
  const body = await response.text()
  return body ? JSON.parse(body) : null
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  return salt + ':' + (await derive(password, salt, 64)).toString('hex')
}

export async function verifyPassword(password, stored = dummyHash) {
  const [salt, hash] = stored.split(':')
  return timingSafeEqual(await derive(password, salt, 64), Buffer.from(hash, 'hex'))
}
