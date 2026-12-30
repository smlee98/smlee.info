"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Check, RotateCcw, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropZone } from "@/components/ui/drop-zone"
import { Progress } from "@/components/ui/progress"

type Status = "queued" | "sending" | "done" | "failed" | "cancelled"
type Entry = {
  id: number
  file: File
  status: Status
  progress: number
  attempt: number
}
type Transfer = (
  file: File,
  report: (percent: number) => void,
  signal: AbortSignal
) => Promise<void>
function demoTransfer(
  report: (n: number) => void,
  signal: AbortSignal,
  fail: boolean
) {
  return new Promise<void>((resolve, reject) => {
    let progress = 0
    function stop() {
      clearInterval(timer)
      signal.removeEventListener("abort", abort)
    }
    function abort() {
      stop()
      reject(new DOMException("Cancelled", "AbortError"))
    }
    const timer = setInterval(() => {
      progress = Math.min(100, progress + 14)
      report(progress)
      if (fail && progress >= 56) {
        stop()
        reject(new Error("Demo retry"))
      } else if (progress === 100) {
        stop()
        resolve()
      }
    }, 180)
    signal.addEventListener("abort", abort, { once: true })
  })
}
export default function Example({
  onSubmitFile,
}: { onSubmitFile?: Transfer } = {}) {
  const id = useId()
  const [entries, setEntries] = useState<Entry[]>([])
  const [notice, setNotice] = useState("")
  const seq = useRef(0)
  const header = useRef<HTMLHeadingElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [pickerVersion, refreshPicker] = useState(0)
  const operations = useRef(new Map<number, AbortController>())
  useEffect(() => {
    const current = operations.current
    return () => {
      current.forEach((c) => c.abort())
      current.clear()
    }
  }, [])
  function patch(id: number, change: Partial<Entry>) {
    if (change.status === "failed" || change.status === "done") {
      const row = list.current?.querySelector<HTMLElement>(
        '[data-transfer="' + id + '"]'
      )
      if (row?.contains(document.activeElement)) row.focus()
    }
    setEntries((list) =>
      list.map((e) => (e.id === id ? { ...e, ...change } : e))
    )
  }
  function add(files: File[]) {
    const known = new Set(entries.map((e) => e.file.name + ":" + e.file.size))
    const distinct = files.filter((f) => {
      const key = f.name + ":" + f.size
      if (known.has(key)) return false
      known.add(key)
      return true
    })
    const next = distinct.slice(0, 8 - entries.length).map((file) => ({
      id: seq.current++,
      file,
      status: "queued" as const,
      progress: 0,
      attempt: 0,
    }))
    setNotice(
      !distinct.length
        ? "이미 선택한 파일이에요."
        : next.length < distinct.length
          ? "최대 8개까지 선택할 수 있어요."
          : ""
    )
    setEntries((previous) => [...previous, ...next])
  }
  async function send(entry: Entry) {
    if (
      operations.current.has(entry.id) ||
      entry.status === "done" ||
      entry.status === "sending"
    )
      return
    const controller = new AbortController()
    operations.current.set(entry.id, controller)
    patch(entry.id, {
      status: "sending",
      progress: 0,
      attempt: entry.attempt + 1,
    })
    const report = (percent: number) => {
      if (
        operations.current.get(entry.id) === controller &&
        !controller.signal.aborted &&
        Number.isFinite(percent)
      )
        patch(entry.id, {
          progress: Math.round(Math.min(99, Math.max(0, percent))),
        })
    }
    try {
      if (onSubmitFile)
        await onSubmitFile(entry.file, report, controller.signal)
      else
        await demoTransfer(
          report,
          controller.signal,
          entry.id % 2 === 1 && entry.attempt === 0
        )
      if (!controller.signal.aborted)
        patch(entry.id, { status: "done", progress: 100 })
    } catch {
      if (!controller.signal.aborted) patch(entry.id, { status: "failed" })
    } finally {
      if (operations.current.get(entry.id) === controller)
        operations.current.delete(entry.id)
    }
  }
  const ready = entries.filter((e) => e.status === "queued")
  const done = entries.filter((e) => e.status === "done").length
  return (
    <section
      aria-labelledby={id + "-title"}
      className="mx-auto w-full max-w-[36rem] min-w-0 py-4 [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
      data-block-preview="file-submit"
    >
      <header className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2
            id={id + "-title"}
            ref={header}
            tabIndex={-1}
            className="text-xl/7 font-semibold tracking-tight break-keep outline-none"
          >
            프로젝트 자료 제출
          </h2>
        </div>
      </header>
      <div className="mb-3 grid gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <strong className="text-3xl tracking-tight tabular-nums">
            {done}
            <span className="ms-1 text-base text-muted-foreground">
              / {entries.length}개
            </span>
          </strong>
          <span className="text-sm text-muted-foreground">
            {entries.length ? "제출 완료" : "제출할 파일"}
          </span>
        </div>
        {entries.length > 0 && (
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-primary duration-200 motion-safe:transition-[width]"
              style={{ width: (done / entries.length) * 100 + "%" }}
            />
          </div>
        )}
      </div>{" "}
      {!entries.length && !onSubmitFile && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="min-h-11 w-full"
          onClick={() => {
            refreshPicker((version) => version + 1)
            add([
              new File(["demo"], "프로젝트 요약.pdf", {
                type: "application/pdf",
              }),
              new File(["demo"], "일정표.pdf", { type: "application/pdf" }),
            ])
            header.current?.focus({ preventScroll: true })
          }}
        >
          예시 파일 추가
        </Button>
      )}
      {entries.length > 0 && (
        <ul
          aria-label="제출 파일"
          ref={list}
          className="my-4 divide-y divide-border/65 border-y border-border/65"
        >
          {entries.map((entry) => {
            const { id, file, status, progress } = entry
            const text = {
              queued: "제출 대기",
              sending: "제출 중 " + progress + "%",
              failed: "제출하지 못했어요",
              done: "제출 완료",
              cancelled: "제출 취소됨",
            }[status]
            return (
              <li
                key={id}
                tabIndex={-1}
                data-transfer={id}
                aria-label={file.name}
                className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 rounded-lg py-3 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
              >
                <div className="min-w-0">
                  <p
                    title={file.name}
                    className="truncate text-[15px] font-medium"
                  >
                    {file.name}
                  </p>
                  <p
                    role={status !== "sending" ? "status" : undefined}
                    className={
                      "mt-0.5 flex items-center gap-1 text-xs " +
                      (status === "failed"
                        ? "text-destructive"
                        : "text-muted-foreground")
                    }
                  >
                    {status === "done" && <Check aria-hidden size={13} />}
                    {text}
                  </p>
                  {status === "failed" && (
                    <p className="mt-1 text-xs/5 break-keep text-muted-foreground">
                      {onSubmitFile
                        ? "전송을 마치지 못했어요."
                        : "예시 연결이 " + progress + "%에서 끊겼어요."}{" "}
                      이 파일만 다시 제출해 주세요.
                    </p>
                  )}
                </div>
                {(status === "failed" || status === "cancelled") && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={(event) => {
                      event.currentTarget.closest("li")?.focus()
                      void send(entry)
                    }}
                    aria-label={file.name + " 다시 제출"}
                  >
                    <RotateCcw aria-hidden className="size-3.5" />
                    재시도
                  </Button>
                )}
                {(status === "sending" || status === "queued") && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={
                      file.name + (status === "sending" ? " 취소" : " 제거")
                    }
                    onClick={(event) => {
                      const row = event.currentTarget.closest("li")
                      if (status === "sending") {
                        row?.focus()
                        operations.current.get(id)?.abort()
                        operations.current.delete(id)
                        patch(id, { status: "cancelled" })
                      } else {
                        const target =
                          row?.nextElementSibling ?? row?.previousElementSibling
                        if (target instanceof HTMLElement) target.focus()
                        else header.current?.focus()
                        setEntries((list) => list.filter((x) => x.id !== id))
                      }
                    }}
                  >
                    <X aria-hidden />
                  </Button>
                )}
                {status !== "queued" && (
                  <Progress
                    value={progress}
                    aria-label={file.name + " 제출 진행률"}
                    className="col-span-full h-1.5"
                  />
                )}
              </li>
            )
          })}
        </ul>
      )}
      <div className="mt-3 [&>div]:max-w-none">
        <DropZone
          key={pickerVersion}
          multiple
          accept={[".pdf", ".png", ".jpg", ".jpeg"]}
          maxSize={5_000_000}
          onFiles={add}
          description="PDF, PNG, JPEG · 최대 5MB"
        />
      </div>
      {notice && (
        <p role="status" className="mt-2 text-xs text-muted-foreground">
          {notice}
        </p>
      )}
      <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/65 pt-4">
        <span className="text-xs text-muted-foreground">
          {entries.length
            ? entries.length +
              "개 중 " +
              done +
              "개 완료" +
              (done === entries.length ? " · 제출을 마쳤어요." : "")
            : onSubmitFile
              ? "제출할 파일을 골라 주세요."
              : "예시 파일은 실제로 전송하지 않아요."}
        </span>
        <Button
          type="button"
          size="sm"
          className="w-full"
          disabled={!ready.length}
          onClick={() => {
            const first = entries.indexOf(ready[0])
            const target = list.current?.children[first]
            if (target instanceof HTMLElement) target.focus()
            ready.forEach((e) => void send(e))
          }}
        >
          제출하기
        </Button>
      </footer>
    </section>
  )
}
