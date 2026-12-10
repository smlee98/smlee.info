import { urlToName } from "@/utils/url"
import { Document, Image, Link, Page, Text, View } from "@react-pdf/renderer"

import { getPortfolioCareerOverview } from "@/features/portfolio/components/experiences/portfolio-career-overview-layout"
import { PORTFOLIO_SECTIONS } from "@/features/portfolio/data/document-content"
import { USER } from "@/features/portfolio/data/user"
import type {
  Project,
  ProjectPreview,
} from "@/features/portfolio/types/projects"

import { PdfCareerOverview } from "./career-overview"
import {
  Chips,
  DocHeader,
  EntryHeader,
  formatPeriod,
  Section,
} from "./components"
import { registerPdfFonts } from "./fonts"
import { PdfMarkdown } from "./markdown"
import { styles } from "./styles"

registerPdfFonts()

/** Maps a preview image `src` to a JPEG data URI (webp isn't supported by react-pdf). */
export type PreviewImageMap = Record<string, string>

function PreviewFigure({
  preview,
  src,
}: {
  preview: ProjectPreview
  src: string
}) {
  return (
    <View style={{ marginBottom: 5 }}>
      {/* react-pdf Image is not an HTML <img>; it has no alt prop. */}
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <Image style={styles.previewImage} src={src} />
      {preview.caption ? (
        <Text style={styles.previewCaption}>{preview.caption}</Text>
      ) : null}
    </View>
  )
}

function ProjectEntry({
  project,
  images,
}: {
  project: Project
  images: PreviewImageMap
}) {
  const links = [project.link, project.github].filter((href): href is string =>
    Boolean(href)
  )

  const previews = (project.previews ?? []).filter((p) => images[p.src])

  return (
    <View style={[styles.entry, { marginBottom: 16 }]} wrap={false}>
      <EntryHeader title={project.title} meta={formatPeriod(project.period)} />

      {links.length ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 2 }}>
          {links.map((href) => (
            <Link
              key={href}
              src={href}
              style={[styles.link, { fontSize: 8, marginRight: 8 }]}
            >
              {urlToName(href)}
            </Link>
          ))}
        </View>
      ) : null}

      <Chips items={project.skills} />

      {project.description ? (
        <PdfMarkdown>{project.description}</PdfMarkdown>
      ) : null}

      {previews.length === 3 ? (
        <View style={styles.previewGrid}>
          <View style={{ width: "65%" }}>
            <PreviewFigure
              preview={previews[0]}
              src={images[previews[0].src]}
            />
          </View>
          <View style={{ width: "33%" }}>
            {previews.slice(1).map((preview) => (
              <PreviewFigure
                key={preview.src}
                preview={preview}
                src={images[preview.src]}
              />
            ))}
          </View>
        </View>
      ) : previews.length ? (
        <View style={styles.previewGrid}>
          {previews.map((preview) => (
            <View key={preview.src} style={styles.previewFigure}>
              <PreviewFigure preview={preview} src={images[preview.src]} />
            </View>
          ))}
        </View>
      ) : null}
    </View>
  )
}

export function PortfolioDocument({ images }: { images: PreviewImageMap }) {
  const overview = getPortfolioCareerOverview(new Date())

  return (
    <Document
      title={`${USER.displayName} 포트폴리오`}
      author={USER.displayName}
    >
      <Page size="A4" style={styles.page}>
        <DocHeader
          name={USER.displayName}
          role="포트폴리오"
          tagline={USER.bio}
          contacts={[urlToName(USER.website), "github.com/smlee98"]}
        />

        {overview && <PdfCareerOverview overview={overview} />}

        {PORTFOLIO_SECTIONS.map(({ title, projects }) => (
          <Section key={title} title={title}>
            {projects.map((project) => (
              <ProjectEntry
                key={project.id}
                project={project}
                images={images}
              />
            ))}
          </Section>
        ))}
      </Page>
    </Document>
  )
}

/** All preview image sources referenced across the portfolio. */
export function collectPreviewSources(): string[] {
  return PORTFOLIO_SECTIONS.flatMap(({ projects }) =>
    projects.flatMap((project) =>
      (project.previews ?? []).map((preview) => preview.src)
    )
  )
}
