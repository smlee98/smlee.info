import { describe, expect, it } from "vitest"

import {
  PORTFOLIO_FEATURED_PROJECTS,
  PORTFOLIO_SECTIONS,
  RESUME_CASE_GROUPS,
  RESUME_EXPERIENCES,
  RESUME_INTRO,
  RESUME_SKILLS,
} from "./document-content"
import { EXPERIENCES } from "./experiences"
import { PROJECTS, WORK_PROJECTS } from "./projects"
import { TECH_STACK } from "./tech-stack"

describe("resume content", () => {
  it("tells the Gridone career in order and closes with the gas-platform scope", () => {
    const story = EXPERIENCES[0].positions[0].description ?? ""
    const resumeStory = RESUME_EXPERIENCES[0].positions[0].description ?? ""
    const milestones = [
      "RPA 개발자로 시작",
      "멘토·멘티",
      "국회사무처 파일럿",
      "Automation Portal",
      "K-water GPT",
      "한국지역난방공사",
      "한국가스기술공사",
    ]
    for (const text of [story, resumeStory]) {
      const positions = milestones.map((milestone) => text.indexOf(milestone))
      expect(positions[0]).toBeGreaterThanOrEqual(0)
      expect(
        positions.every(
          (index, step) => step === 0 || index > positions[step - 1]
        )
      ).toBe(true)
    }
    expect(resumeStory.length).toBeLessThan(story.length)
    expect(story.slice(story.indexOf("한국가스기술공사"))).toContain(
      "AI 회의록과 비주얼 에이전트 빌더"
    )
    expect(
      WORK_PROJECTS.find(({ id }) => id === "kibo-rpa")?.link
    ).toBeUndefined()
  })

  it("pairs the introduction with four evidence-backed competency bullets", () => {
    const [summary, competencies, ...extra] = RESUME_INTRO.split("\n\n")
    expect(summary).toContain("프론트엔드 엔지니어")
    expect(summary).toContain("6년 넘게")
    expect(summary).toContain("공개 이후 운영까지 직접")
    expect(competencies.startsWith("- 서비스 개발·운영:")).toBe(true)
    expect(competencies.match(/^- .+/gm)).toHaveLength(4)
    expect(competencies).toContain("HWP·PDF 원문")
    expect(competencies).toContain("UI 항목 43종")
    expect(competencies).toContain("체크박스 라벨 정렬")
    expect(extra).toEqual([])
  })

  it("keeps source employment dates when shortening the career story", () => {
    const source = EXPERIENCES[0].positions[0]
    const documentPosition = RESUME_EXPERIENCES[0].positions[0]
    expect(documentPosition.employmentPeriod).toEqual(source.employmentPeriod)
    expect(documentPosition.description).not.toEqual(source.description)
  })

  it("uses existing core skills in the requested order", () => {
    expect(RESUME_SKILLS).toEqual([
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "SWR",
      "Jotai",
      "TanStack Query",
      "Zod",
      "Node.js",
      "Docker",
      "GitLab CI",
      "Playwright",
    ])
    for (const skill of RESUME_SKILLS) {
      expect(TECH_STACK.some(({ title }) => title === skill)).toBe(true)
    }
  })

  it("leads with service operations and keeps AI cases in chronological order", () => {
    expect(
      RESUME_CASE_GROUPS.map(({ title, cases }) => [title, cases.length])
    ).toEqual([
      ["서비스 개발·운영과 문서 뷰어", 2],
      ["업무 포털과 생성형 AI: 국회 파일럿에서 공공 납품까지", 5],
      ["RPA 개발에서 웹 퍼블리싱까지", 4],
    ])
    expect(
      RESUME_CASE_GROUPS[1].cases.map(({ project }) => project.id)
    ).toEqual([
      "national-assembly-ai-pilot",
      "gridone-automation-portal",
      "w-corp-genai-rag",
      "d-corp-custom-genai",
      "g-corp-genai-platform",
    ])
    expect(RESUME_CASE_GROUPS[0].cases[0].project.id).toBe("gridone-homepage")
    const cases = RESUME_CASE_GROUPS.flatMap((group) => group.cases)
    expect(cases.map(({ project }) => project.id).sort()).toEqual(
      WORK_PROJECTS.map(({ id }) => id).sort()
    )
    for (const { project, contribution } of cases) {
      expect(project).toBe(WORK_PROJECTS.find(({ id }) => id === project.id))
      expect(contribution).not.toBe(project.description)
      expect(contribution).not.toHaveLength(0)
    }
  })

  it("uses the recorded publishing scope and describes what users can do", () => {
    const cases = RESUME_CASE_GROUPS.flatMap((group) => group.cases)
    const contribution = (id: string) =>
      cases.find(({ project }) => project.id === id)?.contribution

    expect(contribution("gridone-homepage")).toContain(
      "코드 수정을 요청하지 않고 공지와 자료를 게시"
    )
    expect(contribution("w-corp-genai-rag")).toContain(
      "생성 중인 답변과 HWP·PDF 원문을 확인"
    )
    expect(contribution("n-bank-rpa")).toContain("88개 화면")
    expect(contribution("k-life-rpa-portal")).toContain("100여 개 화면")
  })
})

describe("portfolio document content", () => {
  const source = [...PROJECTS, ...WORK_PROJECTS]
  const documentProjects = PORTFOLIO_SECTIONS.flatMap(
    ({ projects }) => projects
  )

  it("features the official homepage first and retains every project once", () => {
    expect(PORTFOLIO_FEATURED_PROJECTS.map(({ id }) => id)).toEqual([
      "gridone-homepage",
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

  it("shows separate visitor and operator needs while retaining implementation detail", () => {
    const [homepage, g, d, krds] = PORTFOLIO_FEATURED_PROJECTS
    expect(homepage.description).toContain("공개 이후 홈페이지 운영")
    expect(homepage.description).toContain("운영자용 에디터·게시판")
    expect(homepage.description).toContain("바로 문의")
    expect(homepage.description).toContain("게시물을 직접 편집하고 공개")
    expect(g.description).toContain("SSE로 응답 토큰")
    expect(d.description).toContain("내부망과 외부망")
    expect(krds.description).toContain("aria-invalid")
    expect(krds.description).toContain("체크박스 라벨 정렬")
    expect(krds.description).toContain("AI를 가장 적극적으로 활용")
    expect(krds.description).toContain("UI 항목 43종")
    for (const slug of ["why", "a11y-story", "proving"]) {
      expect(krds.description).toContain(
        `https://smlee.info/blog/krdscn-ui-${slug}`
      )
    }

    for (const project of PORTFOLIO_FEATURED_PROJECTS) {
      expect(project.description).not.toBe(
        source.find(({ id }) => id === project.id)?.description
      )
    }
  })

  it("explains the RAG stream adapter in the relevant portfolio project", () => {
    const rag = documentProjects.find(({ id }) => id === "w-corp-genai-rag")

    expect(rag?.description).toContain("Vercel AI SDK가 읽을 수 있는 스트림")
    expect(rag?.description).toContain("변환 로직을 화면과 분리")
  })
})
