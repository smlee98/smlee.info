"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Label } from "@/features/smlee/components/fieldset"
import { TextInput } from "@/features/smlee/components/input"
import { Dialog } from "@/features/smlee/components/modal"

export default function Example({ sample }: { sample: string }) {
  const remove = sample === "alert-dialog"
  const [name, set] = useState("봄의 기록"),
    [draft, edit] = useState(name),
    [open, show] = useState(false)
  return (
    <div className="smlee-stack">
      <span>{name || "초안이 없어요"}</span>
      <ActionButton
        variant="secondary"
        onClick={() => {
          edit(name)
          show(true)
        }}
      >
        {remove ? (name ? "초안 삭제" : "초안 복원") : "제목 편집"}
      </ActionButton>
      <Dialog
        open={open}
        title={
          remove
            ? name
              ? "초안을 삭제할까요?"
              : "이전 초안을 복원할까요?"
            : "전시 제목"
        }
        destructive={remove && !!name}
        onClose={() => show(false)}
        onConfirm={async () => {
          if (!remove && !draft.trim()) throw Error()
          set(remove ? (name ? "" : "봄의 기록") : draft.trim())
        }}
      >
        {remove ? (
          <p>
            {name
              ? "봄의 기록을 목록에서 지워요."
              : "봄의 기록을 다시 목록에 넣어요."}
          </p>
        ) : (
          <Label className="smlee-stack">
            제목
            <TextInput value={draft} onChange={(e) => edit(e.target.value)} />
          </Label>
        )}
      </Dialog>
    </div>
  )
}
