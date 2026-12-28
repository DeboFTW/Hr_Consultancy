import { escapeHtml } from '../seo/html'

export interface Message {
  subject: string
  html: string
}

/** Every value is escaped here, so callers pass plain text. */
function layout(subject: string, lines: string[], link?: { label: string; url: string }): Message {
  const body = lines.map((l) => `<p style="margin:0 0 12px">${escapeHtml(l)}</p>`).join('')
  const button = link
    ? `<p style="margin:24px 0 0"><a href="${escapeHtml(link.url)}" style="display:inline-block;background:#FFBE98;color:#151617;border:2px solid #151617;border-radius:12px;padding:10px 18px;font-weight:bold;text-decoration:none">${escapeHtml(link.label)}</a></p>`
    : ''
  return {
    subject: subject.replace(/\s+/g, ' ').slice(0, 150),
    html: `<!doctype html><html lang="en"><body style="margin:0;padding:24px;background:#F5F2F0;color:#151617;font-family:Arial,sans-serif;font-size:16px;line-height:1.5"><div style="max-width:520px;margin:0 auto;background:#ffffff;border:2px solid #151617;border-radius:14px;padding:24px"><h1 style="margin:0 0 16px;font-size:20px">${escapeHtml(subject)}</h1>${body}${button}</div></body></html>`,
  }
}

const review = (url: string) => ({ label: 'Open the dashboard', url })

// Alerts for staff. They carry a name and a reference, never contact details or files.
export const cvSubmitted = (name: string, reference: string, url: string) =>
  layout(`New CV: ${reference}`, [`${name} sent a CV.`, `Reference: ${reference}`], review(url))
export const newApplication = (name: string, job: string, reference: string, url: string) =>
  layout(`New application: ${job}`, [`${name} applied for ${job}.`, `Reference: ${reference}`], review(url))
export const employerEnquiry = (name: string, company: string, reference: string, url: string) =>
  layout(`Hiring enquiry from ${company}`, [`${name} of ${company} sent a hiring enquiry.`, `Reference: ${reference}`], review(url))
export const consultationRequest = (name: string, service: string, reference: string, url: string) =>
  layout(`Consultation request: ${service}`, [`${name} asked for a consultation about ${service}.`, `Reference: ${reference}`], review(url))
export const contactMessage = (name: string, reference: string, url: string) =>
  layout(`New message: ${reference}`, [`${name} sent a message from the contact page.`, `Reference: ${reference}`], review(url))

// Messages to candidates, sent only when the setting is on. Confirmations repeat nothing the
// sender typed, so the public forms cannot be used to send someone else a message of your choosing.
export const cvReceived = (company: string, reference: string) =>
  layout('We have received your CV', [`Thank you for sending your CV to ${company}.`, `Your reference is ${reference}.`])
export const applicationReceived = (company: string, job: string, reference: string) =>
  layout('We have received your application', [`Thank you for applying for ${job} through ${company}.`, `Your reference is ${reference}.`])
export const interviewScheduled = (
  company: string, job: string,
  interview: { date: string; time: string; time_zone: string; mode: string; location: string; interviewer: string },
) =>
  layout(`Interview scheduled: ${job}`, [
    `Your interview for ${job} has been scheduled.`,
    `Date: ${interview.date}`,
    `Time: ${interview.time} (${interview.time_zone})`,
    `How: ${interview.mode}`,
    ...(interview.location ? [`Where: ${interview.location}`] : []),
    `With: ${interview.interviewer}`,
    `If you cannot attend, please contact ${company}.`,
  ])
export const statusUpdated = (company: string, job: string, status: string) =>
  layout(`Update on your application: ${job}`, [`The status of your application for ${job} with ${company} is now: ${status}.`])
