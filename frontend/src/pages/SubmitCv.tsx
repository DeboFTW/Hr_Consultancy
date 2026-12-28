import { zodResolver } from '@hookform/resolvers/zod'
import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { candidateSchema, CONSENT_TEXT, CONSENT_VERSION, functionAreas, qualifications } from '../../../shared/forms'
import { Checkbox, Field, FormMessage, Select } from '../components/form/Fields'
import { Success } from '../components/form/Success'
import { useResume } from '../components/form/useResume'
import { PageBanner } from '../components/PageBanner'
import { useContent } from '../hooks/content'
import { usePageTitle } from '../hooks/usePageTitle'
import { api } from '../services/api'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="card grid gap-4 bg-inverse p-5 sm:grid-cols-2 sm:p-6">
      <legend className="sticker float-left bg-coral !text-base">{title}</legend>
      <div className="clear-both sm:col-span-2" />
      {children}
    </fieldset>
  )
}

export default function SubmitCv() {
  usePageTitle('Submit CV', 'Send your CV so our recruiters can consider you for suitable roles.')
  const { industries } = useContent()
  const { register, handleSubmit, formState, reset } = useForm({
    resolver: zodResolver(candidateSchema),
    defaultValues: { qualification: '' as never, profileArea: '', consent: false },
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
          api<{ reference: string }>('/forms/cv', { ...values, uploadId, consentVersion: CONSENT_VERSION }),
        )
        if (result) setReference(result.reference)
      } catch (error) {
        setFailure((error as Error).message)
      }
    },
    () => resume.check(),
  )

  return (
    <>
      <PageBanner title="Submit CV" intro="No account needed. Fill in the form and attach your resume." />
      <div className="container-page section max-w-4xl">
        {reference ? (
          <Success reference={reference} onAgain={() => (reset(), resume.clear(), setReference(''))}>
            Your CV has been received. A recruiter will contact you if there is a suitable role.
          </Success>
        ) : (
          <form onSubmit={submit} noValidate aria-label="Submit CV" className="grid gap-6">
            <Section title="Personal">
              <Field label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
              <Field label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
              <Field label="Mobile" type="tel" autoComplete="tel" error={errors.mobile?.message} {...register('mobile')} />
              <Field label="Location" autoComplete="address-level2" error={errors.location?.message} {...register('location')} />
            </Section>
            <Section title="Professional">
              <Field label="Current company (optional)" error={errors.currentCompany?.message} {...register('currentCompany')} />
              <Field label="Designation (optional)" error={errors.designation?.message} {...register('designation')} />
              <Field label="Total experience in years" inputMode="decimal" error={errors.experienceYears?.message} {...register('experienceYears')} />
              <Field label="Current or last annual salary, INR (optional)" inputMode="numeric" error={errors.salaryInr?.message} {...register('salaryInr')} />
            </Section>
            <Section title="Education">
              <Select label="Highest qualification" error={errors.qualification?.message} {...register('qualification')}>
                <option value="">Choose a qualification</option>
                {qualifications.map((q) => <option key={q}>{q}</option>)}
              </Select>
              <Field label="Institute" error={errors.institute?.message} {...register('institute')} />
            </Section>
            <Section title="Profile">
              <Select label="Industry or function" error={errors.profileArea?.message} {...register('profileArea')}>
                <option value="">Choose one</option>
                <optgroup label="Industry">{industries.map((i) => <option key={i.slug}>{i.name}</option>)}</optgroup>
                <optgroup label="Function">{functionAreas.map((f) => <option key={f}>{f}</option>)}</optgroup>
              </Select>
              <Field label="Skills" hint="Separate with commas." error={errors.skills?.message} {...register('skills')} />
            </Section>
            <Section title="Documents">
              {resume.field}
              <Field label="Portfolio link (optional)" type="url" placeholder="https://" error={errors.portfolioUrl?.message} {...register('portfolioUrl')} />
            </Section>
            <Checkbox label={CONSENT_TEXT} error={errors.consent?.message} {...register('consent')} />
            <Link to="/privacy-policy" target="_blank" className="-mt-4 justify-self-start text-sm underline">Read the Privacy Policy</Link>
            {resume.widget}
            <FormMessage kind="error">{failure}</FormMessage>
            <button type="submit" className="btn btn-primary justify-self-start" disabled={formState.isSubmitting}>
              {formState.isSubmitting ? 'Sending…' : 'Submit CV'}
            </button>
          </form>
        )}
      </div>
    </>
  )
}
