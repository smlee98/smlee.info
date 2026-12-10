import { formatEmploymentPeriod } from "@/utils/employment-period"
import { format } from "date-fns"

import { SITE_INFO } from "@/config/site"
import { getBlogPosts } from "@/features/doc/data/documents"
import { getLLMText } from "@/features/doc/lib/get-llm-text"
import { CERTIFICATIONS } from "@/features/portfolio/data/certifications"
import { EXPERIENCES } from "@/features/portfolio/data/experiences"
import { PROJECTS, WORK_PROJECTS } from "@/features/portfolio/data/projects"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import { TECH_STACK } from "@/features/portfolio/data/tech-stack"
import { USER } from "@/features/portfolio/data/user"

const allPosts = getBlogPosts()

const aboutText = `## About

${USER.about.trim()}

### Personal Information

- First Name: ${USER.firstName}
- Last Name: ${USER.lastName}
- Display Name: ${USER.displayName}
- Location: ${USER.address}
- Website: ${USER.website}

### Social Links

${SOCIAL_LINKS.map((item) => `- [${item.title}](${item.href})`).join("\n")}

### Tech Stack

${TECH_STACK.map((item) => `- [${item.title}](${item.href})`).join("\n")}\n`

const asOf = new Date()
const experienceText = `## Experience

${EXPERIENCES.map((item) =>
  item.positions
    .map((position) => {
      const skills = position.skills?.map((skill) => skill).join(", ") || "N/A"
      const period = formatEmploymentPeriod(position.employmentPeriod, asOf)
      return `### ${position.title} | ${item.companyName}\n\nDuration: ${period}\n\nSkills: ${skills}\n\n${position.description?.trim()}`
    })
    .join("\n\n")
).join("\n\n")}
`

const renderProjectsText = (projects: typeof PROJECTS, periodLabel: string) =>
  projects
    .map((item) => {
      const { start, end } = item.period
      const period = start === end ? start : `${start} – ${end ?? "Present"}`
      const github = item.github ? `\n\nGitHub: ${item.github}` : ""
      const skills = `\n\nSkills: ${item.skills.join(", ")}`
      const description = item.description
        ? `\n\n${item.description.trim()}`
        : ""
      const projectUrl = item.link ? `\n\nProject URL: ${item.link}` : ""
      return `### ${item.title}\n\n${periodLabel}: ${period}${projectUrl}${github}${skills}${description}`
    })
    .join("\n\n")

const projectsText = `## Projects

${renderProjectsText(PROJECTS, "Period")}

## Work Projects (사내 프로젝트)

${renderProjectsText(WORK_PROJECTS, "Participation Period")}
`

const certificationsText = `## Certifications

${CERTIFICATIONS.map((item) => `- [${item.title}](${item.credentialURL})`).join("\n")}`

async function getBlogContent() {
  const text = await Promise.all(
    allPosts.map(
      async (item) =>
        `---\ntitle: "${item.metadata.title}"\ndescription: "${item.metadata.description}"\nlast_updated: "${format(new Date(item.metadata.updatedAt), "yyyy-MM-dd")}"\nsource: "${SITE_INFO.url}/blog/${item.slug}"\n---\n\n${await getLLMText(item)}`
    )
  )
  return text.join("\n\n")
}

async function getContent() {
  return `<SYSTEM>This document contains comprehensive information about ${USER.displayName}'s professional profile, portfolio, and blog content. It includes personal details, work experience, projects, achievements, certifications, and all published blog posts. This data is formatted for consumption by Large Language Models (LLMs) to provide accurate and up-to-date information about ${USER.displayName}'s background, skills, and expertise as a ${USER.jobTitle}.</SYSTEM>

# smlee.info

> ${USER.bio}

${aboutText}
${experienceText}
${projectsText}
${certificationsText}

## Blog

${await getBlogContent()}`
}

export const revalidate = false
export const dynamic = "force-static"

export async function GET() {
  return new Response(await getContent(), {
    headers: {
      "Content-Type": "text/markdown;charset=utf-8",
    },
  })
}
