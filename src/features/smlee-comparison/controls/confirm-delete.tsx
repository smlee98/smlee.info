"use client"

import { useRef, type ReactElement } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog"
import { Button } from "./button"

export function ConfirmDelete({
  children,
  title,
  description,
  onConfirm,
  actionLabel = "삭제",
}: {
  children: ReactElement
  title: string
  description?: string
  onConfirm: () => void
  actionLabel?: string
}) {
  const confirmed = useRef(false)
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent
        onCloseAutoFocus={(event) => {
          if (!confirmed.current) return
          event.preventDefault()
          confirmed.current = false
          onConfirm()
        }}
      >
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription className={description ? undefined : "sr-only"}>
          {description ?? "취소하면 변경하지 않아요."}
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <Button type="button" variant="weak" color="dark">
              취소
            </Button>
          </AlertDialogCancel>
          <AlertDialogAction>
            <Button
              type="button"
              variant="fill"
              color="danger"
              onClick={() => {
                confirmed.current = true
              }}
            >
              {actionLabel}
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
