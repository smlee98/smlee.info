"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import type { WorkStatus } from "@/components/ui/agent-progress"
import {
  ChatMessage,
  ChatMessageActions,
  ChatTool,
} from "@/components/ui/chat-content"
import { CodeBlock } from "@/components/ui/chat-format"
import { Button } from "@/components/sml/button"

const sources = [
  {
    name: "React API",
    domain: "react.dev",
    description: "React 공식 문서",
    note: "컴포넌트의 메모리는 상태로 관리해요.",
  },
  {
    name: "Radix Primitives",
    domain: "radix-ui.com",
    description: "접근 가능한 UI 프리미티브",
    note: "기본 프리미티브가 키보드와 초점 이동을 관리해요.",
  },
]

export function Answer({
  initial = "message",
}: { initial?: "message" | "actions" | "source" | "tool" } = {}) {
  const [active, setActive] = useState<number>()
  const [source, setSource] = useState<number>()
  const trigger = useRef<HTMLButtonElement>(null)
  const [version, setVersion] = useState(0)
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null)
  const text = version
    ? "바로 실행할 수 있는 다음 행동을 한 가지 추천해 보세요."
    : "먼저 요점을 한 줄로 정리해 보세요."
  const toastOptions = useToastOptions()
  const [status, setStatus] = useState<WorkStatus>("complete")
  useEffect(() => {
    if (status !== "running") return
    const timer = window.setTimeout(() => setStatus("complete"), 1750)
    return () => window.clearTimeout(timer)
  }, [status])
  return (
    <div
      className="grid w-full max-w-lg gap-4"
      onKeyDown={(event) => {
        if (event.key === "Escape" && active !== undefined) {
          setActive(undefined)
          trigger.current?.focus()
        }
      }}
    >
      {initial === "message" && (
        <ChatMessage speaker="user">
          포트폴리오 첫 문장, 어떻게 쓸까?
        </ChatMessage>
      )}
      <ChatMessage speaker="assistant">
        <p className="text-base font-medium">{text}</p>
        {initial !== "actions" && (
          <>
            <p>
              선택한 항목은 React 상태에 저장해요. 키보드 초점 이동은 Radix에
              맡겨요.
            </p>
            <div className="flex flex-wrap items-center gap-1">
              {sources.map(({ name }, i) => (
                <Button
                  key={name}
                  variant="ghost"
                  aria-expanded={active === i}
                  onClick={(event) => {
                    trigger.current = event.currentTarget
                    setActive(active === i ? undefined : i)
                  }}
                >
                  {name}
                </Button>
              ))}
            </div>
            {active !== undefined && (
              <div className="grid gap-2 rounded-xl bg-muted p-3 text-sm">
                <span>{sources[active].description}</span>
                <a
                  href={"https://" + sources[active].domain}
                  className="underline"
                  onClick={(event) => {
                    event.preventDefault()
                    setSource(active)
                  }}
                >
                  출처 열기
                </a>
                {source === active && <p>{sources[active].note}</p>}
              </div>
            )}
            <p>
              {status === "complete"
                ? "공개 일정에서 다음 릴리스를 찾았어요."
                : status === "error"
                  ? "일정을 불러오지 못했어요."
                  : "공개 일정을 확인하고 있어요."}
            </p>
            <ChatTool name="일정 조회" status={status}>
              <p className="mb-2 text-xs">검색 범위 · 공개 일정의 다음 배포</p>
              {status === "complete" ? (
                <CodeBlock
                  onCopySuccess={() =>
                    toast.success("코드를 복사했어요.", toastOptions())
                  }
                  language="json"
                  code={'{\n  "release": "2.4",\n  "milestone": "베타"\n}'}
                />
              ) : (
                <p className="text-[13px]">
                  {status === "error"
                    ? "공개 일정에 연결하지 못했어요."
                    : "공개 일정에서 다음 배포일을 찾고 있어요."}
                </p>
              )}
            </ChatTool>
          </>
        )}
        <div className="min-h-11">
          <ChatMessageActions
            text={text}
            onCopySuccess={() =>
              toast.success("응답을 복사했어요.", toastOptions())
            }
            onRetry={() => {
              setVersion(1 - version)
              setFeedback(null)
            }}
            feedback={feedback}
            onFeedback={setFeedback}
          />
        </div>
      </ChatMessage>
      {initial === "tool" && (
        <div
          role="group"
          aria-label="도구 실행 상태 바꾸기"
          className="flex flex-wrap gap-1 border-t border-border/70 pt-2"
        >
          {(
            [
              ["running", "확인 중"],
              ["complete", "완료"],
              ["error", "실패"],
            ] as const
          ).map(([value, label]) => (
            <Button
              size="default"
              key={value}
              variant={status === value ? "secondary" : "ghost"}
              aria-pressed={status === value}
              onClick={() => setStatus(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
