"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { TimeField } from "@/components/ui/date-picker"

export default function Example() {
  const [saved, save] = useState("")
  return (
    <form
      className="grid w-full max-w-64 gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        save(String(new FormData(event.currentTarget).get("reminder")))
      }}
      onReset={() => save("")}
    >
      <TimeField
        label="알림 시간"
        name="reminder"
        defaultValue="09:30"
        required
        min="08:00"
        max="22:00"
      />
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm">
          적용
        </Button>
        <Button type="reset" size="sm" variant="ghost">
          초기화
        </Button>
      </div>
      {saved && (
        <p role="status" className="text-xs text-muted-foreground">
          {saved}에 알려드려요.
        </p>
      )}
    </form>
  )
}
