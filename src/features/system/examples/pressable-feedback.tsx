"use client"

import { useEffect, useState } from "react"
import { Check, RotateCcw, Send } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function Example() {
  const [pending, setPending] = useState(false)
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!pending) return
    const id = setTimeout(() => {
      setCount((v) => v + 1)
      setPending(false)
    }, 900)
    return () => clearTimeout(id)
  }, [pending])
  return (
    <div className="flex w-full max-w-64 items-center gap-2">
      <Button
        className="flex-1"
        loading={pending}
        onClick={() => setPending(true)}
      >
        {count ? <Check /> : <Send />}
        {count ? count + "건 보냈어요" : "보내기"}
      </Button>
      <Button
        aria-label="초기화"
        size="icon"
        variant="outline"
        disabled={pending}
        onClick={() => setCount(0)}
      >
        <RotateCcw />
      </Button>
    </div>
  )
}
