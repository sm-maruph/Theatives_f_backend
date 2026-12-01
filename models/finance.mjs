import { supabase } from '../database.mjs'

export async function readBook(owner) {
  const query = new URLSearchParams({owner_id: 'eq.' + owner, select: 'data,revision'})
  return (await supabase('finance_books?' + query))[0] ?? {data: {}, revision: 0}
}

export async function writeBook(owner, revision, data) {
  if (revision === 0) {
    const rows = await supabase('finance_books?on_conflict=owner_id', {
      method: 'POST', headers: {Prefer: 'resolution=ignore-duplicates,return=representation'},
      body: JSON.stringify({owner_id: owner, data}),
    })
    return rows[0]?.revision
  }
  const query = new URLSearchParams({owner_id: 'eq.' + owner, revision: 'eq.' + revision, select: 'revision'})
  const rows = await supabase('finance_books?' + query, {
    method: 'PATCH', headers: {Prefer: 'return=representation'},
    body: JSON.stringify({data, revision: revision + 1}),
  })
  return rows[0]?.revision
}
