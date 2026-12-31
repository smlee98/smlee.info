// Adapted from src/components/ui/button.tsx
"use client"

import * as React from "react"
import { useId } from "react"
import { ExternalLink } from "lucide-react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

import type { LinkProps } from "./props"

import "./style.css"

function Button({
  className,
  variant = "link",
  asChild = false,
  children,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean; variant?: "link" }) {
  const shared = {
    "data-slot": "button",
    "data-variant": variant,
    ...props,
    className: cn(className),
  }
  if (asChild) return <Slot.Root {...shared}>{children}</Slot.Root>
  return <button {...shared}>{children}</button>
}
export { Button }

export function Link({ href, children, newWindow, description }: LinkProps) {
  const id = useId()
  return (
    <>
      <Button asChild variant="link" className="smlee-link">
        <a
          href={href}
          aria-describedby={description ? id : undefined}
          target={newWindow ? "_blank" : undefined}
          rel={newWindow ? "noopener noreferrer" : undefined}
        >
          {children}
          {newWindow && (
            <span>
              새 창 <ExternalLink size={16} />
            </span>
          )}
        </a>
      </Button>
      {description && (
        <span id={id} className="smlee-link-description">
          {description}
        </span>
      )}
    </>
  )
}
