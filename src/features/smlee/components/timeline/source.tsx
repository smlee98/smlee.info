// Adapted from src/components/ui/collapsible.tsx
"use client"

import { Collapsible as CollapsiblePrimitive } from "radix-ui"

import type { TimelineProps } from "./props"

import "./style.css"

function Collapsible(
  props: React.ComponentProps<typeof CollapsiblePrimitive.Root>
) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

function CollapsibleTrigger(
  props: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>
) {
  return (
    <CollapsiblePrimitive.CollapsibleTrigger
      data-slot="collapsible-trigger"
      {...props}
    />
  )
}

function CollapsibleContent(
  props: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>
) {
  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-slot="collapsible-content"
      {...props}
    />
  )
}

export { Collapsible, CollapsibleContent, CollapsibleTrigger }

export function Timeline({ events, expanded, onToggle }: TimelineProps) {
  return (
    <ol className="smlee-timeline">
      {events.map((x) => (
        <li key={x.id}>
          <time>{x.date}</time>
          <Collapsible
            open={expanded.includes(x.id)}
            onOpenChange={() => onToggle(x.id)}
          >
            <CollapsibleTrigger>{x.title}</CollapsibleTrigger>
            <CollapsibleContent>
              <p>{x.detail}</p>
            </CollapsibleContent>
          </Collapsible>
        </li>
      ))}
    </ol>
  )
}
