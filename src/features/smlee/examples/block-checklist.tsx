"use client"

import { useState } from "react"

import { ChecklistFlow } from "@/features/smlee/blocks/block-checklist"
import { ActionButton } from "@/features/smlee/components/button"
import { TextInput } from "@/features/smlee/components/input"

export default function Example() {
  const [tasks, setTasks] = useState([
    { id: "cover", title: "표지 사진 고르기", done: true },
    { id: "invite", title: "친구 초대하기", done: true },
    { id: "title", title: "앨범 이름 정하기", done: false },
  ])
  const [current, setCurrent] = useState("")
  const [name, setName] = useState("여름 사진")
  function toggle(id: string, done: boolean) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done } : t)))
  }
  return (
    <div className="smlee-stack">
      <ChecklistFlow
        tasks={tasks}
        onToggle={async (id, done) => toggle(id, done)}
        onOpen={setCurrent}
      />
      {current && (
        <section className="smlee-stack">
          <h3>{tasks.find((t) => t.id === current)?.title}</h3>
          {current === "title" ? (
            <TextInput
              aria-label="앨범 이름"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          ) : (
            <p>
              {current === "cover"
                ? "표지는 바닷가 사진이에요."
                : "민지와 현우를 초대했어요."}
            </p>
          )}
          <ActionButton
            onClick={() => {
              toggle(current, true)
              setCurrent("")
            }}
          >
            완료하고 돌아가기
          </ActionButton>
        </section>
      )}
    </div>
  )
}
