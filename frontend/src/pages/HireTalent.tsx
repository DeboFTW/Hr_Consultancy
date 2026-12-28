import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router-dom'
import { CONSENT_TEXT, CONSENT_VERSION, employerSchema, experienceLevels, timelines } from '../../../shared/forms'
import { Checkbox, Field, FormMessage, Select, TextArea } from '../components/form/Fields'
import { Success } from '../components/form/Success'
import { useSubmit } from '../components/form/useSubmit'
import { PageBanner } from '../components/PageBanner'
import { useContent } from '../hooks/content'
import { usePageTitle } from '../hooks/usePageTitle'

export default function HireTalent() {
  usePageTitle('Hire Talent', 'Tell us the roles you need to fill.')
  const { industries } = useContent()
  const [params] = useSearchParams()
  const preset = industries.find((i) => i.slug === params.get('industry'))?.name ?? ''
  const { register, handleSubmit, formState, reset } = useForm({
    resolver: zodResolver(employerSchema),
    defaultValues: { industry: preset, experienceLevel: '' as never, timeline: '' as never, consent: false },
  })
  const { send, reference, failure, widget, again } = useSubmit('/forms/employer', { consentVersion: CONSENT_VERSION })
  const errors = formState.errors

  return (
    <>
      <PageBanner title="Hire Talent" intro="Tell us what you need. A recruiter will contact you to agree the brief." />
      <div className="container-page section max-w-4xl">
        {reference ? (
          <Success reference={reference} onAgain={() => (reset(), again())}>
            Your hiring enquiry has been saved and our team will contact you.
          </Success>
        ) : (
          <form onSubmit={handleSubmit(send)} noValidate aria-label="Hiring enquiry" className="card grid gap-4 bg-inverse p-5 sm:grid-cols-2 sm:p-8">
            <Field label="Company name" autoComplete="organization" error={errors.companyName?.message} {...register('companyName')} />
            <Field label="Contact person" autoComplete="name" error={errors.contactPerson?.message} {...register('contactPerson')} />
            <Field label="Designation" autoComplete="organization-title" error={errors.designation?.message} {...register('designation')} />
            <Field label="Work email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
            <Field label="Phone" type="tel" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />
            <Select label="Industry" error={errors.industry?.message} {...register('industry')}>
              <option value="">Choose an industry</option>
              {industries.map((i) => <option key={i.slug}>{i.name}</option>)}
              <option>Other</option>
            </Select>
            <Field label="Job location" error={errors.location?.message} {...register('location')} />
            <Field label="Number of positions" inputMode="numeric" error={errors.positions?.message} {...register('positions')} />
            <div className="sm:col-span-2">
              <TextArea label="Roles needed" rows={3} error={errors.rolesNeeded?.message} {...register('rolesNeeded')} />
            </div>
            <Select label="Experience level" error={errors.experienceLevel?.message} {...register('experienceLevel')}>
              <option value="">Choose a level</option>
              {experienceLevels.map((v) => <option key={v}>{v}</option>)}
            </Select>
            <Select label="Timeline" error={errors.timeline?.message} {...register('timeline')}>
              <option value="">Choose a timeline</option>
              {timelines.map((v) => <option key={v}>{v}</option>)}
            </Select>
            <div className="sm:col-span-2">
              <TextArea label="Message (optional)" error={errors.message?.message} {...register('message')} />
            </div>
            <div className="grid gap-3 sm:col-span-2">
              <Checkbox label={CONSENT_TEXT} error={errors.consent?.message} {...register('consent')} />
              <Link to="/privacy-policy" target="_blank" className="justify-self-start text-sm underline">Read the Privacy Policy</Link>
              {widget}
              <FormMessage kind="error">{failure}</FormMessage>
              <button type="submit" className="btn btn-primary justify-self-start" disabled={formState.isSubmitting}>
                {formState.isSubmitting ? 'Sending…' : 'Send enquiry'}
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  )
}
