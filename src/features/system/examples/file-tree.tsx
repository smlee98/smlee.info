"use client"

import { useState } from "react"

import { FileTree } from "@/components/ui/interactive-display"

const nodes = [
  {
    id: "docs",
    name: "docs",
    children: [
      { id: "start", name: "시작하기.md" },
      { id: "next", name: "다음 단계.md" },
    ],
  },
  {
    id: "assets",
    name: "assets",
    children: [{ id: "icon", name: "아이콘.svg" }],
  },
  { id: "readme", name: "README.md" },
]
export default function Example() {
  const [value, setValue] = useState("readme")
  return (
    <div className="grid w-full max-w-80 gap-3 [&_[role=tree]]:border-0 [&_[role=tree]]:bg-transparent [&_[role=treeitem]]:min-h-11 [&_[role=treeitem]]:rounded-xl">
      <output className="min-w-0 px-2 text-base font-semibold break-all">
        {(
          {
            docs: "docs",
            assets: "assets",
            start: "docs / 시작하기.md",
            next: "docs / 다음 단계.md",
            icon: "assets / 아이콘.svg",
            readme: "README.md",
          } as Record<string, string>
        )[value] ?? value}
      </output>
      <FileTree nodes={nodes} value={value} onValueChange={setValue} />
    </div>
  )
}
