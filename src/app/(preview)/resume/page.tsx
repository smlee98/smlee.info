import type { Metadata } from "next"
import { formatEmploymentPeriod } from "@/utils/employment-period"
import {
  decodeEmail,
  decodePhoneNumber,
  formatPhoneNumber,
} from "@/utils/string"
import { urlToName } from "@/utils/url"

import { Markdown } from "@/components/markdown"
import { PortfolioFaqThread } from "@/features/portfolio/components/faq"
import { CERTIFICATIONS } from "@/features/portfolio/data/certifications"
import {
  RESUME_CASE_GROUPS,
  RESUME_INTRO,
  RESUME_TECH_STACK,
} from "@/features/portfolio/data/document-content"
import { EDUCATION } from "@/features/portfolio/data/education"
import { EXPERIENCES } from "@/features/portfolio/data/experiences"
import { PORTFOLIO_FAQ_TITLE } from "@/features/portfolio/data/faq"
import { USER } from "@/features/portfolio/data/user"
import {
  formatPeriod,
  PreviewDocHeader,
  PreviewEntryHeader,
  PreviewProse,
  PreviewSection,
  PreviewSheet,
  SkillTags,
} from "@/features/preview/preview-ui"

export const metadata: Metadata = {
  title: "이력서 · 경력기술서",
  robots: { index: false, follow: false },
}

export default function ResumePreviewPage() {
  const asOf = new Date()
  const email = decodeEmail(USER.emailB64)
  const phone = formatPhoneNumber(decodePhoneNumber(USER.phoneNumberB64))

  return (
    <PreviewSheet>
      <PreviewDocHeader
        name={USER.displayName}
        role={USER.jobTitle}
        tagline={USER.bio}
        contacts={[email, phone, urlToName(USER.website), USER.address]}
      />

      <PreviewSection title="소개">
        <PreviewProse>
          <Markdown>{RESUME_INTRO}</Markdown>
        </PreviewProse>
      </PreviewSection>

      <PreviewSection title="경력">
        <div className="space-y-6">
          {EXPERIENCES.flatMap((experience) =>
            experience.positions.map((position) => (
              <div key={`${experience.id}-${position.id}`}>
                <PreviewEntryHeader
                  title={position.title}
                  subtitle={[experience.companyName, experience.location]
                    .filter(Boolean)
                    .join(" · ")}
                  meta={formatEmploymentPeriod(position.employmentPeriod, asOf)}
                />

                {position.description ? (
                  <div className="mt-2">
                    <PreviewProse>
                      <Markdown>{position.description}</Markdown>
                    </PreviewProse>
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>
      </PreviewSection>

      <PreviewSection title="핵심 기술">
        <dl className="space-y-2">
          {RESUME_TECH_STACK.map(({ label, skills }) => (
            <div
              key={label}
              className="flex flex-col gap-1 sm:flex-row sm:gap-4"
            >
              <dt className="shrink-0 pt-0.5 text-xs font-medium text-zinc-500 sm:w-40">
                {label}
              </dt>
              <dd className="min-w-0 flex-1">
                <SkillTags skills={skills} />
              </dd>
            </div>
          ))}
        </dl>
      </PreviewSection>

      <PreviewSection title="학력">
        <div className="space-y-3">
          {EDUCATION.map((education) => (
            <PreviewEntryHeader
              key={education.id}
              title={education.school}
              subtitle={[education.degree, education.fieldOfStudy]
                .filter(Boolean)
                .join(" · ")}
              meta={formatPeriod(education.period)}
            />
          ))}
        </div>
      </PreviewSection>

      <PreviewSection title="경력기술서">
        <div className="space-y-8">
          {RESUME_CASE_GROUPS.map(({ title, cases }) => (
            <section key={title} aria-label={title}>
              <h3 className="mb-4 text-sm font-semibold text-zinc-700">
                {title}
              </h3>
              <div className="space-y-6">
                {cases.map(({ project, contribution }) => (
                  <article key={project.id}>
                    <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <h4 className="min-w-0 text-base font-semibold text-zinc-900">
                        {project.title}
                      </h4>
                      <span className="font-mono text-xs text-zinc-500">
                        {formatPeriod(project.period)}
                      </span>
                    </header>
                    <div className="mt-2">
                      <PreviewProse>
                        <Markdown>{contribution}</Markdown>
                      </PreviewProse>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </PreviewSection>

      <PreviewSection title="자격증">
        <div className="space-y-3">
          {CERTIFICATIONS.map((certification) => (
            <PreviewEntryHeader
              key={certification.title}
              title={certification.title}
              subtitle={certification.issuer}
              meta={certification.issueDate.slice(0, 7).replace("-", ".")}
            />
          ))}
        </div>
      </PreviewSection>

      <PreviewSection
        title={PORTFOLIO_FAQ_TITLE}
        className="[--background:white] [--border:var(--color-zinc-200)] [--muted-foreground:var(--color-zinc-600)] [--primary-foreground:var(--color-zinc-900)] [--primary:var(--color-zinc-100)] print:break-before-page"
      >
        <PortfolioFaqThread absoluteLinks />
      </PreviewSection>
    </PreviewSheet>
  )
}
