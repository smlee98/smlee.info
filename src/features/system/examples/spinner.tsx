"use client"

import { useEffect, useState } from "react"
import { RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export default function Example() {
  const [loading, setLoading] = useState(false)
  const [complete, setComplete] = useState(false)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => {
      setLoading(false)
      setComplete(true)
    }, 1200)
    return () => clearTimeout(timer)
  }, [loading])

  return (
    <div className="grid justify-items-center gap-2">
      <Button
        variant="secondary"
        disabled={loading}
        aria-busy={loading}
        onClick={() => {
          setComplete(false)
          setLoading(true)
        }}
      >
        {loading ? <Spinner aria-hidden /> : <RefreshCw aria-hidden />}
        새로고침
      </Button>
      <p role="status" className="min-h-5 text-xs text-muted-foreground">
        {loading ? "업데이트 중" : complete ? "최신 상태예요." : ""}
      </p>
    </div>
  )
}
