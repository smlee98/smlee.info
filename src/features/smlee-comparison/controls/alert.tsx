import * as React from "react"
import { CircleCheck, CircleX, Info, TriangleAlert } from "lucide-react"

import styles from "./notices.module.css"
import { cn } from "./utils"

export const noticeIcons = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleX,
}

export type NoticeTone = keyof typeof noticeIcons

function Alert({
  className,
  variant = "info",
  children,
  ...props
}: React.ComponentProps<"div"> & { variant?: NoticeTone }) {
  const Icon = noticeIcons[variant]
  return (
    <div
      data-slot="alert"
      data-tone={variant}
      role={variant === "danger" ? "alert" : "status"}
      className={cn(styles.alert, className)}
      {...props}
    >
      <Icon size={20} aria-hidden />
      <div className={styles.content}>{children}</div>
    </div>
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(styles.title, className)}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(styles.description, className)}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn(styles.action, className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction }
