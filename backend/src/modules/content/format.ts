import { employmentTypes } from '../../../../shared/jobs'

export interface PublicJobRow {
  id: string
  title: string
  location: string
  experience_min: number
  experience_max: number | null
  employment_type: string
  salary_min: number | null
  salary_max: number | null
}

const lakhs = (rupees: number) => Number((rupees / 100_000).toFixed(2))

export function toPublicJob(row: PublicJobRow) {
  const { experience_min: min, experience_max: max, salary_min: low, salary_max: high } = row
  return {
    id: row.id,
    title: row.title,
    location: row.location,
    experience: max === null ? `${min}+ years` : `${min}-${max} years`,
    type: employmentTypes[row.employment_type as keyof typeof employmentTypes] ?? row.employment_type,
    salary:
      low !== null && high !== null
        ? `₹${lakhs(low)}-${lakhs(high)} LPA`
        : low !== null
          ? `From ₹${lakhs(low)} LPA`
          : high !== null
            ? `Up to ₹${lakhs(high)} LPA`
            : undefined,
  }
}
