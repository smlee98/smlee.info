// Adapted from src/components/ui/input.tsx
"use client"

import * as React from "react"
import { useId, useRef } from "react"
import { Search, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import { Label } from "./label"
import type { SearchFieldProps } from "./props"

import "./style.css"

function Input({
  className,
  type,
  variant = "default",
  ...props
}: React.ComponentProps<"input"> & {
  variant?: "default" | "secondary"
}) {
  return (
    <input
      type={type}
      data-slot="input"
      data-variant={variant}
      className={cn(className)}
      {...props}
    />
  )
}

export { Input }

export function SearchField({
  value,
  onChange,
  onSearch,
  label,
  count,
  pending,
  submitOnly,
}: SearchFieldProps) {
  const id = useId(),
    input = useRef<HTMLInputElement>(null),
    composing = useRef(false)
  return (
    <form
      role="search"
      className="smlee-search-field"
      onSubmit={(e) => {
        e.preventDefault()
        if (!composing.current) onSearch(value)
      }}
    >
      <Label htmlFor={id}>{label}</Label>
      <div>
        <Search size={21} aria-hidden />
        <Input
          id={id}
          ref={input}
          value={value}
          placeholder="검색어를 입력해 주세요"
          onCompositionStart={() => {
            composing.current = true
          }}
          onCompositionEnd={(e) => {
            composing.current = false
            if (!submitOnly) onSearch(e.currentTarget.value)
          }}
          onChange={(e) => {
            onChange(e.target.value)
            if (!composing.current && !submitOnly) onSearch(e.target.value)
          }}
        />
        {value && (
          <ControlButton
            variant="plain"
            type="button"
            aria-label="검색어 지우기"
            onClick={() => {
              onChange("")
              onSearch("")
              input.current?.focus()
            }}
          >
            <X size={18} />
          </ControlButton>
        )}
        {submitOnly && (
          <ControlButton variant="plain" type="submit">
            검색
          </ControlButton>
        )}
      </div>
      <output>
        {pending
          ? "찾는 중이에요."
          : count === 0
            ? "다른 검색어로 찾아보세요."
            : count != null
              ? count + "개"
              : ""}
      </output>
    </form>
  )
}
