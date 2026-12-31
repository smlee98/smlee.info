// Adapted from src/components/ui/command.tsx
"use client"

import * as React from "react"
import { useRef } from "react"
import { Command as CommandPrimitive } from "cmdk"
import { SearchIcon, X } from "lucide-react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import type { CommandProps } from "./props"

import "./style.css"

function CommandRoot({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive data-slot="command" className={className} {...props} />
  )
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div className="smlee-command-header" data-slot="command-input-wrapper">
      <SearchIcon size={21} />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={className}
        {...props}
      />
    </div>
  )
}

function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={className}
      {...props}
    />
  )
}

function CommandEmpty({
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"

      {...props}
    />
  )
}

function CommandItem({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={className}
      {...props}
    />
  )
}

export { CommandRoot, CommandInput, CommandList, CommandEmpty, CommandItem }

export function Command({
  items,
  onRun,
  open,
  onClose,
  query,
  onQueryChange,
  label,
  recentIds,
}: CommandProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const matches = items
    .filter((item) => item.label.includes(query.trim()))
    .sort((a, b) =>
      query.trim()
        ? 0
        : Number(!!recentIds?.includes(b.id)) -
          Number(!!recentIds?.includes(a.id))
    )
  function select(key: string) {
    onRun(key)
    onClose()
  }
  return (
    <dialog
      className="smlee-command"
      ref={(node) => {
        dialog.current = node
        if (!node) return
        if (open && !node.open) {
          node.showModal()
          node.querySelector("input")?.focus()
        } else if (!open && node.open) node.close()
      }}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <CommandRoot
        className="smlee-command-inside"
        shouldFilter={false}
        label={label}
      >
        <CommandInput
          aria-label={label}
          placeholder="기능을 검색해 주세요"
          value={query}
          onValueChange={onQueryChange}
        />
        <ControlButton
          variant="plain"
          type="button"
          aria-label="닫기"
          onClick={onClose}
        >
          <X size={21} />
        </ControlButton>
        <CommandList aria-label="검색 결과">
          <CommandEmpty>다른 이름으로 검색해 주세요.</CommandEmpty>
          {matches.map((item) => (
            <CommandItem
              value={item.id}
              key={item.id}
              disabled={item.disabled}
              onSelect={() => select(item.id)}
            >
              {item.label}
              <small>{item.shortcut}</small>
            </CommandItem>
          ))}
        </CommandList>
      </CommandRoot>
    </dialog>
  )
}
