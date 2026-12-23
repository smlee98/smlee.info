"use client"

import type { ComponentProps } from "react"
import { ChevronDown } from "lucide-react"
import { Accordion as Primitive } from "radix-ui"

import { cn } from "@/lib/utils"

const Accordion = Primitive.Root
function AccordionItem({
  className,
  appearance = "list",
  ...props
}: ComponentProps<typeof Primitive.Item> & { appearance?: "box" | "list" }) {
  return (
    <Primitive.Item
      data-slot="accordion-item"
      data-lab-accordion={appearance}
      className={className}
      {...props}
    />
  )
}
function AccordionTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof Primitive.Trigger>) {
  return (
    <Primitive.Header>
      <Primitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group flex w-full items-center justify-between gap-2 rounded-xl px-2 py-4 text-start text-sm font-medium outline-offset-2 transition-[background-color,box-shadow] duration-150 ease-out hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 motion-reduce:transition-none",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDown
          aria-hidden
          data-slot="accordion-arrow"
          className="shrink-0 text-muted-foreground"
        />
      </Primitive.Trigger>
    </Primitive.Header>
  )
}
function AccordionContent({
  className,
  children,
  ...props
}: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Content
      data-slot="accordion-content"
      className={cn("overflow-hidden text-sm text-muted-foreground", className)}
      {...props}
    >
      <div data-slot="accordion-body">{children}</div>
    </Primitive.Content>
  )
}
export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
