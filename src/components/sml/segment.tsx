"use client"

import {
  Children,
  cloneElement,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react"
import { useComposedRefs } from "motion/react"
import { ToggleGroup as Primitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { allowsMotion, useHorizontalDrag } from "@/hooks/use-horizontal-drag"

type Single = Extract<ComponentProps<typeof Primitive.Root>, { type: "single" }>

export function Segment({ ref, children, className, ...props }: Single) {
  const [rail, setRail] = useState<HTMLDivElement | null>(null)
  const composed = useComposedRefs(ref, setRail)
  const preview = useRef<HTMLButtonElement | null>(null)
  const align = useCallback(() => {
    if (!rail) return
    const item =
      preview.current ?? rail.querySelector<HTMLElement>('[data-state="on"]')
    const face = rail.querySelector<HTMLElement>("[data-sml-indicator]")
    if (!face) return
    face.hidden = !item
    if (!item) return
    face.style.width = item.offsetWidth + "px"
    face.style.transform = "translateX(" + item.offsetLeft + "px)"
  }, [rail])

  const cancel = useHorizontalDrag(rail, {
    reset: align,
    start() {
      preview.current = null
    },
    move(x) {
      if (!rail) return
      const buttons = Array.from(
        rail.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")
      )
      const face = rail.querySelector<HTMLElement>("[data-sml-indicator]")
      if (!face || !buttons.length) return
      const box = rail.getBoundingClientRect()
      const scale = rail.offsetWidth / box.width
      const follow = allowsMotion(rail)
      let closest = buttons[0]
      let distance = Infinity
      for (const button of buttons) {
        const rect = button.getBoundingClientRect()
        const delta = Math.abs(x - rect.left - rect.width / 2)
        if (delta < distance) {
          distance = delta
          closest = button
        }
      }
      const width = closest.offsetWidth
      const left = follow
        ? Math.max(
            4,
            Math.min(
              rail.offsetWidth - width - 4,
              (x - box.left) * scale - width / 2
            )
          )
        : closest.offsetLeft
      preview.current = closest
      for (const button of buttons)
        button.toggleAttribute("data-preview", button === preview.current)
      rail.toggleAttribute("data-dragging", true)
      face.hidden = false
      face.style.width = width + "px"
      face.style.transform = "translateX(" + left + "px)"
    },
    finish(commit) {
      const item = preview.current
      item?.removeAttribute("data-preview")
      preview.current = null
      rail?.removeAttribute("data-dragging")
      if (commit && item && !item.disabled) {
        item.focus({ preventScroll: true })
        if (item.dataset.state !== "on") item.click()
      }
      align()
    },
  })

  useLayoutEffect(() => {
    if (!rail) return
    const sync = () => {
      cancel.current()
      align()
    }
    const resize = new ResizeObserver(sync)
    function observeItems() {
      resize.disconnect()
      resize.observe(rail!)
      rail!
        .querySelectorAll("button")
        .forEach((button) => resize.observe(button))
      sync()
    }
    observeItems()
    const observer = new MutationObserver((changes) => {
      if (changes.some((change) => change.type === "childList")) observeItems()
      else sync()
    })
    observer.observe(rail, {
      subtree: true,
      childList: true,
      attributeFilter: ["data-state", "disabled"],
    })
    return () => {
      observer.disconnect()
      resize.disconnect()
    }
  }, [rail, align, cancel])

  const indicator = <span hidden aria-hidden data-sml-indicator="" />
  const host = props.asChild
    ? (Children.only(children) as ReactElement<{ children?: ReactNode }>)
    : null
  return (
    <Primitive.Root
      {...props}
      ref={composed}
      data-sml-segment=""
      data-slot="toggle-group"
      className={cn(
        "relative isolate flex w-fit max-w-full touch-pan-y select-none",
        className
      )}
      onPointerDown={(event) => {
        props.onPointerDown?.(event)
        if (
          event.defaultPrevented ||
          props.disabled ||
          (event.target as HTMLElement).closest("button:disabled")
        )
          return
        const face = event.currentTarget.querySelector("[data-sml-indicator]")
        if (
          !face ||
          !event.isPrimary ||
          event.button !== 0 ||
          !allowsMotion(event.currentTarget)
        )
          return
        face
          .getAnimations()
          .filter((animation) => animation.id === "lift")
          .forEach((animation) => animation.cancel())
        face.animate(
          [
            { scale: "1" },
            { scale: "1.06 1.035", offset: 0.42 },
            { scale: "1" },
          ],
          {
            id: "lift",
            duration: 227,
            easing: "ease-out",
          }
        )
      }}
    >
      {host ? (
        cloneElement(host, undefined, indicator, host.props.children)
      ) : (
        <>
          {indicator}
          {children}
        </>
      )}
    </Primitive.Root>
  )
}

export function SegmentItem({
  className,
  ...props
}: ComponentProps<typeof Primitive.Item>) {
  return (
    <Primitive.Item
      {...props}
      data-slot="toggle-group-item"
      className={cn(
        "relative min-w-0 flex-1 rounded-xl px-3 text-sm font-medium whitespace-nowrap text-muted-foreground outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 data-[state=on]:text-foreground",
        className
      )}
    />
  )
}
