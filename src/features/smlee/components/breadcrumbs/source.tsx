// Adapted from src/components/ui/breadcrumb.tsx
"use client"

import type { ComponentProps } from "react"
import { useRef, useState } from "react"
import { ChevronRight, Ellipsis } from "lucide-react"
import { Slot } from "radix-ui"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import type { BreadcrumbsProps } from "./props"

import "./style.css"

function Breadcrumb(props: ComponentProps<"nav">) {
  return <nav aria-label="현재 위치" data-slot="breadcrumb" {...props} />
}
function BreadcrumbList({ className, ...props }: ComponentProps<"ol">) {
  return <ol data-slot="breadcrumb-list" className={className} {...props} />
}
function BreadcrumbItem({ className, ...props }: ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={className} {...props} />
}
function BreadcrumbLink({
  asChild,
  className,
  ...props
}: ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a"
  return <Comp data-slot="breadcrumb-link" className={className} {...props} />
}
function BreadcrumbPage({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={className}
      {...props}
    />
  )
}
function BreadcrumbSeparator({ children, ...props }: ComponentProps<"span">) {
  return (
    <span role="presentation" aria-hidden="true" {...props}>
      {children ?? <ChevronRight size={16} />}
    </span>
  )
}
function BreadcrumbEllipsis(props: ComponentProps<"span">) {
  return (
    <span aria-hidden="true" data-slot="breadcrumb-ellipsis" {...props}>
      <Ellipsis size={21} />
    </span>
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
}

export function Breadcrumbs({
  items,
  current,
  maxVisible = 3,
}: BreadcrumbsProps) {
  const [open, setOpen] = useState(false),
    trigger = useRef<HTMLButtonElement>(null)
  const hidden = items.length > maxVisible ? items.slice(1, -1) : []
  const link = (item: BreadcrumbsProps["items"][number]) => (
    <BreadcrumbLink key={item.href} href={item.href}>
      {item.label}
    </BreadcrumbLink>
  )
  return (
    <Breadcrumb
      aria-label="현재 위치"
      className="smlee-breadcrumbs"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <BreadcrumbList>
        {items.map((item, i) =>
          hidden.includes(item) ? (
            i === 1 ? (
              <BreadcrumbItem key="extra">
                <ControlButton
                  variant="plain"
                  type="button"
                  aria-label="중간 경로 보기"
                  ref={trigger}
                  aria-expanded={open}
                  onClick={() => setOpen(!open)}
                >
                  <BreadcrumbEllipsis />
                </ControlButton>
                {open && (
                  <span className="smlee-breadcrumbs-menu">
                    {hidden.map(link)}
                  </span>
                )}
                <BreadcrumbSeparator />
              </BreadcrumbItem>
            ) : null
          ) : (
            <BreadcrumbItem key={item.href}>
              {link(item)}
              <BreadcrumbSeparator />
            </BreadcrumbItem>
          )
        )}
        <BreadcrumbItem>
          <BreadcrumbPage>{current}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
