"use client"

import { useEffect, useState } from "react"
import { RefreshCw } from "lucide-react"
import { toast } from "sonner"

import { usePendingFocus } from "@/hooks/use-pending-focus"
import { useToastOptions } from "@/hooks/use-toast-options"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export default function Example({ delay = 1200 }: { delay?: number } = {}) {
  const [loading, setLoading] = useState(false)
  const toastOptions = useToastOptions()
  const rememberFocus = usePendingFocus(loading)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => {
      setLoading(false)
      toast.success("받은 편지함을 업데이트했어요.", toastOptions())
    }, delay)
    return () => clearTimeout(timer)
  }, [loading, toastOptions, delay])

  return (
    <div className="grid justify-items-center gap-2">
      <Button
        variant="secondary"
        disabled={loading}
        aria-busy={loading}
        onClick={(event) => {
          rememberFocus(event.currentTarget)
          setLoading(true)
        }}
      >
        {loading ? <Spinner aria-hidden /> : <RefreshCw aria-hidden />}
        새로고침
      </Button>
      <p className="min-h-5 text-xs text-muted-foreground">
        <span role="status">{loading ? "업데이트 중" : null}</span>
        {!loading && "받은 편지함을 업데이트해요."}
      </p>
    </div>
  )
}
