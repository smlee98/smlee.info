"use client"

import * as React from "react"
import { CircleUserRound, House, Search, UsersRound } from "lucide-react"
import { Tabs as TabsPrimitive } from "radix-ui"

import { useGesture } from "../controls/gesture"
import { minimumLift, spring, stretchTarget } from "../controls/lens"
import styles from "./tabs.module.css"

const items = [
  { label: "홈", Icon: House },
  { label: "검색", Icon: Search },
  { label: "모임", Icon: UsersRound },
  { label: "내 정보", Icon: CircleUserRound },
]

function Tabs(props: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root data-slot="tabs" className={styles.root} {...props} />
  )
}

function TabsList(props: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={styles.list}
      {...props}
    />
  )
}

function TabsTrigger(
  props: React.ComponentProps<typeof TabsPrimitive.Trigger>
) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={styles.trigger}
      {...props}
    />
  )
}

function TabsContent(
  props: React.ComponentProps<typeof TabsPrimitive.Content>
) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={styles.panel}
      {...props}
    />
  )
}

function clamp(position: number, count = items.length) {
  return Math.max(0, Math.min(count - 1, position))
}

function resting(index: number) {
  return { position: index, lift: 0, stretch: 1 }
}

export function useBottomTabs(initialIndex = 0) {
  const [selected, setSelected] = React.useState(() => clamp(initialIndex))
  const count = React.useRef(items.length)
  const lists = React.useRef(new Set<HTMLDivElement>())
  const gesture = useGesture<HTMLDivElement>(false)
  const frame = React.useRef(0)
  const target = React.useRef(selected)
  const held = React.useRef(false)
  const start = React.useRef({ position: selected, width: 62 })
  const motion = React.useRef({
    visual: resting(selected),
    speed: 0,
    liftSpeed: 0,
    stretchSpeed: 0,
  })
  React.useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function paintList(list: HTMLDivElement) {
    const { position, lift, stretch } = motion.current.visual
    list.style.setProperty("--position", String(position))
    list.style.setProperty("--lift", String(lift))
    list.style.setProperty("--stretch", String(stretch))
  }

  const register = React.useCallback((list: HTMLDivElement) => {
    lists.current.add(list)
    if (list.hasAttribute("data-labels")) {
      const tabs = Array.from(list.querySelectorAll("[role=tab]"))
      count.current = tabs.length
      list.style.setProperty("--count", String(count.current))
      const index = tabs.findIndex(
        (tab) => tab.getAttribute("aria-selected") === "true"
      )
      if (index >= 0) {
        target.current = index
        motion.current.visual = resting(index)
        setSelected(index)
      }
    }
    paintList(list)
    return () => {
      lists.current.delete(list)
    }
  }, [])

  function settle(index: number) {
    cancelAnimationFrame(frame.current)
    motion.current = {
      visual: resting(index),
      speed: 0,
      liftSpeed: 0,
      stretchSpeed: 0,
    }
    lists.current.forEach(paintList)
  }

  function canAnimate(list: HTMLDivElement) {
    return (
      list.isConnected &&
      getComputedStyle(list).getPropertyValue("--motion") !== "off"
    )
  }

  function animate(list: HTMLDivElement) {
    cancelAnimationFrame(frame.current)
    if (!canAnimate(list)) {
      settle(target.current)
      return
    }
    const started = performance.now()
    let previous = started
    function paint(now: number) {
      if (!canAnimate(list)) {
        settle(target.current)
        return
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - previous) / 1000))
      previous = now
      const m = motion.current
      const raised = held.current || now - started < minimumLift
      const pos = spring(
        m.visual.position,
        m.speed,
        target.current,
        170,
        18,
        dt
      )
      const lift = spring(
        m.visual.lift,
        m.liftSpeed,
        raised ? 1 : 0,
        220,
        22,
        dt
      )
      const stretch = spring(
        m.visual.stretch,
        m.stretchSpeed,
        raised ? stretchTarget(pos.velocity * start.current.width) : 1,
        320,
        9,
        dt
      )
      const next = {
        position: clamp(pos.position, count.current),
        lift: Math.min(1, Math.max(0, lift.position)),
        stretch: Math.min(1.35, Math.max(0.94, stretch.position)),
      }
      motion.current = {
        visual: next,
        speed: pos.velocity,
        liftSpeed: lift.velocity,
        stretchSpeed: stretch.velocity,
      }
      if (
        !raised &&
        Math.abs(pos.position - target.current) < 0.001 &&
        next.lift < 0.01 &&
        Math.abs(next.stretch - 1) < 0.01
      ) {
        settle(target.current)
        return
      }
      lists.current.forEach(paintList)
      frame.current = requestAnimationFrame(paint)
    }
    frame.current = requestAnimationFrame(paint)
  }

  function select(index: number, list: HTMLDivElement) {
    gesture.cancel()
    target.current = index
    setSelected(index)
    if (!held.current) animate(list)
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (
      event.ctrlKey ||
      !gesture.start(event, () => {
        held.current = false
        target.current = selected
        settle(selected)
      })
    )
      return
    event.preventDefault()
    const list = event.currentTarget
    list.dataset.pointer = ""
    const box = list.getBoundingClientRect()
    count.current = list.hasAttribute("data-labels")
      ? list.querySelectorAll("[role=tab]").length
      : items.length
    const inset = list.hasAttribute("data-labels")
      ? parseFloat(getComputedStyle(list).paddingInlineStart)
      : 6
    const width = (box.width - 2 * inset) / count.current
    const position =
      (event.clientX - box.left - box.width / 2) / width +
      (count.current - 1) / 2
    const index = Math.round(clamp(position, count.current))
    start.current = {
      position: index === selected ? selected : position,
      width,
    }
    held.current = true
    target.current = index
    animate(list)
  }

  function move(delta: number) {
    return clamp(
      start.current.position + delta / start.current.width,
      count.current
    )
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const contact = gesture.move(event)
    if (contact?.dragging) target.current = move(event.clientX - contact.x)
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const contact = gesture.finish(event)
    if (!contact) return
    const list = event.currentTarget
    const box = list.getBoundingClientRect()
    const outside =
      event.clientY < box.top - 12 || event.clientY > box.bottom + 12
    const index = Math.round(
      move(contact.dragging ? event.clientX - contact.x : 0)
    )
    held.current = false
    if (outside || list.querySelectorAll("button")[index]?.disabled) {
      target.current = selected
      settle(selected)
      return
    }
    target.current = index
    setSelected(index)
    if (!canAnimate(list)) settle(index)
    list.querySelectorAll("button")[index].focus({ preventScroll: true })
  }

  return {
    selected,
    register,
    select,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel: gesture.interrupt,
    onLostPointerCapture: gesture.interrupt,
    onKeyDownCapture(event: React.KeyboardEvent<HTMLDivElement>) {
      delete event.currentTarget.dataset.pointer
    },
    onBlur(event: React.FocusEvent<HTMLDivElement>) {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        delete event.currentTarget.dataset.pointer
        gesture.cancel()
      }
    },
  }
}

