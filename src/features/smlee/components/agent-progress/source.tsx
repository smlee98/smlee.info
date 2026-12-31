// Adapted from src/components/ui/agent-progress.tsx
"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  Check,
  ChevronDown,
  Circle,
  CircleAlert,
  CirclePause,
  LoaderCircle,
} from "lucide-react"

import { ActionButton as Action } from "@/features/smlee/components/button"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./collapsible"
import type { AgentProgressProps } from "./props"

import "./style.css"

type WorkStatus = "pending" | "running" | "complete" | "error" | "stopped"
const labels = {
  pending: "대기",
  running: "진행 중",
  complete: "완료",
  error: "오류",
  stopped: "중단",
}
const icons = {
  pending: Circle,
  running: LoaderCircle,
  complete: Check,
  error: CircleAlert,
  stopped: CirclePause,
}
function WorkStatusIcon({ status }: { status: WorkStatus }) {
  const Icon = icons[status]
  return <Icon aria-hidden="true" data-status={status} />
}
function WorkDisclosure({
  label,
  status,
  children,
  defaultOpen,
  showStatus = false,
  className,
  ...props
}: ComponentProps<typeof Collapsible> & {
  label: ReactNode
  showStatus?: boolean
  status?: WorkStatus
}) {
  return (
    <Collapsible
      data-slot="work-disclosure"
      className={className}
      defaultOpen={defaultOpen}
      {...props}
    >
      <CollapsibleTrigger>
        {status && <WorkStatusIcon status={status} />}
        <span>
          {label}
          {status && (
            <span
              className={showStatus ? "smlee-agent-progress-label" : "sr-only"}
            >
              {" "}
              · {labels[status]}
            </span>
          )}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="smlee-agent-progress-arrow"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="smlee-agent-progress-detail">
        <div>{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}
export { WorkDisclosure }

export function AgentProgress({
  steps,
  onStop,
  onRetry,
  onReview,
  phase,
}: AgentProgressProps) {
  return (
    <section className="smlee-agent-progress">
      <ol>
        {steps.map((s) => (
          <li key={s.id}>
            <WorkDisclosure
              label={s.title}
              showStatus
              status={
                s.status === "done"
                  ? "complete"
                  : s.status === "running"
                    ? "running"
                    : s.status === "failed"
                      ? "error"
                      : "pending"
              }
            >
              {s.summary && <p>{s.summary}</p>}
            </WorkDisclosure>
            {s.status === "failed" && (
              <Action variant="secondary" onClick={() => onRetry(s.id)}>
                다시 시도
              </Action>
            )}
          </li>
        ))}
      </ol>
      {phase === "running" ? (
        <Action variant="secondary" onClick={onStop}>
          중단
        </Action>
      ) : phase === "review" ? (
        <Action variant="default" onClick={onReview}>
          검토 요청
        </Action>
      ) : phase === "stopped" ? (
        <Action
          variant="secondary"
          onClick={() =>
            onRetry(steps.find((x) => x.status !== "done")?.id ?? "")
          }
        >
          이어서 진행
        </Action>
      ) : (
        <strong role="status">검토 요청을 보냈어요.</strong>
      )}
    </section>
  )
}
