import { z } from 'zod'

// The server checks these again; this copy gives quick feedback.
const email = z.email('Enter a valid email address.')

export const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password.') })
export const forgotSchema = z.object({ email })
export const resetSchema = z
  .object({
    password: z
      .string()
      .min(10, 'Use at least 10 characters.')
      .max(72, 'Use at most 72 characters.')
      .regex(/[a-z]/i, 'Include a letter.')
      .regex(/\d/, 'Include a number.'),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'The passwords do not match.' })
