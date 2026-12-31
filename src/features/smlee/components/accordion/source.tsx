// Adapted from src/components/ui/accordion.tsx
"use client"

import type { ComponentProps } from "react"
import { ChevronDown } from "lucide-react"
import { Accordion as Primitive } from "radix-ui"

import type { AccordionProps } from "./props"

import "./style.css"

const AccordionRoot = Primitive.Root
function AccordionItem({
  className,
  appearance = "list",
  ...props
}: ComponentProps<typeof Primitive.Item> & { appearance?: "box" | "list" }) {
  return (
    <Primitive.Item
      data-slot="accordion-item"
      data-appearance={appearance}
      className={className}
      {...props}
    />
  )
}
function AccordionTrigger({
  onClick,
  className,
  children,
  ...props
}: ComponentProps<typeof Primitive.Trigger>) {
  return (
    <Primitive.Header asChild>
      <h2>
        <Primitive.Trigger
          data-slot="accordion-trigger"
          onClick={onClick}
          className={className}
          {...props}
        >
          {children}
          <ChevronDown aria-hidden data-slot="accordion-arrow" size={21} />
        </Primitive.Trigger>
      </h2>
    </Primitive.Header>
  )
}
function AccordionContent({
  onAnimationEnd,
  className,
  children,
  ...props
}: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Content
      data-slot="accordion-content"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget)
          event.currentTarget.style.removeProperty("--accordion-from")
        onAnimationEnd?.(event)
      }}
      className={className}
      {...props}
    >
      <div data-slot="accordion-body">{children}</div>
    </Primitive.Content>
  )
}
export { AccordionRoot, AccordionItem, AccordionTrigger, AccordionContent }

export function Accordion({ items, open, onChange, multiple }: AccordionProps) {
  const contracts = items.map((item) => (
    <AccordionItem key={item.id} value={item.id}>
      <AccordionTrigger>{item.title}</AccordionTrigger>
      <AccordionContent
        className="smlee-accordion-fold"
        forceMount
        inert={!open.includes(item.id)}
      >
        {item.content}
      </AccordionContent>
    </AccordionItem>
  ))
  return multiple ? (
    <AccordionRoot
      className="smlee-accordion"
      type="multiple"
      value={open}
      onValueChange={onChange}
    >
      {contracts}
    </AccordionRoot>
  ) : (
    <AccordionRoot
      className="smlee-accordion"
      type="single"
      collapsible
      value={open[0] ?? ""}
      onValueChange={(next) => onChange(next ? [next] : [])}
    >
      {contracts}
    </AccordionRoot>
  )
}
