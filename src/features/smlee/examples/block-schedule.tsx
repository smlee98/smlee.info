"use client"

import { useState } from "react"

import { ScheduleFlow } from "@/features/smlee/blocks/block-schedule"

export default function Example({ sample }: { sample: string }) {
  const [day, setDay] = useState(new Date(2026, 5, 14))
  const [events, setEvents] = useState([
    {
      id: "1",
      title: "자료 정리",
      start: new Date(2026, 5, 14, 15),
      end: new Date(2026, 5, 14, 16),
      done: false,
    },
    {
      id: "2",
      title: "편집 회의",
      start: new Date(2026, 5, 15, 10),
      end: new Date(2026, 5, 15, 11),
      done: false,
    },
    {
      id: "3",
      title: "사진 촬영",
      start: new Date(2026, 5, 15, 13),
      end: new Date(2026, 5, 15, 14),
      done: false,
    },
  ])
  return (
    <div className="smlee-stack">
      {sample === "agenda" && (
        <p className="smlee-muted">
          일요일에서 월요일로 넘어가 약속 순서를 확인해 보세요.
        </p>
      )}
      <ScheduleFlow
        date={day}
        onDate={setDay}
        events={events}
        onDone={(id, done) =>
          setEvents((prev) =>
            prev.map((e) => (e.id === id ? { ...e, done } : e))
          )
        }
        onAdd={async (title, start, end) =>
          setEvents((prev) => [
            ...prev,
            { id: String(prev.length + 1), title, start, end, done: false },
          ])
        }
      />
    </div>
  )
}
