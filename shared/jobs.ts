// Job search options, used by the filters in the browser and by the API.
export const employmentTypes = {
  full_time: 'Full time',
  part_time: 'Part time',
  contract: 'Contract',
  internship: 'Internship',
} as const

/** Years of experience. A job matches when its range overlaps the band. */
export const experienceBands = {
  '0-2': { label: '0-2 years', min: 0, max: 2 },
  '3-5': { label: '3-5 years', min: 3, max: 5 },
  '6-10': { label: '6-10 years', min: 6, max: 10 },
  '11+': { label: '11 years or more', min: 11, max: 70 },
} as const

/** "At least" yearly salary, in lakhs of rupees. */
export const salarySteps = [3, 6, 10, 15, 25] as const

export const JOBS_PER_PAGE = 9
