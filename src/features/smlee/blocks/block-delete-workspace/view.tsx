"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Input } from "@/features/smlee/components/input"

import type { DeleteWorkspaceFlowProps } from "./props"

import "./style.css"

export function DeleteWorkspaceFlow({
  workspace,
  canDelete,
  onDelete,
  onCancel,
}: DeleteWorkspaceFlowProps) {
  const [name, setName] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [done, setDone] = useState(false)
  const valid = name === workspace.name && name.length > 0
  async function remove() {
    if (!valid || !canDelete || pending) return
    setPending(true)
    setError("")
    try {
      await onDelete(workspace.id, name)
      setDone(true)
      setName("")
    } catch {
      setName("")
      setError("작업실 이름과 권한을 확인하고 다시 입력해 주세요.")
    } finally {
      setPending(false)
    }
  }
  return (
    <section
      className="smlee-block-delete-workspace"
      onKeyDown={(e) => {
        if (e.key === "Escape" && !pending) {
          setName("")
          onCancel()
        }
      }}
    >
      <h2>{workspace.name}</h2>
      {done ? (
        <p role="status">작업실과 문서가 삭제됐어요.</p>
      ) : (
        <>
          <p>삭제하면 모든 멤버가 이 작업실에 접근할 수 없어요.</p>
          <dl>
            <div>
              <dt>멤버</dt>
              <dd>{workspace.members}명</dd>
            </div>
            <div>
              <dt>문서</dt>
              <dd>{workspace.documents}개</dd>
            </div>
          </dl>
          {canDelete ? (
            <>
              <Input
                label="작업실 이름을 그대로 입력해 주세요"
                value={name}
                onChange={(v) => {
                  setName(v)
                  setError("")
                }}
                readOnly={pending}
                error={
                  error ||
                  (name && !valid
                    ? "작업실 이름을 정확히 입력해 주세요."
                    : undefined)
                }
              />
              <div className="smlee-block-delete-workspace-controls">
                <ActionButton
                  disabled={pending}
                  variant="secondary"
                  onClick={() => {
                    setName("")
                    setError("")
                    onCancel()
                  }}
                >
                  취소
                </ActionButton>
                <ActionButton
                  variant="plain"
                  className="smlee-block-delete-workspace-delete"
                  disabled={!valid || pending}
                  onClick={() => void remove()}
                >
                  {pending ? "삭제 중" : "작업실 삭제"}
                </ActionButton>
              </div>
            </>
          ) : (
            <p role="status">관리자에게 삭제를 요청해 주세요.</p>
          )}
        </>
      )}
    </section>
  )
}
