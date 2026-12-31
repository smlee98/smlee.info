"use client"

import { useEffect, useRef, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { DropZone } from "@/features/smlee/components/drop-zone"
import { Progress } from "@/features/smlee/components/progress-bar"

import type { FileSubmitFlowProps } from "./props"

import "./style.css"

type Upload = {
  file: File
  state: "uploading" | "failed" | "cancelled" | "ready"
  percent: number
  id?: string
  error?: string
}
export function FileSubmitFlow({
  accept,
  maxBytes,
  onUpload,
  onSubmit,
}: FileSubmitFlowProps) {
  const [rows, setRows] = useState<Upload[]>([])
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState("")
  const tasks = useRef(new Map<File, AbortController>())
  useEffect(() => {
    const running = tasks.current
    return () => running.forEach((task) => task.abort())
  }, [])
  function patch(file: File, change: Partial<Upload>) {
    setRows((prev) =>
      prev.map((row) => (row.file === file ? { ...row, ...change } : row))
    )
  }
  async function upload(file: File) {
    if (tasks.current.has(file)) return
    const controller = new AbortController()
    tasks.current.set(file, controller)
    patch(file, { state: "uploading", error: undefined, percent: 0 })
    try {
      const id = await onUpload(file, controller.signal, (percent) => {
        if (!controller.signal.aborted)
          patch(file, { percent: Math.max(0, Math.min(100, percent)) })
      })
      if (!controller.signal.aborted)
        patch(file, { state: "ready", id, percent: 100 })
    } catch {
      if (!controller.signal.aborted)
        patch(file, {
          state: "failed",
          error: "전송하지 못했어요. 다시 시도해 주세요.",
        })
    } finally {
      if (tasks.current.get(file) === controller) tasks.current.delete(file)
    }
  }
  function cancel(file: File) {
    tasks.current.get(file)?.abort()
    tasks.current.delete(file)
    patch(file, { state: "cancelled" })
  }
  function remove(file: File) {
    cancel(file)
    setRows((prev) => prev.filter((row) => row.file !== file))
  }
  function add(files: File[]) {
    const next = files.filter(
      (f) =>
        !rows.some(
          (row) =>
            row.file.name === f.name &&
            row.file.size === f.size &&
            row.file.lastModified === f.lastModified
        )
    )
    setRows((prev) => [
      ...prev,
      ...next.map((file) => ({
        file,
        state: "uploading" as const,
        percent: 0,
      })),
    ])
    next.forEach((f) => void upload(f))
  }
  async function submit() {
    if (busy || !rows.length || rows.some((r) => r.state !== "ready")) return
    setBusy(true)
    setError("")
    try {
      await onSubmit(rows.map((r) => r.id!))
      setDone(true)
    } catch {
      setError("제출을 마치지 못했어요. 다시 시도해 주세요.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="smlee-block-file-submit">
      <h2>파일 제출</h2>
      <p className="smlee-muted">
        {accept.join(", ")} · 파일당 {Math.round(maxBytes / 1024 / 1024)}MB 이하
      </p>
      {!done && !busy && (
        <DropZone
          files={[]}
          accept={accept}
          maxBytes={maxBytes}
          onAdd={add}
          onRemove={remove}
          multiple
        />
      )}
      {rows.map((r) => (
        <div
          key={r.file.name + r.file.lastModified + r.file.size}
          className="smlee-block-file-submit-item"
        >
          <div className="smlee-stack">
            <strong>{r.file.name}</strong>
            <Progress
              value={r.percent}
              max={100}
              label="전송률"
              unit="%"
              paused={r.state === "cancelled"}
            />
            <span className="smlee-caption">
              {r.state === "ready"
                ? "전송 완료"
                : r.state === "cancelled"
                  ? "중단됨"
                  : r.state === "failed"
                    ? r.error
                    : "전송 중"}
            </span>
          </div>
          {!done && (
            <div className="smlee-row">
              {r.state === "uploading" ? (
                <ActionButton
                  variant="secondary"
                  onClick={() => cancel(r.file)}
                >
                  중단
                </ActionButton>
              ) : (
                r.state !== "ready" && (
                  <ActionButton
                    variant="secondary"
                    onClick={() => void upload(r.file)}
                  >
                    다시 보내기
                  </ActionButton>
                )
              )}
              <ActionButton
                variant="secondary"
                disabled={busy}
                onClick={() => remove(r.file)}
              >
                제외
              </ActionButton>
            </div>
          )}
        </div>
      ))}
      {error && (
        <p className="smlee-error" role="alert">
          {error}
        </p>
      )}
      {done ? (
        <p role="status">{rows.length}개 파일을 제출했어요.</p>
      ) : (
        <ActionButton
          onClick={() => void submit()}
          disabled={
            busy || !rows.length || rows.some((r) => r.state !== "ready")
          }
        >
          파일 {rows.length}개 제출
        </ActionButton>
      )}
    </section>
  )
}
