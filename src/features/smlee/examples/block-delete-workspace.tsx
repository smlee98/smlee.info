"use client"

import { useState } from "react"

import { DeleteWorkspaceFlow } from "@/features/smlee/blocks/block-delete-workspace"
import { ActionButton } from "@/features/smlee/components/button"

export default function Example() {
  const [open, setOpen] = useState(true)
  const [allowed, setAllowed] = useState(true)
  return (
    <div className="smlee-stack">
      <p className="smlee-muted">
        연습용 작업실이에요. 실제 문서는 삭제되지 않아요.
      </p>
      <ActionButton variant="secondary" onClick={() => setAllowed(!allowed)}>
        {allowed ? "열람자 화면 보기" : "관리자 화면 보기"}
      </ActionButton>
      {open ? (
        <DeleteWorkspaceFlow
          workspace={{
            id: "summer",
            name: "여름 기록",
            members: 6,
            documents: 24,
          }}
          canDelete={allowed}
          onDelete={async () => {}}
          onCancel={() => setOpen(false)}
        />
      ) : (
        <ActionButton onClick={() => setOpen(true)}>
          삭제 범위 다시 확인
        </ActionButton>
      )}
    </div>
  )
}