export function BottomTabs({
  controller,
  surface,
  children,
  showLabels = false,
}: {
  controller: ReturnType<typeof useBottomTabs>
  surface: "solid" | "glass"
  children: (index: number) => React.ReactNode
  showLabels?: boolean
}) {
  const destinations = showLabels ? [items[0], items[1], items[3]] : items
  const { selected, register, select, ...events } = controller
  const list = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    if (list.current) return register(list.current)
  }, [register])
  return (
    <Tabs
      value={String(selected)}
      onValueChange={(value) => {
        if (list.current) select(Number(value), list.current)
      }}
    >
      <TabsList
        ref={list}
        tabIndex={-1}
        data-surface={surface}
        data-labels={showLabels || undefined}
        aria-label={
          surface === "glass" ? "유리 배경 하단 탭" : "기본 배경 하단 탭"
        }
        {...events}
      >
        <span aria-hidden="true" className={styles.indicator} />
        {destinations.map(({ label, Icon }, index) => (
          <TabsTrigger
            key={label}
            value={String(index)}
            aria-label={label}
            tabIndex={selected === index ? 0 : -1}
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              if (event.detail === 0 && list.current)
                select(index, list.current)
            }}
          >
            <Icon
              size={24}
              strokeWidth={2.35}
              aria-hidden="true"
              style={{ "--index": index } as React.CSSProperties}
            />
            {showLabels && <span>{label}</span>}
          </TabsTrigger>
        ))}
      </TabsList>
      {destinations.map(({ label }, index) => (
        <TabsContent key={label} value={String(index)} tabIndex={-1}>
          {children(index)}
        </TabsContent>
      ))}
    </Tabs>
  )
}
