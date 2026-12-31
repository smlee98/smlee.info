"use client"

import * as React from "react"
import { ChevronRight, Ellipsis } from "lucide-react"
import { Slot } from "radix-ui"

import { Button } from "./button"
import styles from "./paths.module.css"
import { cn } from "./utils"

function Breadcrumb({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label="현재 위치"
      data-slot="breadcrumb"
      className={cn(styles.breadcrumb, className)}
      {...props}
    />
  )
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(styles.trail, className)}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn(styles.crumb, className)}
      {...props}
    />
  )
}

function BreadcrumbLink({
  asChild,
  className,
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean
}) {
  const Comp = asChild ? Slot.Root : "a"

  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(styles.link, className)}
      {...props}
    />
  )
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn(styles.current, className)}
      {...props}
    />
  )
}

function BreadcrumbSeparator({
  children,
  className,
  inline,
  ...props
}: React.ComponentProps<"li"> & { inline?: boolean }) {
  if (inline)
    return (
      <span
        aria-hidden="true"
        data-slot="breadcrumb-separator"
        className={cn(styles.separator, className)}
      >
        {children ?? <ChevronRight size={16} />}
      </span>
    )
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn(styles.separator, className)}
      {...props}
    >
      {children ?? <ChevronRight size={16} />}
    </li>
  )
}

function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn(styles.ellipsis, className)}
      {...props}
    >
      <Ellipsis size={20} />
    </span>
  )
}

type BreadcrumbTrailProps = {
  items: readonly string[]
  current: number
  onNavigate: (index: number) => void
  collapse?: boolean
}

function BreadcrumbTrail({
  items,
  current,
  onNavigate,
  collapse = false,
}: BreadcrumbTrailProps) {
  const [open, setOpen] = React.useState(false)
  const id = React.useId()
  const button = React.useRef<HTMLButtonElement>(null)
  const panel = React.useRef<HTMLOListElement>(null)
  const navigation = React.useRef<HTMLElement>(null)
  const destination = React.useRef<HTMLSpanElement>(null)
  const lastLocation = React.useRef(current)
  const hidden = collapse && current > 2 ? items.slice(1, current - 1) : []

  React.useLayoutEffect(() => {
    if (lastLocation.current === current) return
    lastLocation.current = current
    setOpen(false)
    destination.current?.focus({ preventScroll: true })
  }, [current])

  React.useLayoutEffect(() => {
    if (open) {
      panel.current?.querySelector("button")?.focus({ preventScroll: true })
      panel.current?.scrollIntoView({ block: "nearest" })
    }
  }, [open])

  React.useEffect(() => {
    if (!open) return
    function closeOutside(event: PointerEvent) {
      if (!navigation.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", closeOutside)
    return () => document.removeEventListener("pointerdown", closeOutside)
  }, [open])

  function navigate(index: number) {
    setOpen(false)
    onNavigate(index)
  }

  function ancestor(index: number) {
    return (
      <BreadcrumbLink asChild>
        <Button type="button" onClick={() => navigate(index)}>
          {items[index]}
        </Button>
      </BreadcrumbLink>
    )
  }

  return (
    <Breadcrumb
      ref={navigation}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault()
          event.stopPropagation()
          setOpen(false)
          button.current?.focus({ preventScroll: true })
        }
      }}
    >
      <BreadcrumbList>
        {items.slice(0, current + 1).map((label, index) => {
          if (hidden.length && index > 1 && index < current - 1) return null
          return (
            <BreadcrumbItem key={index}>
              {index > 0 && <BreadcrumbSeparator inline />}
              {index === current ? (
                <BreadcrumbPage ref={destination} tabIndex={-1}>
                  {label}
                </BreadcrumbPage>
              ) : hidden.length && index === 1 ? (
                <>
                  <Button
                    ref={button}
                    type="button"
                    className={styles.more}
                    aria-label="숨은 경로 보기"
                    aria-expanded={open}
                    aria-controls={id}
                    onClick={() => setOpen(!open)}
                  >
                    <BreadcrumbEllipsis />
                  </Button>
                  <ol
                    id={id}
                    hidden={!open}
                    ref={panel}
                    className={styles.panel}
                    aria-label="숨은 경로"
                  >
                    {hidden.map((name, hiddenIndex) => (
                      <li key={name}>{ancestor(hiddenIndex + 1)}</li>
                    ))}
                  </ol>
                </>
              ) : (
                ancestor(index)
              )}
            </BreadcrumbItem>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
  BreadcrumbTrail,
}
