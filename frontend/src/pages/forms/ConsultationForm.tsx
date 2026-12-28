import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { consultationSchema } from '../../../../shared/forms'
import { Field, FormMessage, TextArea } from '../../components/form/Fields'
import { Success } from '../../components/form/Success'
import { useSubmit } from '../../components/form/useSubmit'

export function ConsultationForm({ service }: { service: string }) {
  const { register, handleSubmit, formState, reset } = useForm({ resolver: zodResolver(consultationSchema) })
  const { send, reference, failure, widget, again } = useSubmit('/forms/consultation', { service })
  const errors = formState.errors

  if (reference) {
    return (
      <Success reference={reference} onAgain={() => (reset(), again())}>
        Your consultation request has been saved and our team will reply.
      </Success>
    )
  }
  return (
    <form onSubmit={handleSubmit(send)} noValidate aria-label="Consultation form" className="card grid gap-4 bg-inverse p-5 sm:grid-cols-2 sm:p-6">
      <Field label="Name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <Field label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <div className="sm:col-span-2">
        <Field label="Subject" error={errors.subject?.message} {...register('subject')} />
      </div>
      <div className="sm:col-span-2">
        <TextArea label="Message" error={errors.message?.message} {...register('message')} />
      </div>
      <div className="grid gap-3 sm:col-span-2">
        {widget}
        <FormMessage kind="error">{failure}</FormMessage>
        <p className="text-sm text-muted">
          We use these details to answer you. See the <Link to="/privacy-policy" className="underline">Privacy Policy</Link>.
        </p>
        <button type="submit" className="btn btn-primary justify-self-start" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? 'Sending…' : 'Request consultation'}
        </button>
      </div>
    </form>
  )
}
