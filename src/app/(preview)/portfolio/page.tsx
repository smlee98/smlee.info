import type { Metadata } from "next"
import { urlToName } from "@/utils/url"

import { cn } from "@/lib/utils"
import { Markdown } from "@/components/mdx/markdown"
import { PortfolioCareerOverview } from "@/features/portfolio/components/experiences/portfolio-career-overview"
import { getPortfolioCareerOverview } from "@/features/portfolio/components/experiences/portfolio-career-overview-layout"
import { PORTFOLIO_SECTIONS } from "@/features/portfolio/data/document-content"
import { USER } from "@/features/portfolio/data/user"
import type { Project } from "@/features/portfolio/types/projects"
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
  title: "포트폴리오",
  robots: { index: false, follow: false },
}

function ProjectCard({ project }: { project: Project }) {
  const links = [project.link, project.github].filter((href): href is string =>
    Boolean(href)
  )

  return (
    <div className="break-inside-avoid border-t border-zinc-200 pt-5 first:border-t-0 first:pt-0">
      <PreviewEntryHeader
        title={project.title}
        meta={formatPeriod(project.period)}
      />

      {links.length ? (
        <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-zinc-500">
          {links.map((href) => (
            <li key={href} className="min-w-0">
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="wrap-break-word underline decoration-zinc-300 underline-offset-2 hover:text-zinc-900"
              >
                {urlToName(href)}
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      {project.skills.length ? (
        <div className="mt-2">
          <SkillTags skills={project.skills} />
        </div>
      ) : null}

      {project.description ? (
        <div className="mt-2">
          <PreviewProse>
            <Markdown>{project.description}</Markdown>
          </PreviewProse>
        </div>
      ) : null}

      {project.previews?.length ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {project.previews.map((preview, index, previews) => (
            <figure
              key={preview.src}
              className={cn(
                "min-w-0",
                previews.length === 3 &&
                  index === 0 &&
                  "col-span-2 w-full justify-self-center sm:w-3/4"
              )}
            >
              {/* Local /public asset — plain img keeps the preview simple. */}
              <img
                src={preview.src}
                alt={preview.alt}
                className="w-full rounded-md border border-zinc-200"
              />
              {preview.caption ? (
                <figcaption className="mt-1 text-center text-[11px] text-zinc-500">
                  {preview.caption}
                </figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export default function PortfolioPreviewPage() {
  const overview = getPortfolioCareerOverview(new Date())

  return (
    <PreviewSheet className="px-5 sm:px-10">
      <PreviewDocHeader
        name={USER.displayName}
        role="포트폴리오"
        tagline={USER.bio}
        contacts={[urlToName(USER.website), "github.com/smlee98"]}
      />

      {overview && <PortfolioCareerOverview overview={overview} />}

      {PORTFOLIO_SECTIONS.map(({ title, projects }) => (
        <PreviewSection key={title} title={title}>
          <div className="space-y-5">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </PreviewSection>
      ))}
    </PreviewSheet>
  )
}
