import { Hono } from 'hono'
import { z } from 'zod'
import { employmentTypes, experienceBands, JOBS_PER_PAGE, salarySteps } from '../../../../shared/jobs'
import type { Env } from '../../config/env'
import { ApiError, unwrap } from '../../utils/errors'
import { contains, words } from '../../utils/search'
import { publicClient } from '../../utils/supabase'
import { toPublicJob } from '../content/format'

// An unknown or malformed filter is ignored, so an old or hand-edited link still works.
const searchSchema = z.object({
  q: z.string().max(100).catch(''),
  location: z.string().max(80).catch(''),
  industry: z.string().max(60).catch(''),
  type: z.enum(Object.keys(employmentTypes) as [keyof typeof employmentTypes]).optional().catch(undefined),
  experience: z.enum(Object.keys(experienceBands) as [keyof typeof experienceBands]).optional().catch(undefined),
  salary: z.coerce.number().refine((n) => (salarySteps as readonly number[]).includes(n)).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(1000).catch(1),
})

const listColumns =
  'id, title, location, experience_min, experience_max, employment_type, salary_min, salary_max, company_name, confidential, industry_name, published_at, is_demo'

const card = (row: any) => ({
  ...toPublicJob(row),
  company: row.confidential ? 'Confidential' : (row.company_name ?? undefined),
  industry: row.industry_name ?? undefined,
  isDemo: row.is_demo as boolean,
})

export const jobRoutes = new Hono<{ Bindings: Env }>()
  .get('/jobs', async (c) => {
    const search = searchSchema.parse(c.req.query())
    let query = publicClient(c.env).from('public_jobs').select(listColumns, { count: 'exact' })

    // Every word must appear somewhere in the job.
    for (const word of words(search.q)) query = query.ilike('search_text', contains(word))
    if (search.location.trim()) query = query.ilike('location', contains(search.location.trim()))
    if (search.industry) query = query.eq('industry_slug', search.industry)
    if (search.type) query = query.eq('employment_type', search.type)
    if (search.experience) {
      const { min, max } = experienceBands[search.experience]
      query = query.lte('experience_min', max).or(`experience_max.is.null,experience_max.gte.${min}`)
    }
    if (search.salary) {
      const rupees = search.salary * 100_000
      // Jobs that do not state a salary are left out of a salary search.
      query = query.or(`salary_max.gte.${rupees},and(salary_max.is.null,salary_min.gte.${rupees})`)
    }

    const from = (search.page - 1) * JOBS_PER_PAGE
    const { data, count, error } = await query
      .order('published_at', { ascending: false })
      .order('id')
      .range(from, from + JOBS_PER_PAGE - 1)
    // PGRST103: a page past the end.
    if (error && error.code !== 'PGRST103') throw error

    c.header('Cache-Control', 'public, max-age=60')
    return c.json({ jobs: (data ?? []).map(card), total: count ?? 0, page: search.page, perPage: JOBS_PER_PAGE })
  })
  .get('/jobs/:id', async (c) => {
    const id = z.uuid().safeParse(c.req.param('id'))
    const rows = id.success ? unwrap(await publicClient(c.env).from('public_jobs').select('*').eq('id', id.data)) : []
    const row = rows[0]
    if (!row) throw new ApiError(404, 'This job is no longer open.')
    c.header('Cache-Control', 'public, max-age=60')
    return c.json({
      ...card(row),
      description: row.description,
      responsibilities: row.responsibilities,
      requirements: row.requirements,
      skills: row.skills,
      deadline: row.deadline,
    })
  })
