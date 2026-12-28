import { PageBanner } from '../components/PageBanner'
import { useContent } from '../hooks/content'
import { usePageTitle } from '../hooks/usePageTitle'

type Section = [heading: string, paragraphs: string[]]

function Document({ title, sections }: { title: string; sections: Section[] }) {
  usePageTitle(title)
  return (
    <>
      <PageBanner title={title} />
      <div className="container-page section max-w-3xl">
        <p role="note" className="card bg-coral p-4 font-bold">
          Draft: needs legal review before launch. It is not legal advice.
        </p>
        {sections.map(([heading, paragraphs]) => (
          <section key={heading} className="mt-8">
            <h2 className="mb-2 text-2xl font-extrabold">{heading}</h2>
            {paragraphs.map((p) => <p key={p} className="mt-2">{p}</p>)}
          </section>
        ))}
      </div>
    </>
  )
}

export function Privacy() {
  const { companyName, email } = useContent().settings
  const contact = email || 'the address on our Contact page'
  return (
    <Document
      title="Privacy Policy"
      sections={[
        ['Who we are', [`${companyName} ("we") provides recruitment services and decides how the information described here is used.`]],
        ['What we collect', [
          'From candidates: name, email, mobile number, location, work history, salary if you give it, education, skills, portfolio link and your resume.',
          'From employers and enquirers: name, company, designation, contact details and what you tell us about your requirement.',
          'We do not ask for your gender or date of birth. Please leave out of your resume anything we do not need, such as identity numbers.',
          'Technical data such as your IP address is used to protect our forms from abuse.',
        ]],
        ['Why we use it', ['To consider you for roles, to reply to enquiries, to provide our services and to keep the website secure. We process candidate information on the basis of your consent, and record the wording you agreed to and when.']],
        ['Who can see it', ['Our authorised staff. Employers receive candidate details only for recruitment to their roles. Service providers host and protect the website and data for us: Cloudflare (hosting and bot protection) and Supabase (database and file storage). Data may be stored outside your country.']],
        ['How long we keep it', ['Candidate records are reviewed after 24 months and removed if no longer needed.']],
        ['Your choices', [`You can ask to see, correct or delete your information, or withdraw your consent, by writing to ${contact}. Deleting your record also deletes your stored resume.`]],
        ['Cookies and third parties', [
          'The public website sets no advertising cookies. If analytics is turned on, Google Analytics loads and sets cookies only after you allow it, and you can change your choice from the link at the foot of every page. Staff sign-in uses essential cookies. Email notifications are sent through Resend. Cloudflare Turnstile runs on pages with forms, and the Contact page shows a Google Maps frame; both providers may process technical data under their own policies.',
        ]],
        ['Complaints', [`Write to ${contact} first. You may also have the right to complain to the data protection authority that applies to you.`]],
      ]}
    />
  )
}

export function Terms() {
  const { companyName } = useContent().settings
  return (
    <Document
      title="Terms of Use"
      sections={[
        ['Using this website', [`By using this website of ${companyName} you agree to these terms. Do not misuse the forms, attempt to access data that is not yours, or upload harmful files.`]],
        ['Candidates', ['The information you give must be true and yours to share. Submitting a CV or application does not guarantee an interview or a job.']],
        ['No fees from job seekers', ['Draft position to be confirmed by the business: we do not charge candidates for being considered for a role. Any paid service, such as resume writing, is agreed in writing first.']],
        ['Employers', ['An enquiry is not a contract. Recruitment services are provided under separately agreed written terms.']],
        ['Content and liability', ['We try to keep information accurate but do not promise that job listings or other content are complete or current. To the extent the law allows, we are not liable for loss arising from use of the website.']],
        ['Changes and law', ['We may update these terms. The governing law and courts are to be confirmed during legal review.']],
      ]}
    />
  )
}
