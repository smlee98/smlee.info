"use client"

import { useState } from "react"
import { Bell, RotateCcw } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Button } from "@/components/ui/button"
import { TimeField } from "@/components/ui/date-picker"
import { Daylight } from "@/components/sml/daylight"

const initial = "09:30"
const clock = (n: number) => String(n).padStart(2, "0")
const minutes = Array.from(
  { length: 14 * 60 + 1 },
  (_, i) => clock(8 + Math.floor(i / 60)) + ":" + clock(i % 60)
)

export default function Example() {
  const [time, setTime] = useState(initial)
  const options = useToastOptions()
  const index = minutes.indexOf(time)
  return (
    <form
      className="@container grid w-full max-w-[37rem] gap-4"
      onReset={() => {
        setTime(initial)
        toast.dismiss(options().id)
      }}
      onSubmit={(e) => {
        e.preventDefault()
        if (index >= 0 && e.currentTarget.checkValidity())
          toast.success(time + "에 알려드려요.", options())
      }}
    >
      <Daylight
        steps={minutes}
        label="해를 밀어 알림 시간 조절"
        value={index < 0 ? null : index}
        onChange={(i) => setTime(minutes[i])}
      >
        <span className="flex items-center gap-1.5 text-[15px] font-semibold">
          <Bell size={16} aria-hidden />
          알림 시간
        </span>
      </Daylight>
      <div className="flex min-w-0 flex-wrap items-end gap-2 px-1">
        <div className="min-w-28 flex-1 [&_label]:sr-only">
          <TimeField
            name="reminder"
            label="알림 시간"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
            min="08:00"
            max="22:00"
          />
        </div>
        <Button
          type="reset"
          variant="ghost"
          aria-label="초기화"
          className="size-11 p-0"
        >
          <RotateCcw aria-hidden size={16} />
        </Button>
        <Button type="submit" className="h-11 rounded-xl px-5">
          적용
        </Button>
      </div>
    </form>
  )
}
