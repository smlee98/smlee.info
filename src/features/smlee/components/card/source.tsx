// Adapted from src/components/ui/card.tsx
"use client"

import * as React from "react"
import { Bookmark, Check, Download } from "lucide-react"

import { ActionButton as Action } from "@/features/smlee/components/button"

import type { CardProps } from "./props"

import "./style.css"

function CardRoot({
  className,
  size = "default",
  surface = "plain",
  ...props
}: React.ComponentProps<"div"> & {
  size?: "default" | "sm"
  surface?: "plain" | "inset"
}) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-surface={surface}
      className={className}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-header" className={className} {...props} />
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-title" className={className} {...props} />
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-description" className={className} {...props} />
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={className} {...props} />
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-footer" className={className} {...props} />
}

export {
  CardRoot,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
}

export function Card({
  title,
  excerpt,
  saved,
  onOpen,
  onSave,
  onSelect,
  selected,
  onOffline,
  textSize = 17,
  onTextSize,
}: CardProps) {
  return (
    <CardRoot className="smlee-card" data-selected={selected}>
      <CardHeader>
        <Action variant="plain" className="smlee-card-title" onClick={onOpen}>
          {title}
        </Action>
        {onSelect && (
          <Action
            variant="icon"
            aria-label={title + " 선택"}
            aria-pressed={selected}
            onClick={onSelect}
          >
            <Check />
          </Action>
        )}
      </CardHeader>
      <CardDescription
        className="smlee-card-description"
        style={{ fontSize: textSize }}
      >
        {excerpt}
      </CardDescription>
      <CardFooter>
        <Action
          variant="icon"
          aria-label={title + " 저장"}
          aria-pressed={saved}
          onClick={() => onSave(!saved)}
        >
          <Bookmark fill={saved ? "currentColor" : "none"} />
        </Action>
        {onOffline && (
          <Action variant="icon" aria-label="오프라인 보기" onClick={onOffline}>
            <Download />
          </Action>
        )}
        {onTextSize && (
          <Action
            variant="secondary"
            onClick={() => onTextSize(textSize >= 23 ? 17 : textSize + 3)}
          >
            글자 {textSize}px
          </Action>
        )}
      </CardFooter>
    </CardRoot>
  )
}
