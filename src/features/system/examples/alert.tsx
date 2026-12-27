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
  const [connected, setConnected] = useState(false)
  return (
    <Alert
      role="group"
      aria-label="동기화"
      className="max-w-80"
      variant={connected ? "success" : "default"}
    >
      {connected ? <Check aria-hidden /> : <CloudOff aria-hidden />}
      <div
        role="status"
        aria-atomic="true"
        className="row-span-2 min-w-0 space-y-0.5 break-keep"
      >
        <AlertTitle>{connected ? "연결됨" : "연결이 끊겼어요"}</AlertTitle>
        <AlertDescription className="text-current/80">
          {connected ? "자동으로 동기화해요." : "동기화를 잠시 멈췄어요."}
        </AlertDescription>
      </div>
      <AlertAction>
        <Button
          size="sm"
          variant={connected ? "ghost" : "default"}
          onClick={() => setConnected(!connected)}
        >
          {connected ? "초기화" : "재시도"}
        </Button>
      </AlertAction>
    </Alert>
  )
}
