export type Tone = 'lavender' | 'coral' | 'mint' | 'paper'

export interface LinkItem {
  label: string
  to: string
}

export interface SiteSettings {
  companyName: string
  /** Uploaded logos. The built-in artwork is used without them. */
  logoUrl?: string
  logoDarkUrl?: string
  intro: string
  email: string
  phone: string
  address: string
  foundedYear: number | null
  social: { facebook?: string; instagram?: string; linkedin?: string; whatsapp?: string }
  developerCredit: string
}

export interface HeroSlide {
  headline: string
  description: string
  art: 'talent' | 'team' | 'career'
}

export interface Service {
  slug: string
  title: string
  description: string
}

export interface Industry {
  slug: string
  name: string
}

export interface Counter {
  label: string
  value: number
}

export interface Testimonial {
  name: string
  designation: string
  company: string
  text: string
}

export interface Job {
  id: string
  title: string
  location: string
  experience: string
  type: string
  salary?: string
  company?: string
  industry?: string
  isDemo?: boolean
}

export interface JobDetail extends Job {
  description: string
  responsibilities: string
  requirements: string
  skills: string[]
  deadline: string | null
}

export interface About {
  intro: string
  mission: string
  vision: string
  values: string[]
  story: string
  valueDetails: Record<string, string>
  whyUs: string[]
  approach: string[]
}

export interface Office {
  name: string
  address: string
  phone?: string
  email?: string
  mapQuery?: string
}

export interface SiteContent {
  isDemo: boolean
  loading?: boolean
  settings: SiteSettings
  about: About
  slides: HeroSlide[]
  services: Service[]
  industries: Industry[]
  offices: Office[]
  turnstileSiteKey: string
  /** Google Analytics ID; empty when analytics is off. */
  analyticsId: string
  resumeMaxBytes: number
  counters: Counter[]
  testimonials: Testimonial[]
  clientLogos: { name: string; imageUrl?: string }[]
  jobs: Job[]
}
