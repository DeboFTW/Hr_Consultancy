// Creates a staff account, or resets its password with --reset. No public sign-up exists.
//
//   SUPABASE_URL=... SUPABASE_SECRET_KEY=... \
//   npm run create-admin -w backend -- --email a@b.com --name "Full Name" [--role super_admin] [--reset]
//
// The temporary password is printed once. Change it with "Forgot password", or keep it safe.
import { createClient } from '@supabase/supabase-js'
import { randomBytes } from 'node:crypto'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    email: { type: 'string' },
    name: { type: 'string' },
    role: { type: 'string', default: 'super_admin' },
    reset: { type: 'boolean', default: false },
  },
})
const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env
const fail = (message) => {
  console.error(message)
  process.exit(1)
}
if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) fail('Set SUPABASE_URL and SUPABASE_SECRET_KEY.')
if (!values.email || (!values.reset && !values.name)) fail('Use --email and --name (name not needed with --reset).')

const db = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } })
const ok = ({ data, error }) => (error ? fail(error.message) : data)
const email = values.email.toLowerCase()
const password = `${randomBytes(15).toString('base64url')}7a`

const profile = ok(await db.from('profiles').select('id').eq('email', email).maybeSingle())

if (values.reset) {
  if (!profile) fail('No staff account has that email.')
  ok(await db.auth.admin.updateUserById(profile.id, { password }))
} else {
  if (profile) fail('That account exists. Use --reset to set a new password.')
  const role = ok(await db.from('roles').select('id').eq('key', values.role).maybeSingle())
  if (!role) fail('Role must be super_admin, hr_admin or recruiter.')
  const { user } = ok(await db.auth.admin.createUser({ email, password, email_confirm: true }))
  ok(await db.from('profiles').insert({ id: user.id, email, full_name: values.name }))
  ok(await db.from('user_roles').insert({ user_id: user.id, role_id: role.id }))
}
console.log(`${values.reset ? 'Password reset' : 'Account created'} for ${email}`)
console.log(`Temporary password: ${password}`)
