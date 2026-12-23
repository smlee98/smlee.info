"use client"

import { AlertCircle, Check, Clock3 } from "lucide-react"

import { Badge } from "@/components/ui/badge"

export default function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Badge variant="success">
        <Check />
        완료
      </Badge>
      <Badge variant="warning">
        <Clock3 />
        검토 중
      </Badge>
      <Badge variant="danger">
        <AlertCircle />
        실패
      </Badge>
    </div>
  )
}
