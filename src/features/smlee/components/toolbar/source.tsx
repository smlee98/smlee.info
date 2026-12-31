// Adapted from src/components/ui/toolbar.tsx
"use client"

import { Toolbar as Primitive } from "radix-ui"

import type { ToolbarProps } from "./props"

import "./style.css"

function ToolbarRoot({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Root>) {
  return <Primitive.Root data-slot="toolbar" className={className} {...props} />
}

function ToolbarButton({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Button>) {
  return (
    <Primitive.Button
      data-slot="toolbar-button"
      className={className}
      {...props}
    />
  )
}

export { ToolbarRoot, ToolbarButton }

export function Toolbar({ items, onAction, count, onClear }: ToolbarProps) {
  return (
    <ToolbarRoot
      aria-label="편집 도구"
      className="smlee-toolbar"
      onKeyDown={(e) => {
        if (e.key === "Escape") onClear?.()
      }}
    >
      {count !== undefined && <span>{count}개 선택</span>}
      {items.map((x) => (
        <ToolbarButton
          key={x.id}
          className="smlee-secondary"
          disabled={count === 0}
          aria-pressed={x.active}
          onClick={() => onAction(x.id)}
        >
          {x.label}
        </ToolbarButton>
      ))}
      {onClear && (
        <ToolbarButton
          className="smlee-secondary"
          disabled={!count}
          onClick={onClear}
        >
          해제
        </ToolbarButton>
      )}
    </ToolbarRoot>
  )
}
