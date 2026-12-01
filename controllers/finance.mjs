import { readBook, writeBook } from '../models/finance.mjs'

const collections = ['invoices', 'transactions', 'subscriptions', 'projects']
const validRecord = row => row && typeof row.id === 'string'
  && ['date', 'due', 'next'].every(key => row[key] == null || typeof row[key] === 'string')
  && Object.values(row).every(value => value === null || ['number', 'string', 'boolean'].includes(typeof value))

export async function finance(req, res, json, readJson, owner) {
  if (req.method === 'GET') return json(res, 200, await readBook(owner))
  if (req.method !== 'PUT') return json(res, 405, {error: 'Method not allowed.'})
  const {data, revision} = await readJson(req, 5 * 1024 * 1024) ?? {}
  if (!Number.isSafeInteger(revision) || revision < 0 || !data
    || !collections.every(key => Array.isArray(data[key]) && data[key].every(validRecord))) {
    return json(res, 400, {error: 'Invalid finance records.'})
  }
  const next = await writeBook(owner, revision, data)
  if (!next) return json(res, 409, {error: 'Records changed in another tab. Reload before saving again.'})
  return json(res, 200, {revision: next})
}
