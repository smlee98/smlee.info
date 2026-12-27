"use client"

import { useRef } from "react"
import { FileText } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export default function Example() {
  const toastOptions = useToastOptions()
  const confirmed = useRef(false)
  const title = "이 초안을 삭제할까요?"
  const description = "주간 회고 초안을 삭제하면 복구할 수 없어요."
  return (
    <div className="grid w-full min-w-0 place-items-center gap-3">
      <div className="flex w-full max-w-64 items-center gap-3 rounded-[var(--ui-radius-surface)] border border-border/70 bg-card p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
          <FileText aria-hidden className="size-5" />
        </span>
        <div className="grid gap-0.5">
          <strong className="text-sm font-semibold">주간 회고</strong>
          <span className="text-xs text-muted-foreground">저장된 초안</span>
        </div>
      </div>
      <AlertDialog
        onOpenChange={(open) => {
          if (open) confirmed.current = false
        }}
      >
        <AlertDialogTrigger asChild>
          <Button variant="destructive-soft">초안 삭제</Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="gap-3 p-5 text-center sm:max-w-80">
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
          <AlertDialogFooter className="mt-3 grid grid-cols-2 gap-2">
            <AlertDialogCancel className="h-11">취소</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="h-11"
              onClick={() => {
                if (confirmed.current) return
                confirmed.current = true
                toast.success("예시 초안을 삭제했어요.", toastOptions())
              }}
            >
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
