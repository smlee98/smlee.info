"use client"

import { useState } from "react"
import { CloudOff } from "lucide-react"

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Button } from "@/components/sml/button"

export default function Example() {
  const [connected, setConnected] = useState(false)
  return (
    <div className="grid w-full max-w-80 gap-3">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-lg">공유 문서</strong>
        {connected && (
          <Button variant="ghost" onClick={() => setConnected(false)}>
            연결 끊기
          </Button>
        )}
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {connected
          ? "모든 변경 사항을 저장했어요."
          : "저장하지 못한 변경 사항 1건"}
      </p>
      {!connected && (
        <Alert className="rounded-2xl bg-muted/65 p-4">
          <CloudOff aria-hidden />
          <div role="alert" className="row-span-2 min-w-0 space-y-1">
            <AlertTitle>연결이 끊겼어요</AlertTitle>
            <AlertDescription>다시 연결하면 이어서 저장해요.</AlertDescription>
          </div>
          <AlertAction>
            <Button onClick={() => setConnected(true)}>재시도</Button>
          </AlertAction>
        </Alert>
      )}
    </div>
  )
}
