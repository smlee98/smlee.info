"use client"

import { useState } from "react"

import { CommentsFlow } from "@/features/smlee/blocks/block-comments"

export default function Example() {
  const [comments, setComments] = useState<
    { id: string; author: string; body: string; parentId?: string }[]
  >([
    {
      id: "a",
      author: "다현",
      body: "전시 제목을 물가에서로 바꾸면 어떨까요?",
    },
    {
      id: "b",
      author: "진우",
      body: "사진의 분위기와 잘 어울려요.",
      parentId: "a",
    },
  ])
  return (
    <CommentsFlow
      comments={comments}
      onReply={async (parentId, body) =>
        setComments((prev) => [
          ...prev,
          { id: String(prev.length), parentId, author: "나", body },
        ])
      }
      onEdit={async (id, body) =>
        setComments((prev) =>
          prev.map((c) => (c.id === id ? { ...c, body } : c))
        )
      }
      onReact={() => {}}
    />
  )
}
