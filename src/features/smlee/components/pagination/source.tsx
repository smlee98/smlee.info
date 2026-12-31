// Adapted from src/components/ui/pagination.tsx
"use client"

import type { ComponentProps } from "react"
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import type { PaginationProps } from "./props"

import "./style.css"

function PaginationNav({ className, ...props }: ComponentProps<"nav">) {
  return <nav aria-label="페이지 이동" className={className} {...props} />
}
function PaginationContent({ className, ...props }: ComponentProps<"ul">) {
  return <ul className={className} {...props} />
}
function PaginationItem(props: ComponentProps<"li">) {
  return <li {...props} />
}
function PaginationLink({
  isActive,

  className,
  ...props
}: ComponentProps<"a"> & {
  isActive?: boolean
}) {
  return (
    <a
      data-slot="pagination-link"
      aria-current={isActive ? "page" : undefined}
      className={className}
      {...props}
    />
  )
}
function PaginationEllipsis(props: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"

      {...props}
    >
      <Ellipsis size={16} />
    </span>
  )
}
export {
  PaginationNav,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationEllipsis,
}

export function Pagination({
  page,
  pageCount,
  onChange,
  pending,
  hrefFor,
  compact,
}: PaginationProps) {
  const pages = Array.from(new Set([1, page - 1, page, page + 1, pageCount]))
    .filter((n) => n >= 1 && n <= pageCount)
    .sort((a, b) => a - b)
  function item(n: number, label: string, content: React.ReactNode) {
    const disabled = n < 1 || n > pageCount || pending,
      props = {
        "aria-label": label,
        "aria-current": page === n ? ("page" as const) : undefined,
      }
    return hrefFor && !disabled ? (
      <PaginationLink {...props} isActive={page === n} href={hrefFor(n)}>
        {content}
      </PaginationLink>
    ) : (
      <ControlButton
        variant="plain"
        type="button"
        {...props}
        disabled={disabled}
        onClick={() => {
          if (n !== page) onChange(n)
        }}
      >
        {content}
      </ControlButton>
    )
  }
  return (
    <PaginationNav
      className="smlee-pagination"
      aria-label="페이지 이동"
      aria-busy={pending}
    >
      {item(page - 1, "이전 페이지", <ChevronLeft size={21} />)}
      <PaginationContent hidden={compact}>
        {pages.map((n, i) => (
          <PaginationItem key={n}>
            {i > 0 && n - pages[i - 1] > 1 && <PaginationEllipsis />}
            {item(n, n + "쪽", n)}
          </PaginationItem>
        ))}
      </PaginationContent>
      <strong data-compact={compact}>
        {page} / {pageCount}
      </strong>
      {item(page + 1, "다음 페이지", <ChevronRight size={21} />)}
    </PaginationNav>
  )
}
