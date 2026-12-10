import type { EmploymentPeriod } from "@/utils/employment-period"

export type ExperiencePosition = {
  id: string
  title: string
  /** Omit the end date for current roles. */
  employmentPeriod: EmploymentPeriod
  /** Full-time | Part-time | Contract | Internship, etc. */
  employmentType?: string
  description?: string
  /** UI icon to represent the role type. */
  icon?: React.ReactElement
  skills?: string[]
  /** Whether the position is expanded by default in the UI. */
  isExpanded?: boolean
}

export type Experience = {
  id: string
  companyName: string
  /** URL to the company logo (absolute URL or path under /public). */
  companyLogo?: string
  /** UI icon to represent the company; used if `companyLogo` is not provided. */
  companyIcon?: React.ReactElement
  /** URL to the company's website. */
  companyWebsite?: string
  location?: string
  locationType?: "On-site" | "Hybrid" | "Remote"
  /** Roles held at this company; keep newest first for display. */
  positions: ExperiencePosition[]
  /** Marks the company as the current employer for highlighting. */
  isCurrentEmployer?: boolean
}
