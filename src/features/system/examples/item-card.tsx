"use client"

import { useState } from "react"
import { FileText } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ItemCard } from "@/components/ui/display"

export default function Example() {
  const [saved, setSaved] = useState(false)
  return (
    <ItemCard
      title="여행 계획"
      description="12월 23일에 수정"
      media={<FileText />}
      action={
        <Button
          size="xs"
          variant={saved ? "secondary" : "outline"}
          aria-pressed={saved}
          onClick={() => setSaved(!saved)}
        >
          {saved ? "저장됨" : "저장"}
        </Button>
      }
    />
  )
}
