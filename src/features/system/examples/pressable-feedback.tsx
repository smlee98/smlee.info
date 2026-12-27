"use client"

import { useEffect, useState } from "react"
import { RotateCcw, Send } from "lucide-react"
import { toast } from "sonner"

import { usePendingFocus } from "@/hooks/use-pending-focus"
import { useToastOptions } from "@/hooks/use-toast-options"
import { Button } from "@/components/ui/button"

export default function Example() {
  const toastOptions = useToastOptions()
  const [pending, setPending] = useState(false)
  const [count, setCount] = useState(0)
  const rememberFocus = usePendingFocus(pending)
  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => {
      setCount((v) => v + 1)
      setPending(false)
      toast.success("메시지를 보냈어요.", toastOptions())
    }, 900)
    return () => clearTimeout(timer)
  }, [pending, toastOptions])
  return (
    <div className="flex w-full max-w-64 items-center gap-2">
      <Button
        className="flex-1"
        loading={pending}
        onClick={(event) => {
          // Captured touch can dispatch click on its original target after dragging out.
          const rect = event.currentTarget.getBoundingClientRect()
          if (
            event.detail &&
            (event.clientX < rect.left ||
              event.clientX > rect.right ||
              event.clientY < rect.top ||
              event.clientY > rect.bottom)
          )
            return
          rememberFocus(event.currentTarget)
          setPending(true)
        }}
      >
        <Send /> 보내기
        {count > 0 && <span className="tabular-nums">{count}건</span>}
      </Button>
      <Button
        aria-label="초기화"
        size="icon"
        variant="outline"
        disabled={pending || count === 0}
        onClick={() => setCount(0)}
      >
        <RotateCcw />
      </Button>
    </div>
  )
}
