// Adapted from src/components/ui/card.tsx
"use client"

import * as React from "react"

import { ActionButton as Action } from "@/features/smlee/components/button"

import type { EmptyStateProps } from "./props"

import "./style.css"

function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"section"> & { size?: "default" | "sm" }) {
  return (
    <section
      data-slot="card"
      data-size={size}
      className={className}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 data-slot="card-title" className={className} {...props} />
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="card-description" className={className} {...props} />
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-action" className={className} {...props} />
}

export { Card, CardTitle, CardDescription, CardAction }

export function EmptyState({
  reason,
  title,
  detail,
  action,
  onAction,
  filterLabel,
}: EmptyStateProps) {
  return (
    <Card className="smlee-empty-state" data-reason={reason}>
      <CardTitle className="smlee-title">{title}</CardTitle>
      <CardDescription>
        {filterLabel && <strong>{filterLabel} · </strong>}
        {detail}
      </CardDescription>
      <CardAction>
        <Action variant="default" onClick={onAction}>
          {action}
        </Action>
      </CardAction>
    </Card>
  )
}
