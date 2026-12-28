import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'
import { forgotSchema } from '../schemas/auth'
import { api } from '../services/api'
import { Field, FormMessage } from '../components/form/Fields'
import { AuthCard } from './AuthCard'

export default function ForgotPassword() {
  usePageTitle('Reset password')
  const [sent, setSent] = useState(false)
  const [failure, setFailure] = useState('')
  const { register, handleSubmit, formState } = useForm({ resolver: zodResolver(forgotSchema) })

  const submit = handleSubmit(async (values) => {
    setFailure('')
    try {
      await api('/auth/forgot-password', values)
      setSent(true)
    } catch (error) {
      setFailure((error as Error).message)
    }
  })

  return (
    <AuthCard title="Reset your password">
      {sent ? (
        <FormMessage kind="success">
          If that address belongs to a staff account, a reset link is on its way. No email after a few minutes? Ask your Super Admin to reset the password.
        </FormMessage>
      ) : (
        <form onSubmit={submit} noValidate className="grid gap-4">
          <FormMessage kind="error">{failure}</FormMessage>
          <Field label="Email" type="email" autoComplete="username" error={formState.errors.email?.message} {...register('email')} />
          <button type="submit" className="btn btn-primary w-full" disabled={formState.isSubmitting}>
            Send reset link
          </button>
        </form>
      )}
      <Link to="/admin/login" className="mt-4 inline-block py-1 font-semibold underline">
        Back to sign in
      </Link>
    </AuthCard>
  )
}
