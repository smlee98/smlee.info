"use client"

import { ChevronDown } from "lucide-react"
import { Accordion as AccordionPrimitive } from "radix-ui"

import { Badge } from "./badge"
import styles from "./collections.module.css"

type Entry = {
  id: string
  date: string
  title: string
  detail?: string
  status?: "done" | "current" | "pending"
}

type TimelineProps = {
  events: Entry[]
  expanded?: string[]
  onExpandedChange?: (ids: string[]) => void
  reversed?: boolean
  compact?: boolean
}

const statuses = {
  done: { label: "완료", tone: "success" },
  current: { label: "진행 중", tone: "primary" },
  pending: { label: "예정", tone: "neutral" },
} as const

export function Timeline({
  events,
  expanded,
  onExpandedChange,
  reversed = false,
  compact = false,
}: TimelineProps) {
  const ordered = reversed ? [...events].reverse() : events
  return (
    <AccordionPrimitive.Root
      type="multiple"
      value={expanded}
      onValueChange={onExpandedChange}
      asChild
    >
      <ol
        className={styles.timeline}
        data-slot="timeline"
        data-compact={compact}
      >
        {ordered.map(({ id, date, title, detail, status }) => {
          const heading = (
            <>
              <time dateTime={date}>
                {compact
                  ? Number(date.slice(5, 7)) + "/" + Number(date.slice(8, 10))
                  : Number(date.slice(5, 7)) +
                    "월 " +
                    Number(date.slice(8, 10)) +
                    "일"}
              </time>
              <span>{title}</span>
              {status && (
                <Badge tone={statuses[status].tone}>
                  {statuses[status].label}
                </Badge>
              )}
            </>
          )
          return (
            <AccordionPrimitive.Item key={id} value={id} asChild>
              <li
                data-slot="timeline-event"
                className={styles.event}
                data-status={status}
              >
                {detail ? (
                  <>
                    <AccordionPrimitive.Header>
                      <AccordionPrimitive.Trigger
                        className={styles.heading}
                        data-slot="timeline-trigger"
                      >
                        {heading}
                        <ChevronDown size={18} aria-hidden />
                      </AccordionPrimitive.Trigger>
                    </AccordionPrimitive.Header>
                    <AccordionPrimitive.Content
                      className={styles.detail}
                      data-slot="timeline-detail"
                    >
                      <div>{detail}</div>
                    </AccordionPrimitive.Content>
                  </>
                ) : (
                  <div className={styles.heading}>{heading}</div>
                )}
              </li>
            </AccordionPrimitive.Item>
          )
        })}
      </ol>
    </AccordionPrimitive.Root>
  )
}
