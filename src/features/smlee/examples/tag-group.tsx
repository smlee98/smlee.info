"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { TextInput } from "@/features/smlee/components/input"
import { TagGroup } from "@/features/smlee/components/tag-group"

export default function Example() {
  const [ids, setIds] = useState(["소설", "과학", "시"]),
    [name, setName] = useState("")
  return (
    <div className="smlee-tag-group-library">
      <TagGroup
        tags={ids.map((id) => ({ id, label: id }))}
        label="독서 목록"
        onRemove={(id) => setIds(ids.filter((x) => x !== id))}
        onReorder={setIds}
      />
      <form
        className="smlee-row"
        onSubmit={(e) => {
          e.preventDefault()
          if (name.trim()) {
            setIds([...new Set([...ids, name.trim()])])
            setName("")
          }
        }}
      >
        <TextInput
          aria-label="새 태그"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <ActionButton type="submit">추가</ActionButton>
      </form>
    </div>
  )
}
