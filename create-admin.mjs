import { randomBytes } from 'node:crypto'
import { hashPassword, supabase } from './database.mjs'

const email = process.argv[2]?.trim().toLowerCase()
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Usage: npm run admin:create -- you@example.com')
  process.exit(1)
}

try {
  const password = randomBytes(24).toString('base64url')
  await supabase('finance_admins?on_conflict=email', {
    method: 'POST',
    headers: {Prefer: 'resolution=merge-duplicates,return=minimal'},
    body: JSON.stringify({email, password_hash: await hashPassword(password), active: true}),
  })
  console.log('Admin password for ' + email + ': ' + password)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
