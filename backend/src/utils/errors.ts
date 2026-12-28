import { HTTPException } from 'hono/http-exception'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import type { z } from 'zod'

/** An error whose message is safe to show to the client. */
export class ApiError extends HTTPException {
  constructor(status: ContentfulStatusCode, message: string) {
    super(status, { message })
  }
}

export async function parseBody<T extends z.ZodType>(req: { json(): Promise<unknown> }, schema: T): Promise<z.infer<T>> {
  const body = await req.json().catch(() => {
    throw new ApiError(400, 'The request body is not valid JSON.')
  })
  const result = schema.safeParse(body)
  if (!result.success) throw new ApiError(400, result.error.issues[0]?.message ?? 'Invalid request.')
  return result.data
}

/** Throws on a Supabase error so that details are logged, never returned. */
export function unwrap<T>({ data, error }: { data: T; error: unknown }): NonNullable<T> {
  if (error) throw error
  return data as NonNullable<T>
}
