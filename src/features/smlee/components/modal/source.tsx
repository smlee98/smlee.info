// Adapted from src/components/ui/dialog.tsx
"use client"

import * as React from "react"
import { useState } from "react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { ActionButton as Action } from "@/features/smlee/components/button"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "./alert-dialog"
import type { DialogProps } from "./props"

import "./style.css"

function DialogRoot({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogOverlay({
  className,

  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay> & {
  variant?: "opaque" | "blur" | "transparent"
}) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={className ?? "smlee-modal-overlay"}

      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showOverlay = true,
  overlayVariant,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showOverlay?: boolean
  overlayVariant?: React.ComponentProps<typeof DialogOverlay>["variant"]
}) {
  return (
    <>
      {showOverlay && <DialogOverlay variant={overlayVariant} />}
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={className}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </>
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={className}
      {...props}
    />
  )
}

export { DialogRoot, DialogContent, DialogTitle }

export function Dialog({
  open,
  title,
  children,
  destructive,
  onConfirm,
  onClose,
}: DialogProps) {
  const [working, setWorking] = useState(false),
    [error, setError] = useState(false)
  async function save() {
    setError(false)
    setWorking(true)
    try {
      await onConfirm()
      onClose()
    } catch {
      setError(true)
    } finally {
      setWorking(false)
    }
  }
  const Root = destructive ? AlertDialog : DialogRoot,
    Content = destructive ? AlertDialogContent : DialogContent,
    Title = destructive ? AlertDialogTitle : DialogTitle
  const cancel = (
    <Action
      disabled={working}
      variant="secondary"
      onClick={destructive ? undefined : onClose}
    >
      취소
    </Action>
  )
  return (
    <Root
      open={open}
      onOpenChange={(v) => {
        if (!v && !working) onClose()
      }}
    >
      <Content
        className="smlee-modal"
        aria-describedby={undefined}
        onEscapeKeyDown={(e) => {
          if (working) e.preventDefault()
        }}
      >
        <Title className="smlee-title">{title}</Title>
        <div className="smlee-modal-body">
          {destructive ? (
            <AlertDialogDescription asChild>
              <div>{children}</div>
            </AlertDialogDescription>
          ) : (
            children
          )}
          {error && (
            <p role="alert" className="smlee-error">
              저장하지 못했어요. 다시 시도해 주세요.
            </p>
          )}
        </div>
        <footer>
          {destructive ? (
            <AlertDialogCancel>{cancel}</AlertDialogCancel>
          ) : (
            cancel
          )}
          <Action variant="default" disabled={working} onClick={save}>
            {working ? "처리 중" : destructive ? "삭제하기" : "저장하기"}
          </Action>
        </footer>
      </Content>
    </Root>
  )
}

export function Layer({
  title,
  children,
  onClose,
  className,
}: {
  title: string
  children: React.ReactNode
  onClose: () => void
  className?: string
}) {
  const trigger = React.useRef<HTMLElement | null>(null)
  return (
    <DialogRoot
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        className={["smlee-layer", className].filter(Boolean).join(" ")}
        aria-describedby={undefined}
        onOpenAutoFocus={() => {
          if (document.activeElement instanceof HTMLElement)
            trigger.current = document.activeElement
        }}
        onCloseAutoFocus={(event) => {
          if (!trigger.current?.isConnected) return
          event.preventDefault()
          trigger.current.focus({ preventScroll: true })
        }}
      >
        <DialogTitle className="smlee-layer-title">{title}</DialogTitle>
        <div>{children}</div>
      </DialogContent>
    </DialogRoot>
  )
}
