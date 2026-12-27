import type { ComponentProps } from "react"
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

function Pagination({ className, ...props }: ComponentProps<"nav">) {
  return (
    <nav
      aria-label="페이지 이동"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}
function PaginationContent({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      className={cn("flex flex-wrap items-center gap-1", className)}
      {...props}
    />
  )
}
function PaginationItem(props: ComponentProps<"li">) {
  return <li {...props} />
}
function PaginationLink({
  isActive,
  size = "icon",
  className,
  ...props
}: ComponentProps<"a"> & {
  isActive?: boolean
  size?: Parameters<typeof buttonVariants>[0] extends infer T
    ? NonNullable<T> extends { size?: infer S }
      ? S
      : never
    : never
}) {
  return (
    <a
      data-slot="pagination-link"
      aria-current={isActive ? "page" : undefined}
      className={cn(
        buttonVariants({ size, variant: isActive ? "default" : "ghost" }),
        "rounded-full aria-disabled:pointer-events-none aria-disabled:opacity-45",
        className
      )}
      {...props}
    />
  )
}
function PaginationPrevious(props: ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink aria-label="이전 페이지" {...props}>
      <ChevronLeft className="rtl:rotate-180" />
    </PaginationLink>
  )
}
function PaginationNext(props: ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink aria-label="다음 페이지" {...props}>
      <ChevronRight className="rtl:rotate-180" />
    </PaginationLink>
  )
}
function PaginationEllipsis(props: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      className="grid size-8 place-items-center"
      {...props}
    >
      <Ellipsis className="size-4" />
    </span>
  )
}
export {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
}
