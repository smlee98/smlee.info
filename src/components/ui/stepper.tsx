import type { ComponentProps, ReactNode } from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

export type Step = {
  id: string
  label: ReactNode
  status?: "complete" | "error"
  disabled?: boolean
}
export function Stepper({
  steps,
  value,
  onValueChange,
  className,
  ...props
}: ComponentProps<"ol"> & {
  steps: Step[]
  value: string
  onValueChange?: (step: string) => void
}) {
  return (
    <ol
      className={cn(
        "flex flex-wrap items-start justify-between gap-1.5",
        className
      )}
      {...props}
    >
      {steps.map(({ id, label, status, disabled }, index) => {
        const state = id === value ? "active" : status
        return (
          <li key={id} className="relative flex-1 text-center">
            <button
              type="button"
              disabled={!onValueChange || disabled}
              onClick={() => onValueChange?.(id)}
              data-slot="stepper-step"
              aria-current={id === value ? "step" : undefined}
              className="group flex w-full flex-col items-center gap-1.5 rounded-xl p-1.5 text-xs font-medium text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring enabled:hover:bg-muted aria-current:text-foreground"
            >
              <span
                className={cn(
                  "grid size-8 place-items-center rounded-full bg-muted",
                  state === "active" &&
                    "bg-[var(--ui-solid,var(--primary))] text-[var(--ui-action-fg,var(--primary-foreground))]",
                  state === "complete" &&
                    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                  state === "error" && "bg-destructive/15 text-destructive"
                )}
              >
                {state === "complete" ? (
                  <>
                    <Check className="size-4" aria-hidden />
                    <span className="sr-only">{index + 1}단계 완료</span>
                  </>
                ) : (
                  index + 1
                )}
              </span>
              {label}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
