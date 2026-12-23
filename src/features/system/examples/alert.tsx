"use client"

import { useState } from "react"
import { Check, CloudOff } from "lucide-react"

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export default function Example() {
  const [saved, save] = useState(false)
  return (
    <Alert
      role="status"
      className="max-w-80"
      variant={saved ? "success" : "default"}
    >
      {saved ? <Check /> : <CloudOff />}
      <AlertTitle>{saved ? "저장했어요" : "연결이 끊겼어요"}</AlertTitle>
      <AlertDescription>
        {saved ? "변경 사항을 반영했어요." : "다시 저장해 주세요."}
      </AlertDescription>
      <AlertAction>
        <Button
          size="sm"
          variant={saved ? "ghost" : "default"}
          onClick={() => save(!saved)}
        >
          {saved ? "초기화" : "재시도"}
        </Button>
      </AlertAction>
    </Alert>
  )
}
