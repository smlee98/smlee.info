// Adapted from src/components/ui/dropdown-menu.tsx
"use client"

import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { CheckIcon, Ellipsis } from "lucide-react"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"

import { ActionButton as Action } from "@/features/smlee/components/button"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./context"
import type { MenuProps } from "./props"

import "./style.css"

function DropdownMenu({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuTrigger({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return (
    <DropdownMenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      {...props}
    />
  )
}

function DropdownMenuContent({
  className,
  align = "start",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        collisionPadding={12}

        sideOffset={sideOffset}
        align={align}
        className={className}
        {...props}
      />
    </>
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={className}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={className}
      checked={checked}
      {...props}
    >
      <span data-slot="dropdown-menu-checkbox-item-indicator">
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={className}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
}

export function Menu({
  items,
  label,
  onChoose,
  anchor,
  disabledIds = [],
}: MenuProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const [context, set] = useState(false)
  useEffect(() => {
    if (anchor)
      ref.current?.dispatchEvent(
        new MouseEvent("contextmenu", {
          bubbles: true,
          cancelable: true,
          clientX: anchor.x,
          clientY: anchor.y,
        })
      )
  }, [anchor])
  const menu = (secondary: boolean) => {
    const Item = secondary ? ContextMenuItem : DropdownMenuItem,
      Option = secondary ? ContextMenuCheckboxItem : DropdownMenuCheckboxItem,
      Separator = secondary ? ContextMenuSeparator : DropdownMenuSeparator
    return items.map((item, i) => {
      const props = {
        disabled: disabledIds.includes(item.id),
        onSelect: () => onChoose(item.id),
      }
      return (
        <div key={item.id}>
          {i === items.length - 1 && i > 0 && <Separator />}
          {item.checked === undefined ? (
            <Item {...props}>{item.label}</Item>
          ) : (
            <Option {...props} checked={item.checked}>
              {item.label}
            </Option>
          )}
        </div>
      )
    })
  }
  return (
    <div className="smlee-dropdown" onContextMenu={(e) => e.stopPropagation()}>
      <ContextMenu onOpenChange={set}>
        <DropdownMenu>
          <ContextMenuTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Action ref={ref} aria-label={label} variant="icon">
                <Ellipsis />
              </Action>
            </DropdownMenuTrigger>
          </ContextMenuTrigger>
          <DropdownMenuContent aria-label={label}>
            {menu(false)}
          </DropdownMenuContent>
        </DropdownMenu>
        <ContextMenuContent
          aria-label={label}
          onCloseAutoFocus={() => ref.current?.focus()}
        >
          {context && menu(true)}
        </ContextMenuContent>
      </ContextMenu>
    </div>
  )
}
