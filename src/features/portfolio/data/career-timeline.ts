import { getEmploymentPeriodDetails } from "@/utils/employment-period"

import { EXPERIENCES } from "./experiences"
import { PROJECTS, WORK_PROJECT_CLIENTS, WORK_PROJECTS } from "./projects"

export type TimelineSpan = {
  id: string
  label: string
  markerLabel?: string
  start: Date
  end?: Date
  periodLabel: string
}

export type TimelineRoute = {
  id: "web" | "ai" | "rpa" | "personal"
  label: string
  summary: string
  spans: TimelineSpan[]
}

const ROUTES = [
  {
    id: "web",
    label: "홈페이지와 콘텐츠 관리",
    summary:
      "그리드원 공식 홈페이지를 개발하고 운영했어요. 회사와 솔루션을 소개하는 화면뿐 아니라 운영자가 직접 콘텐츠를 관리하는 화면도 만들었어요.",
    projects: ["gridone-homepage"],
  },
  {
    id: "ai",
    label: "RAG 챗봇과 업무 도구",
    summary:
      "공공기관의 업무용 AI 화면을 만들었어요. 챗봇의 답변을 실시간으로 보여주는 채팅 UI부터 문서와 지식 데이터를 관리하는 화면까지 구현했어요.",
    projects: [
      "w-corp-genai-rag",
      "d-corp-custom-genai",
      "g-corp-genai-platform",
    ],
  },
  {
    id: "rpa",
    label: "웹 퍼블리싱",
    summary:
      "RPA 운영 포털의 대시보드와 업무 화면을 퍼블리싱했어요. 반복되는 요소를 템플릿과 공통 UI로 정리해 여러 화면에서 재사용했어요.",
    projects: ["n-bank-rpa", "k-life-rpa-portal"],
  },
  {
    id: "personal",
    label: "개인·오픈소스",
    summary:
      "공공 프로젝트에서 같은 화면을 반복해 만들지 않도록 KRDS 컴포넌트를 공개했어요. 이 포트폴리오에는 자체 컴포넌트 레지스트리와 기술 블로그도 함께 만들었어요.",
    projects: ["krdscn-ui", "smlee-info"],
  },
] as const satisfies readonly {
  id: TimelineRoute["id"]
  label: string
  summary: string
  projects: readonly string[]
}[]

type DateRange = { start: string; end?: string }

const MARKER_LABELS: Partial<Record<string, string>> = {
  ...WORK_PROJECT_CLIENTS,
  "gridone-homepage": "그리드원",
}

export function getCareerTimelineData(asOf: Date): {
  employment: TimelineSpan & { duration: string }
  routes: TimelineRoute[]
} | null {
  if (!Number.isFinite(asOf.getTime())) return null

  const employer = EXPERIENCES.find(({ id }) => id === "gridone")
  const period = employer?.positions[0]?.employmentPeriod
  if (!employer || !period) return null

  const exact = "exactDates" in period
  const details = getEmploymentPeriodDetails(period, asOf)
  const employment = toTimelineSpan(
    employer.id,
    employer.companyName,
    exact ? period.exactDates : period,
    exact,
    details
  )
  if (!employment) return null
  const exactEmploymentEnd = exact ? employment.end : undefined

  const projects = new Map(
    [...PROJECTS, ...WORK_PROJECTS].map((project) => [project.id, project])
  )
  const routes = ROUTES.flatMap(
    ({ id, label, summary, projects: routeProjects }) => {
      const spans = routeProjects
        .flatMap((projectId) => {
          const project = projects.get(projectId)
          if (!project) return []
          const span = toTimelineSpan(projectId, project.title, project.period)
          if (!span) return []

          const dated =
            id === "personal" ? span : capWorkEnd(span, exactEmploymentEnd)
          return [{ ...dated, markerLabel: MARKER_LABELS[projectId] }]
        })
        .sort((a, b) => a.start.getTime() - b.start.getTime())

      return spans.length ? [{ id, label, summary, spans }] : []
    }
  )

  return { employment: { ...employment, duration: details.duration }, routes }
}

function capWorkEnd(span: TimelineSpan, employmentEnd?: Date): TimelineSpan {
  const { end } = span
  if (
    !end ||
    !employmentEnd ||
    end <= employmentEnd ||
    end.getUTCFullYear() !== employmentEnd.getUTCFullYear() ||
    end.getUTCMonth() !== employmentEnd.getUTCMonth()
  ) {
    return span
  }

  // The end of the month is only a plotting bound. Don't draw past the exact
  // employment boundary in that month; the project label stays month-only.
  return { ...span, end: employmentEnd }
}

function toTimelineSpan(
  id: string,
  label: string,
  period: DateRange,
  exact = false,
  display = period
): TimelineSpan | undefined {
  const start = toUtcDate(period.start, "start", exact)
  const end =
    period.end === undefined ? undefined : toUtcDate(period.end, "end", exact)
  if (!start || (period.end !== undefined && (!end || end < start))) return

  return {
    id,
    label,
    start,
    end,
    periodLabel:
      display.start === display.end
        ? display.start
        : `${display.start}–${display.end ?? "현재"}`,
  }
}

function toUtcDate(value: string, boundary: "start" | "end", exact: boolean) {
  if (exact) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return

    const date = new Date(`${value}T00:00:00Z`)
    if (
      Number.isFinite(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    ) {
      return date
    }
    return
  }

  const match = /^(\d{4})(?:\.(0[1-9]|1[0-2]))?$/.exec(value)
  if (!match) return

  // Month-only data covers the recorded month(s) on the UTC axis. The label
  // retains its original precision; the boundary days are for plotting only.
  const month = match[2] ?? (boundary === "start" ? "01" : "12")
  const date = new Date(`${match[1]}-${month}-01T00:00:00Z`)
  if (boundary === "end") date.setUTCMonth(date.getUTCMonth() + 1, 0)

  return date
}
