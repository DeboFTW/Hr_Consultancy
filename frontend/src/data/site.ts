// Original copy for the public site. No company facts or statistics live here.
import type { HeroSlide, Industry, LinkItem, Service } from '../types'

export const heroSlides: HeroSlide[] = [
  {
    headline: 'The Right Talent. The Right Opportunity.',
    description:
      'We connect employers who are hiring with people who are ready for their next role, with clear communication on both sides.',
    art: 'talent',
  },
  {
    headline: 'Building Teams That Build Businesses.',
    description:
      'From one leadership hire to a whole new site team, we plan, source and screen around the way your business works.',
    art: 'team',
  },
  {
    headline: 'Your Next Career Starts Here.',
    description:
      'Browse open roles or send us your CV once, and our recruiters can consider you for suitable openings.',
    art: 'career',
  },
]

export const services: Service[] = [
  {
    slug: 'executive-search',
    title: 'Executive Search',
    description: 'Discreet search for leadership and senior roles, with structured screening.',
  },
  {
    slug: 'talent-acquisition',
    title: 'Talent Acquisition',
    description: 'End-to-end hiring support, from requirement analysis to onboarding.',
  },
  {
    slug: 'bulk-hiring',
    title: 'Bulk Hiring',
    description: 'Planned, high-volume recruitment campaigns for projects and expansions.',
  },
  {
    slug: 'resume-writing',
    title: 'Resume Writing',
    description: 'Clear, ATS-friendly resumes and LinkedIn profiles that show your strengths.',
  },
]

export const industries: Industry[] = [
  { slug: 'manufacturing', name: 'Manufacturing' },
  { slug: 'epc', name: 'EPC' },
  { slug: 'oil-gas-petrochemical', name: 'Oil, Gas and Petrochemical' },
  { slug: 'power-utility', name: 'Power and Utility' },
  { slug: 'real-estate-construction', name: 'Real Estate and Construction' },
  { slug: 'cement', name: 'Cement' },
  { slug: 'shipping-logistics', name: 'Shipping and Logistics' },
  { slug: 'freight-forwarding', name: 'Freight Forwarding' },
  { slug: 'information-technology', name: 'Information Technology' },
  { slug: 'laboratories', name: 'Laboratories' },
  { slug: 'education', name: 'Education' },
  { slug: 'retail-fmcg', name: 'Retail and FMCG' },
  { slug: 'printing-packaging', name: 'Printing and Packaging' },
  { slug: 'telecom', name: 'Telecom' },
  { slug: 'fertilizer-pesticides', name: 'Fertilizer and Pesticides' },
  { slug: 'pr-media-advertising', name: 'PR, Media and Advertising' },
  { slug: 'pharma-healthcare', name: 'Pharma and Healthcare' },
  { slug: 'banking-finance', name: 'Banking and Finance' },
]

export const about = {
  intro:
    'We are a recruitment and HR consultancy that treats hiring as a partnership: we listen first, then search with care.',
  mission: 'To help organisations hire well and help people find work where they can grow.',
  vision: 'To be a recruitment partner that employers and candidates are glad to return to.',
}

export const coreValues = ['Integrity', 'Respect', 'Clarity', 'Confidentiality', 'Diligence', 'Partnership']

export const aboutPage = {
  story:
    'Hiring works best when both sides are treated well. Our approach starts with understanding the role and the person, and continues with honest updates until there is a decision.',
  valueDetails: {
    Integrity: 'We describe roles and candidates truthfully, including what may not suit.',
    Respect: 'Every applicant and every client deserves a courteous reply.',
    Clarity: 'Expectations, timelines and next steps are stated plainly.',
    Confidentiality: 'Personal and business information is shared only as needed for recruitment.',
    Diligence: 'We check the details before we put a name forward.',
    Partnership: 'We measure success by whether the hire works for both sides.',
  } as Record<string, string>,
  whyUs: [
    'A recruiter who learns your business before searching',
    'Screening against criteria agreed with you',
    'Regular updates, including when there is no news',
    'Care for candidate privacy and consent',
  ],
  approach: ['Listen and define the role', 'Search and screen', 'Present a focused shortlist', 'Coordinate interviews and offer', 'Follow up after joining'],
}

export const serviceLinks: LinkItem[] = services.map((s) => ({ label: s.title, to: `/services/${s.slug}` }))

export const pageLinks: LinkItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Industries', to: '/industries' },
  { label: 'Jobs', to: '/jobs' },
  { label: 'Contact', to: '/contact' },
  { label: 'Hire Talent', to: '/hire-talent' },
  { label: 'Submit CV', to: '/submit-cv' },
]
