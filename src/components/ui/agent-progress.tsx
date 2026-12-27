"use client"

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"
import {
  Check,
  ChevronDown,
  Circle,
  CircleAlert,
  CirclePause,
  LoaderCircle,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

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

const disclosureMotion =
  "overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down duration-[var(--ui-enter,170ms)] ease-[var(--ui-ease,ease-out)] motion-reduce:animate-none! [[data-ui-motion=reduce]_&]:animate-none!"

const disclosureChevron =
  "size-3.5 shrink-0 text-muted-foreground transition-transform duration-[var(--ui-enter,170ms)] ease-[var(--ui-ease,ease-out)] group-data-[state=open]/work:rotate-180 motion-reduce:transition-none [[data-ui-motion=reduce]_&]:transition-none"

function WorkStatusIcon({ status }: { status: WorkStatus }) {
  const Icon = icons[status]
  return (
    <Icon
      aria-hidden="true"
      className={cn(
        "size-4 shrink-0 text-muted-foreground",
        status === "running" &&
          "motion-safe:animate-spin [[data-ui-motion=reduce]_&]:animate-none",
        status === "error" && "text-destructive"
      )}
    />
  )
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
      className={cn("group/work w-full min-w-0", className)}
      defaultOpen={defaultOpen}
      {...props}
    >
      <CollapsibleTrigger className="flex min-h-9 w-fit max-w-full items-center gap-2 rounded-[var(--ui-radius-control,0.75rem)] px-2 py-1.5 text-start text-sm text-muted-foreground transition-colors duration-[var(--ui-enter,170ms)] hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ui-focus,var(--ring))] data-[state=open]:text-foreground motion-reduce:transition-none [[data-ui-motion=reduce]_&]:transition-none">
        {status && <WorkStatusIcon status={status} />}
        <span className="min-w-0 font-medium wrap-anywhere">
          {label}
          {status && (
            <span
              className={
                showStatus
                  ? "text-xs font-normal text-muted-foreground"
                  : "sr-only"
              }
            >
              {" "}
              · {labels[status]}
            </span>
          )}
        </span>
        <ChevronDown aria-hidden="true" className={disclosureChevron} />
      </CollapsibleTrigger>
      <CollapsibleContent className={disclosureMotion}>
        <div className="ms-4 mt-1 mb-2 min-w-0 border-s border-border ps-3 text-sm leading-relaxed text-muted-foreground">
          {children}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

type WorkStep = { id: string; label: string; status: WorkStatus }
function AgentProgress({
  steps,
  foldCompleted = false,
  onCancel,
  label,
  status,
  className,
  ...props
}: Omit<ComponentProps<typeof WorkDisclosure>, "children" | "status"> & {
  status: WorkStatus
  steps: WorkStep[]
  foldCompleted?: boolean
  onCancel?: () => void
}) {
  const [showCompleted, toggleCompleted] = useState(false)
  const complete = steps.filter((step) => step.status === "complete").length

  return (
    <Collapsible
      data-slot="work-disclosure"
      data-work="progress"
      className={cn("group/work mb-1 w-full min-w-0", className)}
      defaultOpen
      {...props}
    >
      <div className="flex min-w-0 items-center gap-2 border-b">
        <CollapsibleTrigger className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-md py-1 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <span className="min-w-0 flex-1 text-lg font-semibold tracking-tight wrap-anywhere">
            {label}
          </span>
          <span
            role="status"
            className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums"
          >
            <span aria-hidden>
              {complete} / {steps.length}
            </span>
            <span className="sr-only">
              {steps.length}단계 중 {complete}단계 완료 · {labels[status]}
            </span>
          </span>
          <ChevronDown aria-hidden className={disclosureChevron} />
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className={disclosureMotion}>
        <div className="py-2">
          <ol className="grid">
            {steps.map((step, index) =>
              foldCompleted &&
              step.status === "complete" &&
              !showCompleted ? null : (
                <li
                  key={step.id}
                  data-step-status={step.status}
                  aria-current={step.status === "running" ? "step" : undefined}
                  className={cn(
                    "relative grid min-h-9 min-w-0 grid-cols-[1.125rem_minmax(0,1fr)_auto] items-center gap-x-2.5 py-1 text-[13px] leading-5",
                    step.status === "pending"
                      ? "text-muted-foreground"
                      : "font-medium text-foreground"
                  )}
                >
                  {index < steps.length - 1 && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute start-2 top-[calc(50%+11px)] bottom-[calc(-50%+11px)] border-s border-border"
                    />
                  )}
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-[18px] place-items-center text-xs leading-none tabular-nums",
                      step.status === "complete" &&
                        "text-[var(--ui-secondary-fg,var(--foreground))]",
                      step.status === "running" &&
                        "rounded-full bg-[var(--ui-solid,var(--primary))] text-[var(--ui-action-fg,var(--primary-foreground))]",
                      step.status === "error" && "text-destructive"
                    )}
                  >
                    {step.status === "complete" ? (
                      <Check className="size-3.5" />
                    ) : step.status === "error" ? (
                      <CircleAlert className="size-3.5" />
                    ) : step.status === "running" ? (
                      <span className="size-1 rounded-full bg-current" />
                    ) : (
                      String(index + 1).padStart(2, "0")
                    )}
                  </span>
                  <span className="wrap-anywhere">
                    <span>{step.label}</span>
                    <span className="sr-only"> · {labels[step.status]}</span>
                  </span>
                  {step.status !== "pending" && (
                    <span
                      aria-hidden
                      className={cn(
                        "text-xs font-normal",
                        step.status === "running"
                          ? "text-[var(--ui-secondary-fg,var(--foreground))]"
                          : step.status === "error"
                            ? "text-destructive"
                            : "text-muted-foreground"
                      )}
                    >
                      {labels[step.status]}
                    </span>
                  )}
                </li>
              )
            )}
          </ol>
          {foldCompleted && complete > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mt-1 text-xs text-muted-foreground"
              aria-expanded={showCompleted}
              onClick={() => toggleCompleted((v) => !v)}
            >
              <Check className="size-3.5" aria-hidden />
              완료한 단계 {complete}개
              <ChevronDown
                aria-hidden
                className={showCompleted ? "rotate-180" : undefined}
              />
            </Button>
          )}
          {onCancel && status === "running" && (
            <Button
              className="ms-6 mt-1"
              type="button"
              variant="ghost"
              size="xs"
              onClick={onCancel}
            >
              중단
            </Button>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

/** Receives only user-facing progress text, never hidden model reasoning. */
function Reasoning({
  summary,
  ...props
}: Omit<ComponentProps<typeof WorkDisclosure>, "children"> & {
  summary: string
}) {
  return (
    <WorkDisclosure {...props}>
      <p className="max-w-prose wrap-anywhere">{summary}</p>
    </WorkDisclosure>
  )
}

function ApprovalCard({
  title,
  options,
  onDecision,
  pendingMessage = "처리 중…",
  approvedMessage = "승인됨",
  disabled,
  className,
  ...props
}: Omit<ComponentProps<"form">, "title" | "onSubmit"> & {
  title: string
  options: { id: string; label: string; description?: string }[]
  onDecision: (value: string | null) => Promise<void> | void
  pendingMessage?: string
  approvedMessage?: string
  disabled?: boolean
}) {
  const id = useId()
  const [value, setValue] = useState<string | null>(null)
  const [state, setState] = useState<
    "idle" | "pending" | "approved" | "rejected" | "error"
  >("idle")
  const pending = useRef(false)
  const result = useRef<HTMLSpanElement>(null)
  const retry = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (state === "error" && document.activeElement === result.current)
      retry.current?.focus({ preventScroll: true })
    if (state !== "pending") retry.current = null
  }, [state])
  const settled = state === "approved" || state === "rejected"
  const decide = async (choice: string | null) => {
    if (pending.current || disabled || settled) return
    pending.current = true
    const target = document.activeElement
    if (
      target instanceof HTMLElement &&
      result.current?.closest("form")?.contains(target)
    ) {
      retry.current = target
      result.current.focus({ preventScroll: true })
    }
    setState("pending")
    try {
      await onDecision(choice)
      setState(choice === null ? "rejected" : "approved")
    } catch {
      setState("error")
    } finally {
      pending.current = false
    }
  }
  return (
    <form
      data-slot="approval-card"
      className={cn(
        "w-full max-w-sm rounded-[var(--ui-radius-surface,1.125rem)] border border-border/70 bg-card p-3 sm:p-4",
        className
      )}
      {...props}
      onSubmit={(e) => {
        e.preventDefault()
        if (value !== null && options.some((o) => o.id === value))
          void decide(value)
      }}
    >
      <fieldset
        disabled={disabled || settled || state === "pending"}
        className="min-w-0"
      >
        <legend
          id={id + "-title"}
          className="mb-1 text-sm font-semibold tracking-tight wrap-anywhere"
        >
          {title}
        </legend>
        <RadioGroup
          aria-labelledby={id + "-title"}
          name={id}
          value={value ?? ""}
          onValueChange={setValue}
          disabled={disabled || settled || state === "pending"}
          className="gap-0.5"
        >
          {options.map((o) => (
            <label
              key={o.id}
              className="flex min-h-10 cursor-pointer items-start gap-2.5 rounded-[var(--ui-radius-control,0.75rem)] px-2.5 py-2 transition-colors duration-[var(--ui-enter,170ms)] hover:bg-muted/60 has-[:disabled]:cursor-default has-[[data-state=checked]]:bg-muted motion-reduce:transition-none [[data-ui-motion=reduce]_&]:transition-none"
            >
              <RadioGroupItem value={o.id} className="mt-0.5" />
              <span className="grid min-w-0 gap-0.5 text-sm leading-5 wrap-anywhere">
                <span className="font-medium">{o.label}</span>
                {o.description && (
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    {o.description}
                  </span>
                )}
              </span>
            </label>
          ))}
        </RadioGroup>
        <div className="mt-2 flex flex-wrap justify-end gap-1 border-t border-border/70 pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void decide(null)}
          >
            건너뛰기
          </Button>
          <Button
            type="submit"
            size="sm"
            loading={state === "pending"}
            disabled={!options.some((o) => o.id === value)}
          >
            계속
          </Button>
        </div>
      </fieldset>
      <span
        ref={result}
        tabIndex={-1}
        role="status"
        className={cn(
          "block text-xs leading-relaxed text-muted-foreground",
          state !== "idle" && "mt-2",
          state === "error" && "text-destructive"
        )}
      >
        {state === "approved"
          ? approvedMessage
          : state === "rejected"
            ? "건너뛰었어요"
            : state === "error"
              ? "처리하지 못했어요. 다시 시도해 주세요."
              : state === "pending"
                ? pendingMessage
                : ""}
      </span>
    </form>
  )
}

export {
  AgentProgress,
  ApprovalCard,
  Reasoning,
  WorkDisclosure,
  WorkStatusIcon,
}
export type { WorkStatus, WorkStep }
