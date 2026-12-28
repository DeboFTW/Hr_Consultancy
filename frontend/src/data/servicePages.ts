export interface ServicePage {
  intro: string
  sections: { heading: string; text: string }[]
  benefits: string[]
  process: string[]
}

const section = (heading: string, text: string) => ({ heading, text })

export const servicePages: Record<string, ServicePage> = {
  'executive-search': {
    intro: 'Leadership hires shape a business for years. We search deliberately and handle every conversation with discretion.',
    sections: [
      section('Leadership and senior hiring', 'We work on director, head of function, plant head and other senior roles where the right judgement matters as much as the track record.'),
      section('Executive sourcing', 'The search reaches beyond active applicants. We map where suitable leaders work today and approach them carefully.'),
      section('Screening method', 'Each shortlisted person is assessed against an agreed brief: achievements, leadership style, motivation and notice terms, followed by reference checks with consent.'),
      section('Industry expertise', 'Briefs are written in the language of your sector, so that conversations with candidates are specific and credible.'),
    ],
    benefits: ['Confidential approach', 'Access to people who are not applying', 'Shortlists with clear reasoning', 'Support through offer and joining'],
    process: ['Agree the brief', 'Map the market', 'Approach and assess', 'Shortlist and support the decision'],
  },
  'talent-acquisition': {
    intro: 'A complete hiring partnership for professional roles, from the first conversation to the new joiner settling in.',
    sections: [
      section('Requirement analysis and job description', 'We clarify what the role must achieve and help write a description that attracts the right people.'),
      section('Sourcing and screening', 'Candidates come from our database, advertising and direct search. We screen for skills, experience, expectations and interest.'),
      section('Interview coordination', 'We schedule rounds, brief both sides and collect feedback so that the process keeps moving.'),
      section('Final selection and onboarding support', 'We help with offers, follow up through the notice period and stay in touch after joining.'),
    ],
    benefits: ['One point of contact', 'Less time spent on unsuitable applications', 'Better informed candidates', 'Fewer late drop-outs'],
    process: ['Analyse the requirement', 'Source and screen', 'Coordinate interviews', 'Select and onboard'],
  },
  'bulk-hiring': {
    intro: 'When a project or expansion needs many people at once, planning matters more than speed alone.',
    sections: [
      section('Workforce planning', 'We turn your headcount plan into roles, locations, dates and realistic sourcing targets.'),
      section('Large-scale recruitment and screening', 'Consistent screening criteria are applied to every applicant, however many there are.'),
      section('Interview scheduling and campaign management', 'We organise interview drives, communications and daily progress tracking.'),
      section('Deployment planning', 'Joining batches, documents and reporting instructions are coordinated with your site teams.'),
    ],
    benefits: ['Predictable joining schedule', 'Consistent quality across batches', 'Clear progress reporting', 'Reduced load on your HR team'],
    process: ['Plan the workforce', 'Run sourcing campaigns', 'Screen and interview', 'Deploy in batches'],
  },
  'resume-writing': {
    intro: 'A good resume makes your experience easy to see. We help you present it honestly and clearly.',
    sections: [
      section('Professional and executive resumes', 'Structured around your results, with the level of detail that suits your career stage.'),
      section('ATS-friendly formatting', 'Plain layouts, standard headings and relevant terms, so that applicant tracking systems can read your resume.'),
      section('LinkedIn optimisation', 'A headline, summary and experience section that say what you do and what you want next.'),
      section('Career positioning', 'We discuss target roles first, so that your documents point in one direction.'),
    ],
    benefits: ['Clearer presentation of achievements', 'Documents matched to target roles', 'Consistent resume and profile', 'Guidance you can reuse'],
    process: ['Share your current resume', 'Discuss your goals', 'Review a draft', 'Receive the final version'],
  },
}
