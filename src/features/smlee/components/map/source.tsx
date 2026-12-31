// Adapted from src/components/ui/radio-group.tsx
"use client"

import type { ComponentProps } from "react"
import { RadioGroup as Primitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { ActionButton as Action } from "@/features/smlee/components/button"

import type { MapProps } from "./props"
import { NativeSelect, NativeSelectOption } from "./region"

import "./style.css"

export function RadioGroup({
  className,
  ...props
}: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root
      data-slot="radio-group"
      className={cn("smlee-map-area", className)}
      {...props}
    />
  )
}
export function RadioGroupItem({
  className,
  children,
  ...props
}: ComponentProps<typeof Primitive.Item>) {
  return (
    <Primitive.Item
      {...props}
      data-slot="radio-group-item"
      className={cn("smlee-map-pin", className)}
    >
      <Primitive.Indicator>{children}</Primitive.Indicator>
    </Primitive.Item>
  )
}

export function Map({
  places,
  region,
  selected,
  onSelect,
  onRegion,
  regions,
}: MapProps) {
  return (
    <div className="smlee-map">
      <NativeSelect
        className="smlee-input"
        aria-label="지역"
        value={region}
        onChange={(e) => onRegion(e.target.value)}
      >
        {regions.map((x) => (
          <NativeSelectOption key={x}>{x}</NativeSelectOption>
        ))}
      </NativeSelect>
      <RadioGroup
        value={selected ?? ""}
        onValueChange={onSelect}
        aria-label="지도에서 장소 선택"
      >
        <svg viewBox="0 0 300 220" aria-hidden="true">
          <path
            d="M0 140 Q120 180 150 90 T300 40"
            stroke="var(--smlee-border-input)"
            strokeWidth="20"
            fill="none"
          />
          <path
            d="M60 0 Q130 120 240 220"
            stroke="var(--smlee-surface-base)"
            strokeWidth="13"
            fill="none"
          />
        </svg>
        {places.map((p) => (
          <RadioGroupItem
            value={p.id}
            key={p.id}
            aria-label={p.name}
            style={{ left: p.x + "%", top: p.y + "%" }}
          >
            {p.name}
          </RadioGroupItem>
        ))}
      </RadioGroup>
      <div className="smlee-stack">
        {places.map((p) => (
          <Action
            key={p.id}
            variant="secondary"
            aria-pressed={p.id === selected}
            onClick={() => onSelect(p.id)}
          >
            {p.name}
          </Action>
        ))}
        {!places.length && "다른 지역을 골라 주세요."}
      </div>
    </div>
  )
}
