import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { contactSchema } from '../../../../shared/forms'
import { Field, FormMessage, TextArea } from '../../components/form/Fields'
import { Success } from '../../components/form/Success'
import { useSubmit } from '../../components/form/useSubmit'

export function ContactForm() {
  const { register, handleSubmit, formState, reset } = useForm({ resolver: zodResolver(contactSchema) })
  const { send, reference, failure, widget, again } = useSubmit('/forms/contact')
  const errors = formState.errors

  if (reference) {
    return (
      <Success reference={reference} onAgain={() => (reset(), again())}>
        Your message has been saved and our team will reply.
      </Success>
    )
  }
  return (
    <form onSubmit={handleSubmit(send)} noValidate aria-label="Contact form" className="card grid gap-4 bg-inverse p-5 sm:grid-cols-2 sm:p-6">
      <Field label="Name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <Field label="Phone" type="tel" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />
      <div className="sm:col-span-2">
        <Field label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      </div>
      <div className="sm:col-span-2">
        <Field label="Subject" error={errors.subject?.message} {...register('subject')} />
      </div>
      <div className="sm:col-span-2">
        <TextArea label="Message" error={errors.message?.message} {...register('message')} />
      </div>
      <div className="grid gap-3 sm:col-span-2">
        {widget}
        <FormMessage kind="error">{failure}</FormMessage>
        <button type="submit" className="btn btn-primary justify-self-start" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  )
}
