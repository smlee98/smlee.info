"use client"

import { useState } from "react"

import { Kanban } from "@/components/ui/interactive-display"

const lanes = [
  { id: "todo", label: "할 일" },
  { id: "doing", label: "진행 중" },
  { id: "done", label: "완료" },
]
export default function Example() {
  const [tasks, setTasks] = useState([
    {
      id: "1",
      label: "피드백 정리",
      lane: "todo",
      detail: "사용성 테스트 3건",
      tag: "리서치",
    },
    {
      id: "2",
      label: "가이드 작성",
      lane: "doing",
      detail: "카드 사용 규칙",
      tag: "문서",
    },
    {
      id: "3",
      label: "구성 검토",
      lane: "todo",
      detail: "첫 화면 정리",
      tag: "디자인",
    },
    {
      id: "4",
      label: "동작 확인",
      lane: "done",
      detail: "키보드와 터치",
      tag: "검증",
    },
  ])
  return (
    <div className="w-full max-w-2xl min-w-0">
      <Kanban
        tasks={tasks}
        lanes={lanes}
        onChange={(item) =>
          setTasks((current) =>
            current.map((task) =>
              task.id === item.id ? { ...task, ...item } : task
            )
          )
        }
        onMove={(task, beforeId) =>
          setTasks((items) => {
            const old = items.find((item) => item.id === task.id)
            if (!old) return items
            const next = items.filter((item) => item.id !== task.id)
            const at = next.findIndex((item) => item.id === beforeId)
            next.splice(at < 0 ? next.length : at, 0, { ...old, ...task })
            return next
          })
        }
      />
    </div>
  )
}
