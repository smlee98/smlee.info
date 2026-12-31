// Adapted from src/components/ui/stepper.tsx
"use client"

import type { ComponentProps, ReactNode } from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

import type { StepperProps } from "./props"

import "./style.css"

export type Step = {
  id: string
  label: ReactNode
  status?: "complete" | "error"
  disabled?: boolean
}
export function StepList({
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
    <ol className={cn(className)} {...props}>
      {steps.map(({ id, label, status, disabled }, index) => {
        const state = id === value ? "active" : status
        const marker = (
          <span data-state={state}>
            {state === "complete" ? (
              <Check size={16} aria-label={index + 1 + "단계 완료"} />
            ) : (
              index + 1
            )}
          </span>
        )
        if (!onValueChange)
          return (
            <li
              key={id}
              data-slot="stepper-step"
              aria-current={id === value ? "step" : undefined}
            >
              {marker}
              {label}
            </li>
          )
        return (
          <li key={id}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onValueChange(id)}
              data-slot="stepper-step"
              aria-current={id === value ? "step" : undefined}
            >
              {marker}
              {label}
            </button>
          </li>
        )
      })}
    </ol>
  )
}

export function Stepper({
  steps,
  current,
  onChange,
  onFinish,
  vertical,
  pending,
  readOnly,
}: StepperProps) {
  const index = steps.findIndex((s) => s.id === current)
  return (
    <div
      className="smlee-stepper"
      data-vertical={vertical}
      data-read-only={readOnly}
    >
      <StepList
        value={current}
        onValueChange={onChange}
        steps={steps.map((step, i) => ({
          ...step,
          status: i < index && step.valid ? "complete" : undefined,
          disabled:
            pending || (i > index && steps.slice(0, i).some((s) => !s.valid)),
        }))}
      />
      {!readOnly && (
        <div className="smlee-stepper-actions">
          <button
            type="button"
            disabled={index < 1 || pending}
            onClick={() => onChange(steps[index - 1].id)}
          >
            이전
          </button>
          <button
            type="button"
            disabled={pending || !steps[index]?.valid}
            onClick={() =>
              index === steps.length - 1
                ? onFinish()
                : onChange(steps[index + 1].id)
            }
          >
            {pending ? "처리 중" : index === steps.length - 1 ? "완료" : "다음"}
          </button>
        </div>
      )}
    </div>
  )
}
