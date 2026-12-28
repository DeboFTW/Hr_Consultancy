import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'
import { loginSchema } from '../schemas/auth'
import { api } from '../services/api'
import { Field, FormMessage } from '../components/form/Fields'
import { AuthCard } from './AuthCard'

export default function Login() {
  usePageTitle('Staff sign in')
  const navigate = useNavigate()
  const [failure, setFailure] = useState('')
  const { register, handleSubmit, formState } = useForm({ resolver: zodResolver(loginSchema) })

  const submit = handleSubmit(async (values) => {
    setFailure('')
    try {
      await api('/auth/login', values)
      navigate('/admin', { replace: true })
    } catch (error) {
      setFailure((error as Error).message)
    }
  })

  return (
    <AuthCard title="Staff sign in">
      <form onSubmit={submit} noValidate className="grid gap-4">
        <FormMessage kind="error">{failure}</FormMessage>
        <Field label="Email" type="email" autoComplete="username" error={formState.errors.email?.message} {...register('email')} />
        <Field label="Password" type="password" autoComplete="current-password" error={formState.errors.password?.message} {...register('password')} />
        <button type="submit" className="btn btn-primary w-full" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <Link to="/admin/forgot-password" className="mt-4 inline-block py-1 font-semibold underline">
        Forgot password?
      </Link>
    </AuthCard>
  )
}
