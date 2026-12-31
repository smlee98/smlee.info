"use client"

import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import { useGesture } from "../controls/gesture"
import { minimumLift, spring, stretchTarget } from "../controls/lens"
import styles from "./segment.module.css"

type SegmentProps = {
  label: string
  options: readonly string[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

function resting(index: number) {
  return { position: index, lift: 0, stretch: 1, speed: 0, rise: 0, pull: 0 }
}

export function Segment({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: SegmentProps) {
  const selected = options.indexOf(value)
  const group = React.useRef<HTMLDivElement>(null)
  const gesture = useGesture<HTMLDivElement>(disabled)
  const { cancel } = gesture
  const frame = React.useRef(0)
  const motion = React.useRef(resting(selected))
  const target = React.useRef(selected)
  const held = React.useRef(false)
  const reduced = React.useRef(false)
  const start = React.useRef({ position: selected, width: 0 })
  const clamp = (position: number) =>
    Math.max(0, Math.min(options.length - 1, position))

  const paint = React.useCallback(() => {
    const node = group.current
    if (!node) return
    const { position, lift, stretch } = motion.current
    node.style.setProperty("--animated-position", String(position))
    node.style.setProperty("--lift", String(lift))
    node.style.setProperty("--stretch", String(stretch))
  }, [])

  const settle = React.useCallback(
    (index: number) => {
      cancelAnimationFrame(frame.current)
      target.current = index
      motion.current = resting(index)
      paint()
    },
    [paint]
  )

  React.useLayoutEffect(() => {
    if (disabled || target.current !== selected) {
      cancel()
      settle(selected)
    }
  }, [disabled, selected, settle, cancel])

  React.useLayoutEffect(() => () => cancelAnimationFrame(frame.current), [])

  function animate(node: HTMLDivElement) {
    cancelAnimationFrame(frame.current)
    reduced.current =
      getComputedStyle(node).getPropertyValue("--motion") === "off"
    if (reduced.current) {
      settle(target.current)
      return
    }
    let began: number | undefined
    let previous: number | undefined
    function tick(now: number) {
      if (
        !node.isConnected ||
        getComputedStyle(node).getPropertyValue("--motion") === "off"
      ) {
        reduced.current = true
        settle(Math.round(target.current))
        return
      }
      began ??= now
      const dt = Math.min(
        0.05,
        Math.max(0.001, (now - (previous ?? now)) / 1000)
      )
      previous = now
      const current = motion.current
      const raised = held.current || now - began < minimumLift
      const x = spring(
        current.position,
        current.speed,
        target.current,
        170,
        18,
        dt
      )
      const lift = spring(
        current.lift,
        current.rise,
        raised ? 1 : 0,
        220,
        22,
        dt
      )
      const stretch = spring(
        current.stretch,
        current.pull,
        raised ? stretchTarget(x.velocity * start.current.width) : 1,
        320,
        9,
        dt
      )
      motion.current = {
        position: clamp(x.position),
        lift: Math.min(1, Math.max(0, lift.position)),
        stretch: Math.min(1.17, Math.max(0.96, stretch.position)),
        speed: x.velocity,
        rise: lift.velocity,
        pull: stretch.velocity,
      }
      if (
        !raised &&
        Math.abs(x.position - target.current) < 0.001 &&
        motion.current.lift < 0.01 &&
        Math.abs(stretch.position - 1) < 0.01
      ) {
        settle(target.current)
        return
      }
      paint()
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  function select(index: number) {
    const node = group.current
    if (!node || disabled || index < 0 || index === selected) return
    target.current = index
    onChange(options[index])
    if (!held.current) animate(node)
  }

  function press(event: React.PointerEvent<HTMLDivElement>) {
    if (
      event.ctrlKey ||
      !gesture.start(event, () => {
        held.current = false
        settle(selected)
      })
    )
      return
    event.preventDefault()
    const node = event.currentTarget
    node.dataset.pointer = ""
    const box = node.getBoundingClientRect()
    const width = (box.width - 8) / options.length
    const position = (event.clientX - box.left - 4) / width - 0.5
    const index = Math.round(clamp(position))
    start.current = {
      width,
      position: index === selected ? selected : position,
    }
    target.current = index
    held.current = true
    animate(node)
  }

  function at(delta: number) {
    return clamp(start.current.position + delta / start.current.width)
  }

  function release(event: React.PointerEvent<HTMLDivElement>) {
    const contact = gesture.finish(event)
    if (!contact) return
    held.current = false
    const node = event.currentTarget
    const box = node.getBoundingClientRect()
    if (
      event.clientY < box.top - 10 ||
      event.clientY > box.bottom + 10 ||
      event.clientX < box.left - 10 ||
      event.clientX > box.right + 10
    ) {
      settle(selected)
      return
    }
    const index = Math.round(
      at(contact.dragging ? event.clientX - contact.x : 0)
    )
    target.current = index
    node.querySelectorAll("button")[index].focus({ preventScroll: true })
    if (index !== selected) onChange(options[index])
    animate(node)
  }

  return (
    <ToggleGroupPrimitive.Root
      ref={group}
      data-slot="toggle-group"
      className={styles.group}
      style={
        {
          "--count": options.length,
          "--selected": selected,
        } as React.CSSProperties
      }
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      type="single"
      value={value}
      disabled={disabled}
      tabIndex={-1}
      onValueChange={(next) => {
        if (next) select(options.indexOf(next))
      }}
      onPointerDown={press}
      onPointerMove={(event) => {
        const contact = gesture.move(event)
        if (!contact?.dragging) return
        const next = at(event.clientX - contact.x)
        if (!reduced.current) target.current = next
        else if (target.current !== Math.round(next)) settle(Math.round(next))
      }}
      onPointerUp={release}
      onPointerCancel={gesture.interrupt}
      onLostPointerCapture={gesture.interrupt}
      onKeyDownCapture={(event) => {
        delete event.currentTarget.dataset.pointer
        gesture.cancel()
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          delete event.currentTarget.dataset.pointer
          gesture.cancel()
        }
      }}
    >
      <span aria-hidden="true" className={styles.thumb} />
      {options.map((option, index) => (
        <ToggleGroupPrimitive.Item
          key={option}
          data-slot="toggle-group-item"
          className={styles.item}
          style={{ "--index": index } as React.CSSProperties}
          value={option}
          tabIndex={!disabled && index === selected ? 0 : -1}
          onClick={(event) => {
            if (event.detail > 0) event.preventDefault()
          }}
          onFocus={(event) => {
            if (
              event.currentTarget.matches(":focus-visible") &&
              !group.current?.hasAttribute("data-pointer")
            )
              select(index)
          }}
        >
          <span>{option}</span>
        </ToggleGroupPrimitive.Item>
      ))}
    </ToggleGroupPrimitive.Root>
  )
}
