"use client"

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
  const title = "이 초안을 삭제할까요?"
  const description = "주간 회고 초안을 삭제하면 복구할 수 없어요."
  return (
    <div className="grid w-full min-w-0 place-items-center gap-3">
      <div className="w-full max-w-72 rounded-3xl bg-popover p-5 text-center text-popover-foreground shadow-sm ring-1 ring-border">
        <p className="text-lg font-semibold tracking-tight">{title}</p>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </div>
      <AlertDialog>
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
              onClick={() =>
                toast.success("예시 초안을 삭제했어요.", toastOptions())
              }
            >
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
