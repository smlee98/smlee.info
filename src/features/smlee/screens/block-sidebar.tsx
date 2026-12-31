"use client"

import { useState } from "react"
import { FolderOpen, ListTodo, NotebookText, Search } from "lucide-react"

import { ActionButton } from "@/features/smlee/components/button"
import { Checkbox } from "@/features/smlee/components/checkbox"
import { Command } from "@/features/smlee/components/command"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/features/smlee/components/select"
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/features/smlee/components/sidebar"

import "./screens.css"

const books = [
  {
    name: "섬 기록실",
    image: "윤슬섬의 아침",
    tasks: ["첫 배를 타고 방파제 걷기", "등대 아래 물결을 녹음하기"],
    memo: "파란 등대의 불빛은 5초마다 돌아와요.",
  },
  {
    name: "사진 연구회",
    image: "여름 인화 목록",
    tasks: ["남쪽 창가에 놓을 사진 고르기", "엽서 세트 주문하기"],
    memo: "모래 질감이 살아나는 종이를 찾아요.",
  },
]
const tabs = ["오늘 할 일", "기록장", "자료함"]
export default function Workspace({ sample }: { sample: string }) {
  const [index, choose] = useState(0)
  const [places, move] = useState([0, 1])
  const [query, search] = useState("")
  const [open, toggle] = useState(sample === "block-quick-command")
  const [done, mark] = useState<string[]>([])
  const book = books[index],
    tab = places[index]
  function jump(n: number) {
    move((old) => old.map((v, i) => (i === index ? n : v)))
    toggle(false)
  }
  return (
    <div className="smlee-work">
      <nav aria-label="작업실">
        <SidebarHeader>
          <NativeSelect
            aria-label="작업실 전환"
            value={index}
            onChange={(e) => choose(Number(e.target.value))}
          >
            {books.map((b, i) => (
              <NativeSelectOption key={b.name} value={i}>
                {b.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <ActionButton
            variant="plain"
            type="button"
            onClick={() => toggle(true)}
          >
            <Search size={17} />
            빠른 명령
          </ActionButton>
        </SidebarHeader>
        <SidebarMenu>
          {tabs.map((t, i) => {
            const Icon = [ListTodo, NotebookText, FolderOpen][i]
            return (
              <SidebarMenuItem key={t}>
                <ActionButton
                  variant="plain"
                  type="button"
                  aria-current={tab === i ? "page" : undefined}
                  onClick={() => jump(i)}
                >
                  <Icon size={17} />
                  {t}
                </ActionButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </nav>
      <div className="smlee-stack">
        <p className="smlee-muted">{book.name}</p>
        <h3 className="smlee-title">{tabs[tab]}</h3>
        {tab === 0 ? (
          book.tasks.map((task) => (
            <Checkbox
              key={task}
              label={task}
              checked={done.includes(task)}
              onChange={() =>
                mark(
                  done.includes(task)
                    ? done.filter((t) => t !== task)
                    : [...done, task]
                )
              }
            />
          ))
        ) : (
          <p>{tab === 1 ? book.memo : book.image + ".jpg"}</p>
        )}
      </div>
      <Command
        label="작업실에서 찾기"
        items={tabs.map((label, i) => ({ label, id: String(i) }))}
        open={open}
        query={query}
        onQueryChange={search}
        onRun={(id) => jump(Number(id))}
        onClose={() => toggle(false)}
      />
    </div>
  )
}
