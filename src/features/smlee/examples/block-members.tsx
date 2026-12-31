"use client"

import { useState } from "react"

import { MembersFlow } from "@/features/smlee/blocks/block-members"

export default function Example() {
  const [members, setMembers] = useState([
    { id: "a", name: "도현", role: "관리자", locked: true },
    { id: "b", name: "지아", role: "편집자", locked: false },
    { id: "c", name: "지연", role: "편집자", locked: false },
  ])
  const [failed, setFailed] = useState(false)
  return (
    <MembersFlow
      members={members}
      roles={["열람자", "편집자"]}
      onUpdate={async (ids, role) => {
        const pending = !failed && ids.length > 1 ? [ids[1]] : []
        setFailed(true)
        setMembers((prev) =>
          prev.map((m) =>
            ids.includes(m.id) && !pending.includes(m.id) ? { ...m, role } : m
          )
        )
        return pending
      }}
    />
  )
}
