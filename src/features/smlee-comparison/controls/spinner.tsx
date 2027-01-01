"use client"

import { useId, type ComponentProps } from "react"

import styles from "./spinner.module.css"
import { cn } from "./utils"

type SpinnerProps = Omit<ComponentProps<"svg">, "children"> & {
  variant?: "ring" | "dots"
  size?: "sm" | "md" | "lg"
  delay?: number
}

function Spinner({
  className,
  variant = "ring",
  size = "md",
  delay = 0,
  style,
  ...props
}: SpinnerProps) {
  const gradient = useId()
  return (
    <svg
      viewBox="0 0 24 24"
      data-slot="spinner"
      data-size={size}
      data-variant={variant}
      data-delayed={delay > 0 || undefined}
      role="status"
      aria-label="불러오는 중"
      className={cn(styles.spinner, className)}
      style={delay > 0 ? { animationDelay: `${delay}ms`, ...style } : style}
      {...props}
    >
      {variant === "ring" ? (
        <>
          <defs>
            <linearGradient id={gradient}>
              <stop stopColor="currentColor" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".25" />
            </linearGradient>
          </defs>
          <g fill="none" strokeWidth="4.5">
            <circle cx="12" cy="12" r="9.5" stroke="var(--control-track)" />
            <path
              d="M7.25 3.77a9.5 9.5 0 0 1 13.36 4.22"
              stroke={`url(#${gradient})`}
              strokeLinecap="round"
            />
          </g>
        </>
      ) : (
        <g fill="currentColor">
          {[4, 12, 20].map((x) => (
            <circle key={x} cx={x} cy="12" r="2.8" />
          ))}
        </g>
      )}
    </svg>
  )
}

export { Spinner }
