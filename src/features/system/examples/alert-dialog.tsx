"use client"

import { useState } from "react"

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
  const [deleted, setDeleted] = useState(false)
  return (
    <div className="grid place-items-center gap-2">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive-soft">초안 삭제</Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="gap-3 p-5 text-center sm:max-w-80">
          <AlertDialogTitle>이 초안을 삭제할까요?</AlertDialogTitle>
          <AlertDialogDescription>
            아직 공개하지 않은 예시 초안이에요.
          </AlertDialogDescription>
          <AlertDialogFooter className="mt-3 grid grid-cols-2 gap-2">
            <AlertDialogCancel className="h-11 border-none bg-muted">
              취소
            </AlertDialogCancel>
            <AlertDialogAction
              className="h-11"
              onClick={() => setDeleted(true)}
            >
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <span className="text-xs text-muted-foreground" role="status">
        {deleted ? "예시 초안을 삭제했어요." : " "}
      </span>
    </div>
  )
}
