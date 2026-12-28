// Content comes from the API (services/content.tsx). This is what shows before it
// answers or if it fails, plus an API-free demo for design work (VITE_SHOW_DEMO=true).
// Everything inside the demo branch is placeholder data and is labelled on screen.
import type { SiteContent, SiteSettings } from '../types'
import { about, aboutPage, coreValues, heroSlides, industries, services } from './site'

const copy = {
  about: { ...about, ...aboutPage, values: coreValues },
  slides: heroSlides,
  services,
  industries,
  offices: [] as SiteContent['offices'],
  turnstileSiteKey: '',
  analyticsId: '',
  resumeMaxBytes: 2 * 1024 * 1024,
}

const baseSettings: SiteSettings = {
  companyName: 'DB HR & Recruitment',
  intro: 'Recruitment and HR consultancy for employers and job seekers.',
  email: '',
  phone: '',
  address: '',
  foundedYear: null,
  social: {},
  developerCredit: '',
}

export function getContent(showDemo: boolean): SiteContent {
  if (!showDemo) {
    return { ...copy, isDemo: false, settings: baseSettings, counters: [], testimonials: [], clientLogos: [], jobs: [] }
  }
  return {
    ...copy,
    isDemo: true,
    settings: {
      ...baseSettings,
      email: 'demo@example.com',
      phone: '+91 00000 00000',
      address: 'Demo address, City, India',
      foundedYear: 2000,
      social: {
        facebook: 'https://example.com/facebook',
        instagram: 'https://example.com/instagram',
        linkedin: 'https://example.com/linkedin',
        whatsapp: 'https://example.com/whatsapp',
      },
    },
    offices: [
      { name: 'Head office (demo)', address: 'Demo address, Kolkata, India', phone: '+91 00000 00000', email: 'demo@example.com', mapQuery: 'Kolkata, India' },
      { name: 'Branch office (demo)', address: 'Demo address, Pune, India', phone: '+91 00000 00001', email: 'branch@example.com', mapQuery: 'Pune, India' },
    ],
    counters: [
      { label: 'Assignments completed', value: 100 },
      { label: 'Clients served', value: 50 },
      { label: 'Recruitment professionals', value: 10 },
    ],
    testimonials: [1, 2, 3].map((n) => ({
      name: `Demo Person ${n}`,
      designation: 'Demo designation',
      company: `Demo Company ${n}`,
      text: 'Sample testimonial text. Replace it with a genuine quote that the person has approved.',
    })),
    clientLogos: ['A', 'B', 'C', 'D', 'E', 'F'].map((l) => ({ name: `Demo Client ${l}` })),
    jobs: [
      { id: 'demo-1', title: 'Production Engineer (Demo)', location: 'Pune', experience: '3-5 years', type: 'Full time', salary: '₹6-8 LPA' },
      { id: 'demo-2', title: 'Accounts Executive (Demo)', location: 'Kolkata', experience: '1-3 years', type: 'Full time' },
      { id: 'demo-3', title: 'Site Safety Officer (Demo)', location: 'Ahmedabad', experience: '5+ years', type: 'Contract', salary: '₹8-10 LPA' },
    ],
  }
}

export const showDemoByDefault = import.meta.env.VITE_SHOW_DEMO === 'true'
