"use client"

import { useEffect, useState } from "react"
import { RefreshCw } from "lucide-react"

import { Loader } from "@/components/ui/chat-format"
import { Spinner } from "@/components/ui/spinner"
import { Button } from "@/components/sml/button"
import { Skeleton } from "@/components/sml/skeleton"

const variants = [
  ["ring", "링"],
  ["dots", "점"],
  ["radial", "방사형"],
  ["search", "검색"],
  ["pulse", "펄스"],
  ["skeleton", "스켈레톤"],
] as const
export function Waiting({
  initial = "article",
  delay,
}: {
  initial?: "article" | "short" | "answer" | "style"
  delay?: number
} = {}) {
  const [busy, setBusy] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const [ready, setReady] = useState(false)
  const [variant, setVariant] = useState<(typeof variants)[number][0]>("dots")
  const duration =
    delay ?? (initial === "short" ? 700 : initial === "article" ? 1250 : 1750)
  useEffect(() => {
    if (!busy) return
    const reveal = setTimeout(() => setWaiting(true), 160)
    const done = setTimeout(() => {
      setReady(true)
      setBusy(false)
      setWaiting(false)
    }, duration)
    return () => {
      clearTimeout(done)
      clearTimeout(reveal)
    }
  }, [busy, duration])
  return (
    <div className="grid w-full max-w-72 gap-3">
      <strong className="text-lg">
        {initial === "short"
          ? "받은 편지함"
          : initial === "article"
            ? "오늘의 소식"
            : "답변 준비"}
      </strong>
      <p className="text-sm">
        {initial === "short"
          ? "팀에서 온 메일"
          : initial === "article"
            ? "오늘 오후 2시에 회의가 있어요."
            : "회의에서 정한 일을 알려 주세요."}
      </p>
      <div aria-busy={busy} className="grid min-h-14 content-center gap-2">
        {waiting && initial === "article" && duration >= 950 ? (
          <>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-3/4" />
          </>
        ) : waiting && (initial === "short" || initial === "article") ? (
          <span className="flex items-center gap-2 text-sm">
            <Spinner aria-hidden />
            {initial === "short"
              ? "받은 편지함을 확인하고 있어요."
              : "내용을 불러오고 있어요."}
          </span>
        ) : initial === "style" ? (
          <Loader
            active={waiting}
            variant={variant}
            label={waiting ? "작업 중" : "정지된 로더 예시"}
          />
        ) : waiting ? (
          <span className="flex items-center gap-2 text-sm">
            <Loader variant={variant} active label="답변을 준비하고 있어요" />
            <span role="status">답변을 기다리고 있어요.</span>
          </span>
        ) : (
          <p role="status" className="text-sm text-muted-foreground">
            {ready
              ? initial === "short"
                ? "새 메일이 없어요."
                : initial === "article"
                  ? "세 번째 회의실에서 만나요."
                  : "필요한 내용부터 정리했어요."
              : ""}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {initial === "style" && (
          <select
            aria-label="로더 모양"
            className="h-11 rounded-xl bg-muted px-2 text-sm"
            value={variant}
            onChange={(e) => {
              const selected = variants.find(([v]) => v === e.target.value)
              if (selected) setVariant(selected[0])
            }}
          >
            {variants.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        )}
        <Button
          variant="secondary"
          data-preview-playing={busy ? "" : undefined}
          onClick={() => {
            setBusy(!busy)
            setWaiting(false)
          }}
        >
          {busy ? (
            initial === "style" ? (
              "정지"
            ) : (
              "응답 중지"
            )
          ) : initial === "style" ? (
            "시연 시작"
          ) : initial === "short" ? (
            <>
              <RefreshCw />
              새로고침
            </>
          ) : initial === "article" ? (
            "다시 불러오기"
          ) : (
            "응답 시연"
          )}
        </Button>
      </div>
    </div>
  )
}
