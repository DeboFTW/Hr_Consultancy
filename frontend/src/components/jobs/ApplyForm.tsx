import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { applicationSchema, CONSENT_TEXT, CONSENT_VERSION } from '../../../../shared/forms'
import { api } from '../../services/api'
import { Checkbox, Field, FormMessage, TextArea } from '../form/Fields'
import { Success } from '../form/Success'
import { useResume } from '../form/useResume'

export function ApplyForm({ jobId, title }: { jobId: string; title: string }) {
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(applicationSchema),
    defaultValues: { consent: false },
  })
  const [failure, setFailure] = useState('')
  const [reference, setReference] = useState('')
  const resume = useResume()
  const errors = formState.errors

  const submit = handleSubmit(
    async (values) => {
      setFailure('')
      try {
        const result = await resume.submitWith((uploadId) =>
          api<{ reference: string }>('/forms/application', { ...values, jobId, uploadId, consentVersion: CONSENT_VERSION }),
        )
        if (result) setReference(result.reference)
      } catch (error) {
        setFailure((error as Error).message)
      }
    },
    () => resume.check(),
  )

  if (reference) {
    return <Success reference={reference}>{`Your application for ${title} has been received.`}</Success>
  }
  return (
    <form onSubmit={submit} noValidate aria-label="Job application" className="card grid gap-4 bg-inverse p-5 sm:grid-cols-2 sm:p-6">
      <Field label="Name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
      <Field label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <Field label="Mobile" type="tel" autoComplete="tel" error={errors.mobile?.message} {...register('mobile')} />
      <Field label="Location" autoComplete="address-level2" error={errors.location?.message} {...register('location')} />
      <Field label="Total experience in years" inputMode="decimal" error={errors.experienceYears?.message} {...register('experienceYears')} />
      <Field label="Current company (optional)" error={errors.currentCompany?.message} {...register('currentCompany')} />
      <div className="sm:col-span-2">{resume.field}</div>
      <div className="sm:col-span-2">
        <TextArea label="Note (optional)" rows={4} error={errors.note?.message} {...register('note')} />
      </div>
      <div className="grid gap-3 sm:col-span-2">
        <Checkbox label={CONSENT_TEXT} error={errors.consent?.message} {...register('consent')} />
        <Link to="/privacy-policy" target="_blank" className="justify-self-start text-sm underline">Read the Privacy Policy</Link>
        {resume.widget}
        <FormMessage kind="error">{failure}</FormMessage>
        <button type="submit" className="btn btn-primary justify-self-start" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? 'Sending…' : 'Send application'}
        </button>
      </div>
    </form>
  )
}
