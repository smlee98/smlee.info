"use client"

import { useLayoutEffect, useRef, type RefObject } from "react"

// Disabled form controls drop focus to the body. An async result must not
// interrupt someone who has already moved on to another part of the page.
export function focusInStep(node: HTMLElement | null) {
  if (!node?.isConnected) return
  const { activeElement, body } = node.ownerDocument
  if (
    activeElement !== body &&
    !node.closest("section")?.contains(activeElement)
  )
    return
  node.focus({ preventScroll: true })
  node.scrollIntoView({ block: "nearest", inline: "nearest" })
}

// Wait for the new step's DOM and tabIndex, not the next animation frame.
export function useStepFocus(
  step: string | number | boolean,
  target: RefObject<HTMLElement | null>
) {
  const previous = useRef(step)
  useLayoutEffect(() => {
    if (previous.current === step) return
    previous.current = step
    focusInStep(target.current)
  }, [step, target])
}
