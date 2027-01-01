"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { ChevronDown } from "lucide-react"

import { Button } from "./button"
import styles from "./button-group.module.css"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown"
import { cn } from "./utils"

const buttonGroupVariants = cva(styles.group, {
  variants: {
    orientation: {
      horizontal: styles.horizontal,
      vertical: styles.vertical,
    },
  },
  defaultVariants: { orientation: "horizontal" },
})

function ButtonGroup({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

type SplitButtonProps = {
  children: React.ReactNode
  menuLabel: string
  onClick: () => void
  actions: readonly { label: string; onSelect: () => void }[]
  disabled?: boolean
}

function SplitButton({
  children,
  menuLabel,
  onClick,
  actions,
  disabled,
}: SplitButtonProps) {
  const [open, setOpen] = React.useState(false)
  const menuDisabled = disabled || actions.length === 0
  return (
    <ButtonGroup aria-label={menuLabel}>
      <Button
        type="button"
        variant="fill"
        size="md"
        disabled={disabled}
        onClick={onClick}
      >
        {children}
      </Button>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild disabled={menuDisabled}>
          <Button
            type="button"
            variant="fill"
            size="icon"
            aria-label={menuLabel}
            disabled={menuDisabled}
            onClick={() => setOpen(!open)}
          >
            <ChevronDown size={18} aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {actions.map(({ label, onSelect }) => (
            <DropdownMenuItem key={label} onSelect={onSelect}>
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}

export { ButtonGroup, SplitButton }
