// Titles and descriptions for the public pages. The browser and the Worker both read this,
// so a link preview always matches the page.
import { industryPages } from '../frontend/src/data/industryPages'
import { about, industries, services } from '../frontend/src/data/site'
import { servicePages } from '../frontend/src/data/servicePages'

export interface PageMeta {
  /** Empty for the home page, which uses the company name alone. */
  title: string
  description: string
}

const page = (title: string, description: string): PageMeta => ({ title, description })

export const staticPages: Record<string, PageMeta> = {
  '/': page('', 'Recruitment and HR consultancy: executive search, talent acquisition, bulk hiring and resume writing.'),
  '/about': page('About', about.intro),
  '/services': page('Services', 'Executive search, talent acquisition, bulk hiring and resume writing.'),
  '/industries': page('Industries', `Recruitment across ${industries.length} industries.`),
  '/jobs': page('Jobs', 'Search open roles by keyword, industry, location, experience, type and salary.'),
  '/contact': page('Contact', 'Phone, email, offices and a contact form.'),
  '/hire-talent': page('Hire Talent', 'Tell us the roles you need to fill.'),
  '/submit-cv': page('Submit CV', 'Send your CV so our recruiters can consider you for suitable roles.'),
  '/privacy-policy': page('Privacy Policy', 'How we collect, use and protect personal information.'),
  '/terms': page('Terms', 'The terms for using this website and our services.'),
  ...Object.fromEntries(services.map((s) => [`/services/${s.slug}`, page(s.title, servicePages[s.slug].intro)])),
  ...Object.fromEntries(
    industries.map((i) => [`/industries/${i.slug}`, page(`${i.name} recruitment`, industryPages[i.slug].overview)]),
  ),
}

export const normalisePath = (pathname: string) => pathname.replace(/\/+$/, '') || '/'

export const pageMeta = (pathname: string): PageMeta | undefined => {
  const path = normalisePath(pathname)
  return Object.hasOwn(staticPages, path) ? staticPages[path] : undefined
}
