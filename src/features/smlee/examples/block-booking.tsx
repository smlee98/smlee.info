"use client"

import { useState } from "react"

import { BookingFlow } from "@/features/smlee/blocks/block-booking"

export default function Example() {
  const [conflict, setConflict] = useState(true)
  return (
    <BookingFlow
      timeZone="Asia/Seoul"
      closedWeekdays={[0]}
      loadSlots={async (day) =>
        day.getDay() === 0
          ? []
          : [10, 12, 14, 16].map((hour) => {
              const start = new Date(
                Date.UTC(
                  day.getFullYear(),
                  day.getMonth(),
                  day.getDate(),
                  hour - 9
                )
              )
              const past = start.getTime() < Date.now()
              return {
                id: String(hour),
                start,
                available: !past && hour !== 12,
                reason: past
                  ? "지난 시간"
                  : hour === 12
                    ? "점심시간"
                    : undefined,
              }
            })
      }
      onBook={async (id) => {
        if (id === "14" && conflict) {
          setConflict(false)
          return false
        }
        return true
      }}
    />
  )
}
