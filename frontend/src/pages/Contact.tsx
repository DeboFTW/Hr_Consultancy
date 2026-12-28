import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { DemoTag } from '../components/DemoTag'
import { PageBanner } from '../components/PageBanner'
import { useContent } from '../hooks/content'
import { usePageTitle } from '../hooks/usePageTitle'
import { ContactForm } from './forms/ContactForm'

export default function Contact() {
  usePageTitle('Contact', 'Phone, email, offices and a contact form.')
  const { offices, settings } = useContent()
  const { email, phone, social } = settings
  const map = offices[0]?.mapQuery || offices[0]?.address

  return (
    <>
      <PageBanner title="Contact us" intro="Ask us about hiring, open roles or our services.">
        <div className="mt-6 flex flex-wrap gap-4">
          {phone && (
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="btn btn-light">
              <Phone className="size-4" aria-hidden="true" /> {phone}
            </a>
          )}
          {email && (
            <a href={`mailto:${email}`} className="btn btn-light">
              <Mail className="size-4" aria-hidden="true" /> {email}
            </a>
          )}
          {social.whatsapp && (
            <a href={social.whatsapp} target="_blank" rel="noreferrer" className="btn bg-mint">
              <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
            </a>
          )}
        </div>
      </PageBanner>
      <div className="container-page section grid gap-10 lg:grid-cols-[7fr_5fr]">
        <section aria-labelledby="message-title">
          <h2 id="message-title" className="section-title mb-5">Send a message</h2>
          <ContactForm />
        </section>
        {offices.length > 0 && (
          <section aria-labelledby="offices-title">
            <h2 id="offices-title" className="section-title mb-5">Our offices</h2>
            <DemoTag className="mb-4" />
            <ul className="space-y-5">
              {offices.map((o) => (
                <li key={o.name} className="card bg-inverse p-5">
                  <h3 className="text-lg font-bold">{o.name}</h3>
                  <p className="mt-2 flex gap-2"><MapPin className="mt-1 size-4 shrink-0" aria-hidden="true" />{o.address}</p>
                  {o.phone && (
                    <p className="flex gap-2"><Phone className="mt-1 size-4 shrink-0" aria-hidden="true" />
                      <a href={`tel:${o.phone.replace(/\s/g, '')}`} className="py-0.5 underline">{o.phone}</a></p>
                  )}
                  {o.email && (
                    <p className="flex gap-2"><Mail className="mt-1 size-4 shrink-0" aria-hidden="true" />
                      <a href={`mailto:${o.email}`} className="break-all py-0.5 underline">{o.email}</a></p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      {map && (
        <div className="container-page pb-16">
          {/* The keyless Google Maps embed. */}
          <iframe
            title={`Map: ${offices[0].name}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(map)}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="card h-80 w-full bg-inverse"
          />
        </div>
      )}
    </>
  )
}
