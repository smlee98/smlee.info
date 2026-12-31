// Adapted from src/components/ui/card.tsx
"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

import type { KPIProps } from "./props"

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
      className={cn(className)}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="card-title" className={cn(className)} {...props} />
}

export { Card, CardTitle }

export function KPI({
  label,
  value,
  previous,
  unit,
  better,
  period,
}: KPIProps) {
  const diff = value - previous,
    improved = better === "up" ? diff > 0 : diff < 0
  return (
    <Card className="smlee-kpi">
      <CardTitle>{label}</CardTitle>
      <strong>
        {value.toLocaleString("ko-KR")}
        {unit}
      </strong>
      <span>
        {period} 대비{" "}
        <b data-good={improved}>
          {diff === 0
            ? "변동 없음"
            : Math.abs(diff) +
              unit +
              (diff > 0 ? " 증가" : " 감소") +
              " · " +
              (improved ? "개선" : "악화")}
        </b>
      </span>
    </Card>
  )
}
