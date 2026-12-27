"use client"

import { AlertCircle, Check, Clock3 } from "lucide-react"

import { Badge } from "@/components/ui/badge"

export default function Example() {
  return (
    <div
      role="group"
      aria-label="처리 상태"
      className="flex flex-wrap justify-center gap-2 [&>[data-slot=badge]]:h-6 [&>[data-slot=badge]]:px-2.5"
    >
      <Badge variant="success">
        <Check aria-hidden />
        완료
      </Badge>
      <Badge variant="warning">
        <Clock3 aria-hidden />
        검토 중
      </Badge>
      <Badge variant="danger">
        <AlertCircle aria-hidden />
        실패
      </Badge>
    </div>
  )
}
