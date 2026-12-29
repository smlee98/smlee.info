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
    view: lazy(() => import("./save")),
  },
  "scenario-feedback": {
    name: "로딩과 피드백",
    view: lazy(() => import("./feedback")),
  },
  "scenario-motion": {
    name: "텍스트와 움직임",
    view: lazy(() => import("./motion")),
  },
  "scenario-account": {
    name: "로그인과 회원가입",
    view: lazy(() => import("./account")),
  },
  "scenario-dashboard": {
    name: "프로젝트 대시보드",
    view: lazy(() => import("./dashboard")),
  },
  "scenario-assistant": {
    name: "AI 어시스턴트",
    view: lazy(() => import("./assistant")),
  },
  "scenario-preferences": {
    name: "모바일 알림 설정",
    view: lazy(() => import("./preferences")),
  },
}
