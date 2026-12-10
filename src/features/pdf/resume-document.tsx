import { formatEmploymentPeriod } from "@/utils/employment-period"
import {
  Document,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer"

import { CERTIFICATIONS } from "@/features/portfolio/data/certifications"
import {
  RESUME_CASE_GROUPS,
  RESUME_INTRO,
  RESUME_TECH_STACK,
} from "@/features/portfolio/data/document-content"
import { EDUCATION } from "@/features/portfolio/data/education"
import { EXPERIENCES } from "@/features/portfolio/data/experiences"
import {
  getFaqDocumentHref,
  PORTFOLIO_FAQ,
  PORTFOLIO_FAQ_TITLE,
} from "@/features/portfolio/data/faq"
import { USER } from "@/features/portfolio/data/user"

import {
  Chips,
  DocHeader,
  EntryHeader,
  formatPeriod,
  Section,
} from "./components"
import { registerPdfFonts } from "./fonts"
import { PdfMarkdown } from "./markdown"
import { COLORS, styles } from "./styles"

registerPdfFonts()

const faqStyles = StyleSheet.create({
  turn: { marginBottom: 16 },
  question: {
    alignSelf: "flex-end",
    maxWidth: "90%",
    backgroundColor: COLORS.chipBg,
    color: COLORS.ink,
    fontWeight: 600,
  },
  author: { paddingLeft: 10, marginTop: 5, marginBottom: 3 },
  answer: {
    alignSelf: "flex-start",
    maxWidth: "94%",
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  bubble: { borderRadius: 8, paddingVertical: 5, paddingHorizontal: 10 },
  link: { alignSelf: "flex-start", fontSize: 8.5, marginTop: 3 },
})

export function ResumeDocument({
  email,
  phone,
  website,
}: {
  email: string
  phone: string
  website: string
}) {
  const asOf = new Date()

  return (
    <Document
      title={`${USER.displayName} 이력서·경력기술서`}
      author={USER.displayName}
    >
      <Page size="A4" style={styles.page}>
        <DocHeader
          name={USER.displayName}
          role={USER.jobTitle}
          tagline={USER.bio}
          contacts={[email, phone, website, USER.address]}
        />

        <Section title="소개">
          <PdfMarkdown>{RESUME_INTRO}</PdfMarkdown>
        </Section>

        <Section title="경력">
          {EXPERIENCES.flatMap((experience) =>
            experience.positions.map((position) => (
              <View
                key={`${experience.id}-${position.id}`}
                style={styles.entry}
                wrap={false}
              >
                <EntryHeader
                  title={position.title}
                  subtitle={[experience.companyName, experience.location]
                    .filter(Boolean)
                    .join(" · ")}
                  meta={formatEmploymentPeriod(position.employmentPeriod, asOf)}
                />
                {position.description ? (
                  <PdfMarkdown>{position.description}</PdfMarkdown>
                ) : null}
              </View>
            ))
          )}
        </Section>

        <Section title="핵심 기술">
          {RESUME_TECH_STACK.map(({ label, skills }) => (
            <View key={label} style={styles.techRow} wrap={false}>
              <Text style={styles.techCategory}>{label}</Text>
              <View style={styles.techValue}>
                <Chips items={skills} />
              </View>
            </View>
          ))}
        </Section>

        <Section title="학력">
          {EDUCATION.map((education) => (
            <View key={education.id} style={styles.entry} wrap={false}>
              <EntryHeader
                title={education.school}
                subtitle={[education.degree, education.fieldOfStudy]
                  .filter(Boolean)
                  .join(" · ")}
                meta={formatPeriod(education.period)}
              />
            </View>
          ))}
        </Section>
      </Page>

      <Page size="A4" style={styles.page}>
        <Section title="경력기술서">
          {RESUME_CASE_GROUPS.flatMap(({ title, cases }) =>
            cases.map(({ project, contribution }, index) => (
              <View key={project.id} style={{ marginBottom: 8 }} wrap={false}>
                {index === 0 ? (
                  <Text
                    style={[
                      styles.entrySubtitle,
                      { fontWeight: 600, marginBottom: 7 },
                    ]}
                  >
                    {title}
                  </Text>
                ) : null}
                <EntryHeader
                  title={project.title}
                  meta={formatPeriod(project.period)}
                />
                <PdfMarkdown>{contribution}</PdfMarkdown>
              </View>
            ))
          )}
        </Section>

        <Section title="자격증">
          {CERTIFICATIONS.map((certification) => (
            <View key={certification.title} style={styles.entry} wrap={false}>
              <EntryHeader
                title={certification.title}
                subtitle={certification.issuer}
                meta={certification.issueDate.slice(0, 7).replace("-", ".")}
              />
            </View>
          ))}
        </Section>
      </Page>

      <Page size="A4" style={styles.page}>
        <Section title={PORTFOLIO_FAQ_TITLE}>
          {PORTFOLIO_FAQ.map(({ id, question, answer, related }) => (
            <View key={id} style={faqStyles.turn} wrap={false}>
              <Text style={[faqStyles.bubble, faqStyles.question]}>
                {question}
              </Text>
              <Text style={[styles.entrySubtitle, faqStyles.author]}>
                {USER.displayName}
              </Text>
              <View style={[faqStyles.bubble, faqStyles.answer]}>
                {answer.map((paragraph) => (
                  <Text key={paragraph} style={styles.paragraph}>
                    {paragraph}
                  </Text>
                ))}
                <Link
                  src={getFaqDocumentHref(related.href)}
                  style={[styles.link, faqStyles.link]}
                >
                  {related.label}
                </Link>
              </View>
            </View>
          ))}
        </Section>
      </Page>
    </Document>
  )
}
