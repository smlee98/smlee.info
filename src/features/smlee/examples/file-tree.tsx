"use client"

import { useState } from "react"

import { FileTree } from "@/features/smlee/components/file-tree"

export default function Example() {
  const [expanded, show] = useState(["root"]),
    [selected, set] = useState("")
  return (
    <FileTree
      nodes={[
        { id: "root", name: "공연 자료", parent: null },
        { id: "sound", name: "음향", parent: "root" },
        { id: "music", name: "최종 악보.pdf", parent: "sound" },
        { id: "plan", name: "진행표.xlsx", parent: "root" },
      ]}
      expanded={expanded}
      selected={selected}
      onExpand={show}
      onSelect={set}
    />
  )
}
