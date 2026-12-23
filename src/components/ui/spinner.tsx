"use client"

import { useId } from "react"

import { cn } from "@/lib/utils"

function Spinner({
  className,
  children,
  strokeWidth = 2.75,
  ...props
}: React.ComponentProps<"svg">) {
  const paint = useId()
  return (
    <svg
      role="status"
      data-slot="spinner"
      aria-label={props["aria-hidden"] ? undefined : "불러오는 중"}
      viewBox="0 0 24 24"
      fill="none"
      className={cn("size-4", className)}
      {...props}
    >
      <defs>
        <linearGradient id={paint} x1="0" y1="0" x2="100%" y2="100%">
          <stop stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".28" />
        </linearGradient>
      </defs>
      <path
        d="M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17"
        stroke="var(--ui-hairline,var(--muted))"
        strokeWidth={strokeWidth}
      />
      <circle
        cx="12"
        cy="12"
        r="8.5"
        stroke={`url(#${paint})`}
        pathLength="100"
        strokeDasharray="20.833 100"
        strokeLinecap="round"
        strokeWidth={strokeWidth}
      />
      {children}
    </svg>
  )
}

export { Spinner }
