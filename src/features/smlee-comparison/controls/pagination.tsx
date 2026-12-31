"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react"

import { Button } from "./button"
import styles from "./paths.module.css"
import { cn } from "./utils"

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label="페이지 이동"
      data-slot="pagination"
      className={cn(styles.pagination, className)}
      {...props}
    />
  )
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn(styles.pages, className)}
      {...props}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationDirectionProps = {
  isActive?: boolean
  disabled?: boolean
  className?: string
  "aria-label"?: string
} & (
  | { href: string; onClick?: React.MouseEventHandler<HTMLAnchorElement> }
  | { href?: never; onClick?: React.MouseEventHandler<HTMLButtonElement> }
)

type PaginationLinkProps = PaginationDirectionProps & {
  children: React.ReactNode
}

function PaginationLink({
  className,
  isActive,
  disabled,
  children,
  ...props
}: PaginationLinkProps) {
  const shared = {
    "aria-current": isActive ? ("page" as const) : undefined,
    "data-slot": "pagination-link",
    "data-active": isActive,
    "aria-label": props["aria-label"],
  }
  const style = cn(styles.page, className)
  if (props.href !== undefined && !disabled)
    return (
      <Button asChild className={style}>
        <a {...shared} href={props.href} onClick={props.onClick}>
          {children}
        </a>
      </Button>
    )

  return (
    <Button
      {...shared}
      className={style}
      type="button"
      disabled={disabled}
      onClick={props.href === undefined ? props.onClick : undefined}
    >
      {children}
    </Button>
  )
}

function PaginationPrevious(props: PaginationDirectionProps) {
  return (
    <PaginationLink aria-label="이전 페이지" {...props}>
      <ChevronLeft size={19} aria-hidden />
    </PaginationLink>
  )
}

function PaginationNext(props: PaginationDirectionProps) {
  return (
    <PaginationLink aria-label="다음 페이지" {...props}>
      <ChevronRight size={19} aria-hidden />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn(styles.ellipsis, className)}
      {...props}
    >
      <Ellipsis size={18} />
    </span>
  )
}

function visiblePages(page: number, totalPages: number) {
  if (totalPages <= 5)
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  const middle = Math.max(3, Math.min(page, totalPages - 2))
  return [1, middle - 1, middle, middle + 1, totalPages]
}

type PageNavigationProps = {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  compact?: boolean
}

function PageNavigation({
  page,
  totalPages,
  onPageChange,
  compact = false,
}: PageNavigationProps) {
  const navigation = React.useRef<HTMLElement>(null)
  const restore = React.useRef(false)
  const pages = visiblePages(page, totalPages)

  React.useLayoutEffect(() => {
    if (!restore.current) return
    restore.current = false
    const active = navigation.current?.querySelector<HTMLElement>(
      '[aria-current="page"]'
    )
    active?.focus({ preventScroll: true })
  }, [page])

  function change(next: number, direction = false) {
    if (next === page || next < 1 || next > totalPages) return
    restore.current = direction && (next === 1 || next === totalPages)
    onPageChange(next)
  }

  return (
    <Pagination
      ref={navigation}
      data-compact={compact}
      data-short={totalPages <= 3}
    >
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            disabled={page === 1}
            onClick={() => change(page - 1, true)}
          />
        </PaginationItem>
        {pages.map((number, index) => (
          <React.Fragment key={number}>
            {index > 0 && number - pages[index - 1] > 1 && (
              <PaginationItem data-extra>
                <PaginationEllipsis />
              </PaginationItem>
            )}
            <PaginationItem data-extra={page !== number || undefined}>
              <PaginationLink
                isActive={page === number}
                aria-label={
                  number === page
                    ? totalPages + "페이지 중 " + number + "페이지"
                    : number + "페이지"
                }
                onClick={() => change(number)}
              >
                {number}
                {number === page && (
                  <span className={styles.total} aria-hidden="true">
                    / {totalPages}
                  </span>
                )}
              </PaginationLink>
            </PaginationItem>
          </React.Fragment>
        ))}
        <PaginationItem>
          <PaginationNext
            disabled={page === totalPages}
            onClick={() => change(page + 1, true)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PageNavigation,
}
