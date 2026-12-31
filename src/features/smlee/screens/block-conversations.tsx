"use client"

import { useEffect, useRef, useState } from "react"

import { ChatMessage } from "@/features/smlee/components/chat-message"
import { PromptInput } from "@/features/smlee/components/prompt-input"
import { Segment } from "@/features/smlee/components/segment"

import "./screens.css"

const topics = ["배편 준비", "산책 코스"]
const replies = [
  "출항 20분 전까지 해솔항 2번 창구에서 표를 받아 주세요.",
  "선착장 오른쪽 길을 따르면 15분 뒤에 등대가 보여요.",
]
export default function Conversations() {
  const [topic, set] = useState(0)
  const [drafts, write] = useState([
    "몇 분 전에 도착하면 돼요?",
    "등대까지 어떻게 가요?",
  ])
  const [threads, add] = useState<string[][]>([[], []])
  const [busy, wait] = useState([false, false])
  const [files, attach] = useState<File[][]>([[], []])
  const [model, choose] = useState("간단히")
  const [action, tell] = useState("")
  const jobs = useRef<number[]>([])
  useEffect(() => {
    const timers = jobs.current
    return () => timers.forEach(clearTimeout)
  }, [])
  function edit(text: string) {
    write((old) => old.map((v, i) => (i === topic ? text : v)))
  }
  function finish() {
    clearTimeout(jobs.current[topic])
    wait((prev) => prev.map((v, i) => (topic === i ? false : v)))
  }
  function send() {
    if (!drafts[topic].trim() || busy[topic]) return
    const message =
      drafts[topic] + files[topic].map((f) => " · " + f.name).join("")
    add((old) =>
      old.map((list, i) => (i === topic ? [...list, message] : list))
    )
    edit("")
    attach((prev) => prev.map((f, i) => (i === topic ? [] : f)))
    wait((prev) => prev.map((v, i) => (topic === i ? true : v)))
    jobs.current[topic] = window.setTimeout(() => {
      add((old) =>
        old.map((list, i) => (i === topic ? [...list, replies[topic]] : list))
      )
      finish()
    }, 1100)
  }
  return (
    <div className="smlee-stack">
      <Segment
        label="대화 주제"
        options={topics.map((label, i) => ({ label, id: String(i) }))}
        value={String(topic)}
        onChange={(id) => {
          set(Number(id))
          tell("")
        }}
      />
      {threads[topic].map((body, i) => (
        <ChatMessage
          key={topic + "-" + i}
          id={String(i)}
          role={body === replies[topic] ? "assistant" : "user"}
          body={body}
          onAction={(_, key) => {
            if (key === "copy") void navigator.clipboard?.writeText(body)
            tell(
              key === "copy"
                ? "메시지를 복사했어요."
                : "응답에 의견을 남겼어요."
            )
          }}
        />
      ))}
      <p className="smlee-muted smlee-caption" role="status">
        {busy[topic]
          ? "안내를 확인하고 있어요."
          : action || "예시 답변은 이 화면 안에서만 만들어져요."}
      </p>
      <PromptInput
        text={drafts[topic]}
        onChange={edit}
        model={model}
        onModel={choose}
        files={files[topic]}
        onFileAction={(file, op) =>
          attach((old) =>
            old.map((f, i) =>
              i !== topic
                ? f
                : op === "remove"
                  ? f.filter((v) => v !== file)
                  : [...f, file]
            )
          )
        }
        busy={busy[topic]}
        onSend={send}
        onStop={finish}
      />
    </div>
  )
}
