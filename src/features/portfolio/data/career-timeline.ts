import { getEmploymentPeriodDetails } from "@/utils/employment-period"

import { EXPERIENCES } from "./experiences"
import {
  PROJECTS,
  RAG_CAREER_STORY,
  RPA_START_STORY,
  WEB_PUBLISHING_STORY,
  WORK_PROJECT_CLIENTS,
  WORK_PROJECTS,
} from "./projects"

export type TimelineSpan = {
  id: string
  label: string
  markerLabel?: string
  start: Date
  end?: Date
  periodLabel: string
}

export type TimelineRoute = {
  id: "web" | "ai" | "rpa" | "publishing" | "personal"
  label: string
  summary: string
  spans: TimelineSpan[]
}

const ROUTES = [
  {
    id: "rpa",
    label: "RPA 개발",
    summary: RPA_START_STORY,
    projects: ["kibo-rpa", "ked-rpa"],
  },
  {
    id: "publishing",
    label: "웹 퍼블리싱",
    summary: WEB_PUBLISHING_STORY,
    projects: ["n-bank-rpa", "k-life-rpa-portal"],
  },
  {
    id: "web",
    label: "웹 서비스와 문서 뷰어",
    summary:
      "OCR로 문서에서 읽어 낸 정보를 화면에서 확인할 수 있게 했어요. 그리드원 공식 홈페이지는 방문자가 자료를 찾고 담당자가 새 소식을 올리는 화면을 함께 만들었어요.",
    projects: ["gridone-ocr-viewer", "gridone-homepage"],
  },
  {
    id: "ai",
    label: "RAG 챗봇과 업무 도구",
    summary: RAG_CAREER_STORY,
    projects: [
      "national-assembly-ai-pilot",
      "gridone-automation-portal",
      "w-corp-genai-rag",
      "d-corp-custom-genai",
      "g-corp-genai-platform",
    ],
  },
  {
    id: "personal",
    label: "개인·오픈소스",
    summary:
      "공공 프로젝트에서 반복하던 화면 작업을 줄이려고 KRDS 컴포넌트를 공개했어요. 이 사이트에 컴포넌트와 작업 기록을 모으고, 사내에서 쓰던 업무 기록 도구는 개인과 팀이 쓸 수 있는 Daymark로 다시 설계했어요.",
    projects: ["krdscn-ui", "smlee-info", "daymark"],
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
  "gridone-ocr-viewer": "OCR Viewer",
  "national-assembly-ai-pilot": "국회 파일럿",
  "gridone-automation-portal": "Automation Portal",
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

  const periodLabel =
    display.start === display.end
      ? display.start
      : `${display.start}–${display.end ?? "현재"}`
  return {
    id,
    label,
    start,
    end,
    periodLabel,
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
