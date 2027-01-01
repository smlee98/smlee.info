"use client"

import * as React from "react"
import {
  Check,
  ChevronDown,
  CircleAlert,
  CircleDashed,
  LoaderCircle,
  Pause,
  ShieldCheck,
} from "lucide-react"
import { Collapsible as CollapsiblePrimitive } from "radix-ui"

import styles from "./agent-progress.module.css"
import { Button } from "./button"
import { ProgressBar } from "./progress-bar"

function Collapsible({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

function CollapsibleTrigger({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>) {
  return (
    <CollapsiblePrimitive.CollapsibleTrigger
      data-slot="collapsible-trigger"
      {...props}
    />
  )
}

function CollapsibleContent({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>) {
  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-slot="collapsible-content"
      {...props}
    />
  )
}

const states = {
  done: { label: "완료", icon: Check },
  running: { label: "진행 중", icon: LoaderCircle },
  waiting: { label: "대기", icon: CircleDashed },
  approval: { label: "승인 대기", icon: ShieldCheck },
  stopped: { label: "중지", icon: Pause },
  failed: { label: "실패", icon: CircleAlert },
}

type Stage = {
  title: string
  detail: string
  notice?: string
  result?: string
}
type Phase = "running" | "approval" | "stopped" | "failed"
export type AgentAction =
  "advance" | "stop" | "approve" | "decline" | "retry" | "reset"
type AgentProgressProps = {
  title: string
  steps: readonly Stage[]
  completed: number
  phase?: Phase
  onAction?: (action: AgentAction) => void
  compact?: boolean
}

function Step({
  step,
  state,
  compact,
}: {
  step: Stage
  state: keyof typeof states
  compact: boolean
}) {
  const { label, icon: Icon } = states[state]
  return (
    <li data-state={state}>
      <Collapsible>
        <CollapsibleTrigger className={styles.trigger} disabled={compact}>
          <Icon aria-hidden size={16} />
          <span>{step.title}</span>
          <span className={styles.sr}>{label}</span>
          {!compact && (
            <ChevronDown aria-hidden size={16} className={styles.chevron} />
          )}
        </CollapsibleTrigger>
        <CollapsibleContent className={styles.detail}>
          {state === "done" && step.result ? step.result : step.detail}
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
}

export function AgentProgress({
  title,
  steps,
  completed,
  phase = "running",
  onAction,
  compact = false,
}: AgentProgressProps) {
  const count = Number.isFinite(completed)
    ? Math.min(steps.length, Math.max(0, Math.floor(completed)))
    : 0
  const done = count === steps.length
  const current = steps[count]
  const status = done ? "완료" : states[phase].label
  const heading = React.useId()
  const actions = React.useRef<HTMLDivElement>(null)
  const moveFocus = React.useRef(false)
  React.useLayoutEffect(() => {
    if (moveFocus.current && document.activeElement === document.body) {
      actions.current?.querySelector("button")?.focus()
    }
    moveFocus.current = false
  }, [count, phase])
  return (
    <div
      data-slot="agent-progress"
      role="group"
      aria-labelledby={heading}
      className={styles.panel}
      data-compact={compact}
    >
      <div className={styles.header}>
        <strong id={heading}>{title}</strong>
        <span role="status">
          {count}/{steps.length}
          <span className={styles.sr}>
            {done ? " 완료" : " 완료, " + current.title + " " + status}
          </span>
        </span>
      </div>
      <ProgressBar
        value={count}
        max={steps.length}
        aria-label={title + " 진행률"}
        aria-valuetext={steps.length + "단계 중 " + count + "단계 완료"}
      />
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <Step
            key={index}
            step={step}
            state={index < count ? "done" : index === count ? phase : "waiting"}
            compact={compact}
          />
        ))}
      </ol>
      {!compact && onAction && (
        <div
          className={styles.actions}
          ref={actions}
          onClickCapture={(event) => {
            moveFocus.current = event.detail === 0
          }}
        >
          {done ? (
            <Button
              type="button"
              variant="weak"
              color="dark"
              size="sm"
              onClick={() => onAction("reset")}
            >
              다시 시작
            </Button>
          ) : phase === "approval" ? (
            <>
              {current.notice && (
                <div className={styles.notice}>{current.notice}</div>
              )}
              <Button
                type="button"
                variant="weak"
                color="dark"
                size="sm"
                onClick={() => onAction("decline")}
              >
                거절
              </Button>
              <Button
                type="button"
                variant="fill"
                color="dark"
                size="sm"
                onClick={() => onAction("approve")}
              >
                승인
              </Button>
            </>
          ) : phase === "failed" || phase === "stopped" ? (
            <>
              {phase === "failed" && current.notice && (
                <div className={styles.notice} data-error="true">
                  {current.notice}
                </div>
              )}
              <Button
                type="button"
                variant="weak"
                size="sm"
                onClick={() => onAction("retry")}
              >
                {phase === "failed" ? "다시 시도" : "이어하기"}
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="weak"
                color="dark"
                size="sm"
                onClick={() => onAction("stop")}
              >
                중지
              </Button>
              <Button
                type="button"
                variant="fill"
                color="dark"
                size="sm"
                onClick={() => onAction("advance")}
              >
                다음 단계
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
