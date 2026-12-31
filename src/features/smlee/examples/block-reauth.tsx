"use client"

import { useRef, useState } from "react"

import { ReauthFlow } from "@/features/smlee/blocks/block-reauth"
import { ActionButton } from "@/features/smlee/components/button"
import { Label } from "@/features/smlee/components/fieldset"
import { TextAreaControl } from "@/features/smlee/components/input"

export default function Example() {
  const [draft, setDraft] = useState("회의록에 다음 발표 주제를 적어 주세요.")
  const [open, setOpen] = useState(false)
  const [published, setPublished] = useState("")
  const [failed, setFailed] = useState(false)
  const editor = useRef<HTMLTextAreaElement>(null)
  const cursor = useRef(0)
  function close() {
    setOpen(false)
    requestAnimationFrame(() => {
      editor.current?.focus()
      editor.current?.setSelectionRange(cursor.current, cursor.current)
    })
  }
  return (
    <div className="smlee-stack">
      <Label className="smlee-stack">
        회의록 초안
        <TextAreaControl
          ref={editor}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={4}
          readOnly={open}
        />
      </Label>
      {open ? (
        <>
          <p className="smlee-muted smlee-caption">
            확인용으로 임의의 문자를 입력해 주세요.
          </p>
          <ReauthFlow
            actionName="회의록 공개"
            draftName="금요일 회의록"
            onCancel={close}
            onConfirm={async () => {
              if (!failed) {
                setFailed(true)
                throw Error()
              }
              setPublished(draft)
              close()
            }}
          />
        </>
      ) : (
        <ActionButton
          disabled={!draft.trim()}
          onClick={() => {
            cursor.current = editor.current?.selectionStart ?? 0
            setOpen(true)
          }}
        >
          회의록 공개하기
        </ActionButton>
      )}
      {published && (
        <p role="status">공개된 회의록에는 “{published}”이 표시돼요.</p>
      )}
    </div>
  )
}
