// Adapted from src/components/ui/card.tsx
"use client"

import * as React from "react"
import { useRef } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { ActionButton as Action } from "@/features/smlee/components/button"

import type { CarouselProps } from "./props"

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

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={className} {...props} />
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-footer" className={className} {...props} />
}

export { Card, CardContent, CardFooter }

export function Carousel({
  slides,
  index,
  onChange,
  thumbnails,
}: CarouselProps) {
  const start = useRef<number | null>(null),
    item = slides[index]
  if (!item) return null
  return (
    <Card className="smlee-carousel" aria-label="장면 모음">
      <CardContent
        className="smlee-carousel-scene"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          start.current = e.clientX
        }}
        onPointerMove={(e) => {
          if (start.current !== null)
            e.currentTarget.style.transform =
              "translateX(" +
              Math.max(-80, Math.min(80, e.clientX - start.current)) +
              "px)"
        }}
        onPointerCancel={(e) => {
          start.current = null
          e.currentTarget.style.transform = ""
        }}
        onPointerUp={(e) => {
          if (start.current === null) return
          e.currentTarget.style.transform = ""
          const dx = e.clientX - start.current
          start.current = null
          if (Math.abs(dx) > 35)
            onChange(
              Math.min(slides.length - 1, Math.max(0, index - Math.sign(dx)))
            )
        }}
      >
        {item.content}
      </CardContent>
      <CardFooter className="smlee-row">
        <Action
          variant="icon"
          aria-label="이전 장면"
          disabled={!index}
          onClick={() => onChange(index - 1)}
        >
          <ChevronLeft />
        </Action>
        <span role="status">
          {index + 1} / {slides.length} · {item.title}
        </span>
        <Action
          variant="icon"
          aria-label="다음 장면"
          disabled={index === slides.length - 1}
          onClick={() => onChange(index + 1)}
        >
          <ChevronRight />
        </Action>
      </CardFooter>
      {thumbnails && (
        <CardFooter className="smlee-row">
          {slides.map((x, i) => (
            <Action
              key={x.id}
              variant="secondary"
              aria-pressed={i === index}
              onClick={() => onChange(i)}
            >
              {x.title}
            </Action>
          ))}
        </CardFooter>
      )}
    </Card>
  )
}
