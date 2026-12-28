import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'
import { resetSchema } from '../schemas/auth'
import { api } from '../services/api'
import { Field, FormMessage } from '../components/form/Fields'
import { AuthCard } from './AuthCard'

export default function ResetPassword() {
  usePageTitle('Choose a new password')
  const location = useLocation()
  const navigate = useNavigate()
  // The email link carries the token after "#", which never reaches server logs.
  const [accessToken] = useState(() => new URLSearchParams(location.hash.slice(1)).get('access_token'))
  const [done, setDone] = useState(false)
  const [failure, setFailure] = useState('')
  const { register, handleSubmit, formState } = useForm({ resolver: zodResolver(resetSchema) })

  useEffect(() => {
    if (location.hash) navigate(location.pathname, { replace: true }) // drop the token from history
  }, [location, navigate])

  const submit = handleSubmit(async ({ password }) => {
    setFailure('')
    try {
      await api('/auth/reset-password', { accessToken, password })
      setDone(true)
    } catch (error) {
      setFailure((error as Error).message)
    }
  })

  return (
    <AuthCard title="Choose a new password">
      {done ? (
        <FormMessage kind="success">Your password has been changed. Sign in with the new one.</FormMessage>
      ) : !accessToken ? (
        <FormMessage kind="error">This reset link is invalid or has expired. Request a new one.</FormMessage>
      ) : (
        <form onSubmit={submit} noValidate className="grid gap-4">
          <FormMessage kind="error">{failure}</FormMessage>
          <Field label="New password" type="password" autoComplete="new-password" error={formState.errors.password?.message} {...register('password')} />
          <Field label="Repeat new password" type="password" autoComplete="new-password" error={formState.errors.confirm?.message} {...register('confirm')} />
          <button type="submit" className="btn btn-primary w-full" disabled={formState.isSubmitting}>
            Save password
          </button>
        </form>
      )}
      <div className="mt-4 flex flex-wrap gap-x-5">
        <Link to="/admin/login" className="py-1 font-semibold underline">Sign in</Link>
        {!done && <Link to="/admin/forgot-password" className="py-1 font-semibold underline">New link</Link>}
      </div>
    </AuthCard>
  )
}
