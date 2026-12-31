"use client"

import { useState } from "react"

import { CreateWorkspaceFlow } from "@/features/smlee/blocks/block-create-workspace"

export default function Example({ sample }: { sample: string }) {
  const [retry, setRetry] = useState(false)
  return (
    <div className="smlee-block-create-workspace-example">
      <CreateWorkspaceFlow
        onCheck={async (slug) => slug !== "clay"}
        onCreate={async (_, slug) => slug}
        onInvite={async (_, guests) => {
          if (retry) return []
          setRetry(true)
          return guests.slice(-1).map((g) => g.email)
        }}
      />
      <p>
        {sample === "block-invite-team"
          ? "작업실을 만든 뒤 팀원에게 역할을 정해 주세요."
          : "예시 주소 clay는 이미 사용 중이에요."}
      </p>
    </div>
  )
}
