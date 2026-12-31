"use client"

import { useState } from "react"

import { Breadcrumbs } from "@/features/smlee/components/breadcrumbs"
import { ActionButton } from "@/features/smlee/components/button"

const path = ["자료실", "공연", "봄", "리허설", "녹음"]
export default function Example() {
  const [level, setLevel] = useState(4)
  return (
    <div className="smlee-breadcrumbs-folder">
      <div
        onClick={(e) => {
          const a = (e.target as HTMLElement).closest("a")
          if (a) {
            e.preventDefault()
            setLevel(Number(a.getAttribute("href")?.slice(1)))
          }
        }}
      >
        <Breadcrumbs
          items={path
            .slice(0, level)
            .map((label, i) => ({ label, href: "#" + i }))}
          current={path[level]}
          maxVisible={2}
        />
      </div>
      <strong>{path[level]} 폴더</strong>
      {level < 4 && (
        <ActionButton variant="secondary" onClick={() => setLevel(level + 1)}>
          {path[level + 1]} 열기
        </ActionButton>
      )}
    </div>
  )
}
