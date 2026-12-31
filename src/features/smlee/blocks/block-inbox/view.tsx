"use client"

import { useState } from "react"

import { Badge } from "@/features/smlee/components/badge"
import { ActionButton } from "@/features/smlee/components/button"
import { Segment } from "@/features/smlee/components/segment"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/features/smlee/components/select"

import type { InboxFlowProps } from "./props"

import "./style.css"

export function InboxFlow({ items, onRead, onOpen }: InboxFlowProps) {
  const [category, setCategory] = useState("전체")
  const [only, setOnly] = useState(false)
  const [busy, setBusy] = useState(false)
  const [undo, setUndo] = useState<string[]>([])
  const [error, setError] = useState("")
  const categories = ["전체", ...new Set(items.map((i) => i.category))]
  const group = items.filter(
    (i) => category === "전체" || i.category === category
  )
  const visible = group.filter((i) => !only || i.unread)
  const unread = group.filter((i) => i.unread).map((i) => i.id)
  async function read(ids: string[], value: boolean, bulk: boolean) {
    if (!ids.length || busy) return
    setBusy(true)
    setError("")
    try {
      await onRead(ids, value)
      if (bulk) setUndo(value ? ids : [])
    } catch {
      setError("읽음 상태를 바꾸지 못했어요. 다시 시도해 주세요.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="smlee-block-inbox">
      <div className="smlee-row">
        <h2>알림함</h2>
        <Badge label="읽지 않은 알림" value={unread.length} />
      </div>
      <div className="smlee-block-inbox-menu">
        <Segment
          label="알림 분류"
          options={categories.map((c) => ({
            id: c,
            label:
              c +
              " " +
              items.filter(
                (i) => i.unread && (c === "전체" || i.category === c)
              ).length,
          }))}
          value={category}
          onChange={setCategory}
        />
      </div>
      <NativeSelect
        className="smlee-block-inbox-select smlee-input"
        aria-label="알림 분류"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        {categories.map((c) => (
          <NativeSelectOption key={c}>{c}</NativeSelectOption>
        ))}
      </NativeSelect>
      <div className="smlee-row">
        <ActionButton
          variant="secondary"
          aria-pressed={only}
          onClick={() => setOnly((v) => !v)}
        >
          {only ? "전체 보기" : "읽지 않은 알림만"}
        </ActionButton>
        <ActionButton
          variant="secondary"
          disabled={busy || !unread.length}
          onClick={() => void read(unread, true, true)}
        >
          모두 읽음
        </ActionButton>
        {undo.length > 0 && (
          <ActionButton
            variant="secondary"
            disabled={busy}
            onClick={() => void read(undo, false, true)}
          >
            읽음 취소
          </ActionButton>
        )}
      </div>
      {error && (
        <p role="alert" className="smlee-error">
          {error}
        </p>
      )}
      {visible.map((i) => (
        <ActionButton
          variant="plain"
          key={i.id}
          className="smlee-block-inbox-item"
          data-unread={i.unread}
          disabled={busy}
          onClick={() => {
            onOpen(i.id)
            if (i.unread) void read([i.id], true, false)
          }}
        >
          <span>{i.category}</span>
          <strong>{i.subject}</strong>
          <span>{i.unread ? "읽지 않음" : "읽음"}</span>
        </ActionButton>
      ))}
      {!visible.length && (
        <p role="status">이 분류에 {only ? "읽지 않은 " : ""}알림이 없어요.</p>
      )}
    </section>
  )
}
