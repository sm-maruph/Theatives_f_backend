import { supabase } from '../database.mjs'

export async function findAdmin(email) {
  const query = new URLSearchParams({email: 'eq.' + email, active: 'eq.true', select: 'id,password_hash', limit: '1'})
  return (await supabase('finance_admins?' + query))[0]
}
