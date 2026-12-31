"use client"

import { useRef, useState } from "react"
import { ArrowDown, ArrowUp } from "lucide-react"

import { ActionButton } from "@/features/smlee/components/button"
import {
  CardFooter,
  CardRoot,
  CardTitle,
} from "@/features/smlee/components/card"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/features/smlee/components/select"

import "./screens.css"

const stages = ["준비", "진행 중", "완료"]
export default function Board() {
  const [columns, set] = useState([
    ["승선권 인쇄", "탑승 위치 안내"],
    ["좌석 점검"],
    ["출항 허가"],
  ])
  const drag = useRef<string | null>(null)
  const [notice, tell] = useState("")
  function move(task: string, to: number, position?: number) {
    const next = columns.map((col) => col.filter((v) => v !== task))
    next[to].splice(position ?? next[to].length, 0, task)
    set(next)
    tell(`${task} · ${stages[to]} ${next[to].indexOf(task) + 1}번째`)
    requestAnimationFrame(() =>
      document.getElementById("task-" + task.replaceAll(" ", "-"))?.focus()
    )
  }
  return (
    <div className="smlee-stack">
      <div className="smlee-board">
        {columns.map((tasks, col) => (
          <section
            key={col}
            onDragOver={(e) => {
              if (drag.current) e.preventDefault()
            }}
            onDrop={(e) => {
              e.preventDefault()
              if (drag.current) move(drag.current, col)
              drag.current = null
            }}
          >
            <h3>
              {stages[col]}　{tasks.length}
            </h3>
            {tasks.map((task, i) => (
              <CardRoot
                key={task}
                draggable
                onDragStart={(e) => {
                  drag.current = task
                  e.dataTransfer.setData("text/plain", task)
                }}
                onDragEnd={() => {
                  drag.current = null
                }}
              >
                <CardTitle>
                  <b>{task}</b>
                </CardTitle>
                <CardFooter className="smlee-row">
                  <NativeSelect
                    id={"task-" + task.replaceAll(" ", "-")}
                    aria-label={task + " 상태"}
                    value={col}
                    onChange={(e) => move(task, Number(e.target.value))}
                  >
                    {stages.map((v, j) => (
                      <NativeSelectOption key={v} value={j}>
                        {v}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  {tasks.length > 1 && (
                    <ActionButton
                      variant="icon"
                      aria-label={task + (i ? " 위로" : " 아래로")}
                      onClick={() => move(task, col, i ? i - 1 : 1)}
                    >
                      {i ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                    </ActionButton>
                  )}
                </CardFooter>
              </CardRoot>
            ))}
          </section>
        ))}
      </div>
      <span className="smlee-caption smlee-muted" role="status">
        {notice || "카드를 끌거나 상태를 선택해 옮겨 보세요."}
      </span>
    </div>
  )
}
