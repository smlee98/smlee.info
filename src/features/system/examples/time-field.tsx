"use client"

import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Button } from "@/components/ui/button"
import { TimeField } from "@/components/ui/date-picker"

export default function Example() {
  const toastOptions = useToastOptions()
  return (
    <form
      className="grid w-full max-w-64 gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const time = new FormData(event.currentTarget).get("reminder")
        if (
          typeof time !== "string" ||
          !time ||
          !event.currentTarget.checkValidity()
        )
          return
        toast.success(`${time}에 알려드려요.`, toastOptions())
      }}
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
    </form>
  )
}
