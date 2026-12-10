import { describe, expect, it } from "vitest"

import {
  PORTFOLIO_FEATURED_PROJECTS,
  PORTFOLIO_SECTIONS,
  RESUME_CASE_GROUPS,
  RESUME_INTRO,
  RESUME_TECH_STACK,
} from "./document-content"
import { PROJECTS, WORK_PROJECTS } from "./projects"
import { TECH_STACK } from "./tech-stack"
import { USER } from "./user"

describe("resume content", () => {
  it("uses a one-paragraph introduction and existing core skills", () => {
    expect(USER.about.startsWith(RESUME_INTRO)).toBe(true)
    expect(RESUME_INTRO).not.toMatch(/\n\n/)

    const coreSkills = RESUME_TECH_STACK.flatMap(({ skills }) => skills)
    expect(coreSkills).toHaveLength(11)
    expect(new Set(coreSkills).size).toBe(coreSkills.length)
    for (const skill of coreSkills) {
      expect(TECH_STACK.some(({ title }) => title === skill)).toBe(true)
    }
  })

  it("groups all six work cases and preserves their source participation periods", () => {
    expect(
      RESUME_CASE_GROUPS.map(({ title, cases }) => [title, cases.length])
    ).toEqual([
      ["업무용 웹과 생성형 AI", 4],
      ["RPA 포털 퍼블리싱", 2],
    ])
    const cases = RESUME_CASE_GROUPS.flatMap((group) => group.cases)
    expect(cases.map(({ project }) => project.id)).toEqual(
      WORK_PROJECTS.map(({ id }) => id)
    )
    for (const { project, contribution } of cases) {
      expect(project).toBe(WORK_PROJECTS.find(({ id }) => id === project.id))
      expect(contribution).not.toBe(project.description)
      expect(contribution).not.toHaveLength(0)
    }
  })
})

describe("portfolio document content", () => {
  const source = [...PROJECTS, ...WORK_PROJECTS]
  const documentProjects = PORTFOLIO_SECTIONS.flatMap(
    ({ projects }) => projects
  )

  it("puts three featured cases first and retains every project once", () => {
    expect(PORTFOLIO_FEATURED_PROJECTS.map(({ id }) => id)).toEqual([
      "g-corp-genai-platform",
      "d-corp-custom-genai",
      "krdscn-ui",
    ])
    expect(documentProjects.map(({ id }) => id).sort()).toEqual(
      source.map(({ id }) => id).sort()
    )
  })

  it("uses fourteen selected source images without editing the original galleries", () => {
    expect(
      documentProjects.flatMap(({ previews }) => previews ?? [])
    ).toHaveLength(14)
    expect(source.flatMap(({ previews }) => previews ?? [])).toHaveLength(24)

    for (const project of documentProjects) {
      const original = source.find(({ id }) => id === project.id)
      expect(project.title).toBe(original?.title)
      expect(project.link).toBe(original?.link)
      expect(project.github).toBe(original?.github)
      expect(project.previews?.length ?? 0).toBeLessThanOrEqual(3)
      for (const preview of project.previews ?? []) {
        expect(original?.previews).toContainEqual(
          expect.objectContaining({ src: preview.src, alt: preview.alt })
        )
      }
    }
  })

  it("adds distinct technical detail to each featured case without editing home copy", () => {
    const [g, d, krds] = PORTFOLIO_FEATURED_PROJECTS
    expect(g.description).toContain("SSE로 응답 토큰")
    expect(d.description).toContain("내부망과 외부망")
    expect(krds.description).toContain("aria-invalid")
    expect(krds.description).toContain("/blog/krdscn-ui-proving")

    for (const project of PORTFOLIO_FEATURED_PROJECTS) {
      expect(project.description).not.toBe(
        source.find(({ id }) => id === project.id)?.description
      )
    }
  })
})
