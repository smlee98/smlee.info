"use client"

import { cn } from "@/lib/utils"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function DemoSelect<T extends string | number | boolean>({
  label,
  prefix,
  value,
  choices,
  onChange,
  className,
}: {
  label: string
  prefix?: string
  value: T
  choices: [T, string][]
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <Select
      value={String(value)}
      onValueChange={(next) => {
        const selected = choices.find(([key]) => String(key) === next)
        if (selected) onChange(selected[0])
      }}
    >
      <SelectTrigger
        size="sm"
        aria-label={label}
        className={cn(
          "min-w-0 gap-1.5 rounded-xl border-transparent bg-card px-2.5 text-xs font-medium shadow-xs ring-1 ring-foreground/5 hover:bg-muted data-[state=open]:ring-2 data-[state=open]:ring-[var(--ui-focus,var(--ring))]/30 dark:bg-zinc-800 dark:hover:bg-zinc-700",
          className
        )}
      >
        {prefix && (
          <span aria-hidden className="shrink-0 text-muted-foreground">
            {prefix}
          </span>
        )}
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        position="popper"
        side="top"
        collisionPadding={10}
        className="min-w-[max(7rem,var(--radix-select-trigger-width))]"
      >
        {choices.map(([key, text]) => (
          <SelectItem key={String(key)} value={String(key)} className="text-sm">
            {text}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
