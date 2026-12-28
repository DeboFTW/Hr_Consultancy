import type { Env } from '../../config/env'
import { unwrap } from '../../utils/errors'
import { adminClient } from '../../utils/supabase'
import { removeResumes } from '../resumes/service'

/** Daily job. Its database queries also count as project activity. */
export async function runMaintenance(env: Env) {
  const admin = adminClient(env)
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const orphans = unwrap(
    await admin.from('resumes').select('id, storage_path').is('candidate_id', null).lt('created_at', dayAgo).limit(100),
  )
  await removeResumes(admin, orphans)
  const flagged = unwrap(await admin.rpc('flag_retention')) as number
  console.log(`Maintenance: removed ${orphans.length} unattached uploads, flagged ${flagged} candidates for review.`)
  return { removed: orphans.length, flagged }
}
