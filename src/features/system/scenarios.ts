import { lazy, type ComponentType, type ReactNode } from "react"

export const scenarios: Record<
  string,
  {
    name: string
    view: ComponentType<{
      sample?: string
      renderLink?: (id: string) => ReactNode
    }>
  }
> = {
  "scenario-save": {
    name: "저장과 확인",
    view: lazy(() => import("./scenarios/save")),
  },
  "scenario-feedback": {
    name: "로딩과 피드백",
    view: lazy(() => import("./scenarios/feedback")),
  },
  "scenario-motion": {
    name: "텍스트와 움직임",
    view: lazy(() => import("./scenarios/motion")),
  },
  "scenario-account": {
    name: "로그인과 회원가입",
    view: lazy(() => import("./scenarios/account")),
  },
  "scenario-dashboard": {
    name: "프로젝트 대시보드",
    view: lazy(() => import("./scenarios/dashboard")),
  },
  "scenario-assistant": {
    name: "AI 어시스턴트",
    view: lazy(() => import("./scenarios/assistant")),
  },
  "scenario-preferences": {
    name: "모바일 알림 설정",
    view: lazy(() => import("./scenarios/preferences")),
  },
}
export const flows = [
  ["scenario-account", "로그인과 회원가입"],
  ["form", "프로필 수정"],
  ["scenario-dashboard", "프로젝트 대시보드"],
  ["table", "기간별 작업 내역"],
  ["kanban", "칸반 보드"],
  ["scenario-assistant", "AI 어시스턴트"],
  ["scenario-preferences", "모바일 알림 설정"],
  ["scenario-save", "저장과 확인"],
  ["scenario-feedback", "로딩과 피드백"],
  ["scenario-motion", "텍스트와 움직임"],
] as const
