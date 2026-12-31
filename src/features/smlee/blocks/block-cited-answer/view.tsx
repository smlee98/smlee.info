"use client"

import { useRef, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import {
  CardContent,
  CardFooter,
  CardHeader,
  CardRoot,
} from "@/features/smlee/components/card"

import type { CitedAnswerFlowProps } from "./props"

import "./style.css"

export function CitedAnswerFlow({
  answer,
  citations,
  onOpen,
}: CitedAnswerFlowProps) {
  const [id, setId] = useState("")
  const selected = citations.find((c) => c.id === id)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const card = useRef<HTMLDivElement>(null)
  function close() {
    setId("")
    trigger.current?.focus()
  }
  return (
    <section
      className="smlee-block-cited-answer"
      onKeyDown={(e) => {
        if (e.key === "Escape" && id) close()
      }}
    >
      <div className="smlee-stack">
        <h2>답변과 근거</h2>
        <p className="smlee-block-cited-answer-text">
          {answer.split(/(\[[^\]]+\])/).map((part, i) => {
            const source = citations.find((c) => "[" + c.id + "]" === part)
            return source ? (
              <ActionButton
                variant="plain"
                key={i}
                aria-label={"인용 " + source.id + " " + source.title}
                aria-expanded={source.id === id}
                onClick={(e) => {
                  if (id === source.id) {
                    close()
                    return
                  }
                  trigger.current = e.currentTarget
                  setId(source.id)
                  requestAnimationFrame(() => card.current?.focus())
                }}
              >
                {source.id}
              </ActionButton>
            ) : (
              part
            )
          })}
        </p>
      </div>
      {selected && (
        <CardRoot
          role="complementary"
          surface="inset"
          ref={card}
          tabIndex={-1}
          aria-label={selected.title}
        >
          <CardHeader>
            <h3>{selected.title}</h3>
            <ActionButton variant="secondary" onClick={close}>
              닫기
            </ActionButton>
          </CardHeader>
          {selected.excerpt ? (
            <>
              <CardContent>
                <p>{selected.excerpt}</p>
              </CardContent>
              <CardFooter>
                <ActionButton onClick={() => onOpen(selected.id)}>
                  {selected.page ? selected.page + "쪽 열기" : "원문 보기"}
                </ActionButton>
              </CardFooter>
            </>
          ) : (
            <p role="status">자료를 확인할 수 없어요.</p>
          )}
        </CardRoot>
      )}
    </section>
  )
}
