"use client"

import * as React from "react"
import { Check } from "lucide-react"

import { Button } from "./button"
import styles from "./stepper.module.css"

type Step = {
  label: string
  content: React.ReactNode
  ready?: boolean
  hideHeading?: boolean
}

type StepperProps = {
  steps: readonly Step[]
  label: string
  summary: React.ReactNode
  onReset?: () => void
  compact?: boolean
}

function Stepper({
  steps,
  label,
  summary,
  onReset,
  compact = false,
}: StepperProps) {
  const [current, setCurrent] = React.useState(0)
  const [visited, setVisited] = React.useState(0)
  const [finished, setFinished] = React.useState(false)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const activeStep = React.useRef<HTMLButtonElement>(null)
  const activeContent = React.useRef<HTMLDivElement>(null)
  const moved = React.useRef<"keyboard" | "pointer" | null>(null)
  const id = React.useId()
  const last = current === steps.length - 1
  const ready = steps[current]?.ready !== false
  const hideHeading = !finished && steps[current]?.hideHeading

  React.useLayoutEffect(() => {
    if (!moved.current) return
    const keyboard = moved.current === "keyboard"
    moved.current = null
    if (keyboard && hideHeading) {
      const fields = activeContent.current?.querySelectorAll<HTMLElement>(
        "input:not([type=hidden]), textarea, select"
      )
      const field = Array.from(fields ?? []).find(
        (element) =>
          !element.matches(":disabled, [readonly], [aria-disabled=true]") &&
          !element.closest("[inert]") &&
          element.getClientRects().length &&
          getComputedStyle(element).visibility === "visible"
      )
      const target = field ?? activeStep.current
      target?.focus()
      return
    }
    heading.current?.focus({ preventScroll: true })
  }, [current, finished, hideHeading])

  function move(index: number, event: React.MouseEvent<HTMLButtonElement>) {
    if (index < 0 || index >= steps.length || (index === current && !finished))
      return
    moved.current = event.detail === 0 ? "keyboard" : "pointer"
    setCurrent(index)
    setVisited((previous) => Math.max(index, previous))
    setFinished(false)
  }

  function next(event: React.MouseEvent<HTMLButtonElement>) {
    if (!ready) return
    if (last) {
      moved.current = event.detail === 0 ? "keyboard" : "pointer"
      setFinished(true)
    } else move(current + 1, event)
  }

  function reset(event: React.MouseEvent<HTMLButtonElement>) {
    moved.current = event.detail === 0 ? "keyboard" : "pointer"
    setCurrent(0)
    setVisited(0)
    setFinished(false)
    onReset?.()
  }

  if (!steps.length) return null
  return (
    <div
      data-slot="stepper"
      className={styles.root}
      data-compact={compact || undefined}
    >
      <ol aria-label={label} className={styles.steps}>
        {steps.map(({ label: name }, index) => {
          const active = !finished && current === index
          const complete = finished || index < current
          const locked =
            index > visited ||
            steps.slice(0, index).some((step) => step.ready === false)
          return (
            <li key={name}>
              <Button
                ref={active ? activeStep : undefined}
                type="button"
                variant="tool"
                data-slot="stepper-step"
                data-state={
                  active ? "current" : complete ? "complete" : "pending"
                }
                className={styles.step}
                aria-current={active ? "step" : undefined}
                aria-label={
                  name + (complete ? " 완료" : active ? " 현재 단계" : " 대기")
                }
                disabled={!compact && locked}
                onClick={(event) => move(index, event)}
              >
                <span className={styles.marker} aria-hidden>
                  {complete ? <Check size={16} strokeWidth={2.5} /> : index + 1}
                </span>
                <span>{name}</span>
              </Button>
            </li>
          )
        })}
      </ol>
      {!compact && (
        <>
          <div role="group" aria-labelledby={id} className={styles.panel}>
            <h3
              tabIndex={-1}
              ref={heading}
              id={id}
              className={hideHeading ? "sr-only" : styles.heading}
            >
              {finished ? "완료" : steps[current].label}
            </h3>
            {finished
              ? summary
              : steps.map(({ label: name, content }, index) => (
                  <div
                    key={name}
                    hidden={current !== index}
                    ref={current === index ? activeContent : undefined}
                  >
                    {content}
                  </div>
                ))}
          </div>
          <div className={styles.actions}>
            {finished ? (
              <Button
                type="button"
                variant="weak"
                color="dark"
                size="md"
                direction="1"
                onClick={reset}
              >
                처음부터
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="weak"
                  color="dark"
                  direction="1"
                  size="md"
                  disabled={current === 0}
                  onClick={(event) => move(current - 1, event)}
                >
                  이전
                </Button>
                <Button
                  type="button"
                  variant="fill"
                  color="primary"
                  direction="1"
                  size="md"
                  disabled={!ready}
                  onClick={next}
                >
                  {last ? "완료" : "다음"}
                </Button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export { Stepper }
