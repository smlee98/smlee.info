"use client"

import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { CornerDownLeft, Search, X } from "lucide-react"

import { Button } from "./button"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./dialog"
import styles from "./disclosure.module.css"
import { SearchEmpty } from "./empty-state"
import { cn } from "./utils"

export function CommandDialog({
  open,
  onOpenChange,
  trigger,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  trigger: React.ReactElement
  children: React.ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogTitle className="sr-only">명령 팔레트</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  )
}

function Command({
  className,
  onKeyDownCapture,
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(styles.command, className)}
      onKeyDownCapture={(event) => {
        if (
          event.nativeEvent.isComposing ||
          event.nativeEvent.keyCode === 229
        ) {
          event.stopPropagation()
          return
        }
        onKeyDownCapture?.(event)
      }}
      {...props}
    />
  )
}

function CommandInput({
  className,
  onClear,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input> & {
  onClear?: () => void
}) {
  const input = React.useRef<HTMLInputElement>(null)
  return (
    <div data-slot="command-input-wrapper" className={styles.query}>
      <Search size={18} aria-hidden />
      <CommandPrimitive.Input
        ref={input}
        data-slot="command-input"
        className={cn(styles.input, className)}
        autoComplete="off"
        {...props}
      />
      {onClear && (
        <Button
          type="button"
          variant="tool"
          aria-label="검색어 지우기"
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ")
              event.stopPropagation()
          }}
          onClick={() => {
            onClear()
            input.current?.focus()
          }}
        >
          <X size={16} aria-hidden />
        </Button>
      )}
    </div>
  )
}

function matching(value: string, query: string, keywords: string[] = []) {
  const normalize = (text: string) =>
    text.normalize("NFC").toLowerCase().replace(/\s+/g, "")
  return [value, ...keywords].some((text) =>
    normalize(text).includes(normalize(query))
  )
    ? 1
    : 0
}

function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(styles.list, className)}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn(styles.empty, className)}
      {...props}
    >
      {children ?? <SearchEmpty description="다른 명령을 검색해 보세요." />}
    </CommandPrimitive.Empty>
  )
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(styles.group, className)}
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
      className={cn(styles.option, className)}
      {...props}
    />
  )
}

export function CommandHints() {
  return (
    <div className={styles.hints} data-slot="command-hints">
      <span className={styles.enter}>
        <span className={styles.viewHint}>목록 보기</span>
        <span className={styles.sortHint}>정렬 적용</span>
        <kbd>
          <CornerDownLeft role="img" aria-label="Enter" size={14} />
        </kbd>
      </span>
      <span>
        닫기 <kbd>Esc</kbd>
      </span>
    </div>
  )
}

function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(styles.shortcut, className)}
      {...props}
    />
  )
}

export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  matching,
}
