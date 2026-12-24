"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Check, FileText, RotateCcw, X } from "lucide-react"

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
    setEntries([...entries, ...next])
  }
  async function send(entry: Entry) {
    if (operations.current.has(entry.id)) return
    const controller = new AbortController()
    operations.current.set(entry.id, controller)
    patch(entry.id, {
      status: "sending",
      progress: 0,
      attempt: entry.attempt + 1,
    })
    const report = (percent: number) => {
      if (!controller.signal.aborted && Number.isFinite(percent))
        patch(entry.id, {
          progress: Math.round(Math.min(100, Math.max(0, percent))),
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
      className="studio-block studio-block-padded max-w-[42rem]"
      data-block-preview="file-submit"
    >
      <header className="mb-4 flex items-center justify-between gap-2">
        <div>
          <p className="text-xs text-muted-foreground">제출 자료</p>
          <h2
            id={id + "-title"}
            ref={header}
            tabIndex={-1}
            className="mt-1 text-base/5 font-semibold tracking-tight break-keep outline-none"
          >
            프로젝트 자료 제출
          </h2>
        </div>
        <span className="studio-block-icon grid">
          <FileText aria-hidden size={20} />
        </span>
      </header>
      <div className="[&>div]:max-w-none">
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
      {!entries.length && !onSubmitFile && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-2"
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
          className="mt-4 divide-y divide-border/65 rounded-xl border border-border/65 px-3"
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
                className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 py-3"
              >
                <div className="min-w-0">
                  <p title={file.name} className="truncate text-sm font-medium">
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
                </div>
                {(status === "failed" || status === "cancelled") && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void send(entry)}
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
                    onClick={() => {
                      if (status === "sending") {
                        operations.current.get(id)?.abort()
                        operations.current.delete(id)
                        patch(id, { status: "cancelled" })
                      } else
                        setEntries((list) => list.filter((x) => x.id !== id))
                    }}
                  >
                    <X aria-hidden />
                  </Button>
                )}
                {status === "sending" && (
                  <Progress
                    value={progress}
                    aria-label={file.name + " 제출 진행률"}
                    className="col-span-full"
                  />
                )}
              </li>
            )
          })}
        </ul>
      )}
      <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/65 pt-4">
        <span className="text-xs text-muted-foreground">
          {entries.length
            ? entries.length + "개 중 " + done + "개 완료"
            : onSubmitFile
              ? "제출할 파일을 골라 주세요."
              : "예시 파일은 실제로 전송하지 않아요."}
        </span>
        <Button
          type="button"
          size="sm"
          className="@max-[18rem]:w-full"
          disabled={!ready.length}
          onClick={() => ready.forEach((e) => void send(e))}
        >
          제출하기
        </Button>
      </footer>
    </section>
  )
}
