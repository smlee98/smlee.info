// Adapted from src/components/ui/alert-dialog.tsx
"use client"

import type { ComponentProps } from "react"
import { AlertDialog as Primitive } from "radix-ui"

const AlertDialog = Primitive.Root

function AlertDialogOverlay({
  className,
  ...props
}: ComponentProps<typeof Primitive.Overlay>) {
  return (
    <Primitive.Overlay
      data-slot="dialog-overlay"
      className={className ?? "smlee-modal-overlay"}

      {...props}
    />
  )
}

function AlertDialogContent({
  className,
  ...props
}: ComponentProps<typeof Primitive.Content>) {
  return (
    <>
      <AlertDialogOverlay />
      <Primitive.Content
        data-slot="dialog-content"

        className={className}
        {...props}
      />
    </>
  )
}

function AlertDialogTitle({
  className,
  ...props
}: ComponentProps<typeof Primitive.Title>) {
  return <Primitive.Title className={className} {...props} />
}

function AlertDialogDescription({
  className,
  ...props
}: ComponentProps<typeof Primitive.Description>) {
  return <Primitive.Description className={className} {...props} />
}

function AlertDialogCancel({
  children,
  ...props
}: ComponentProps<typeof Primitive.Cancel>) {
  return (
    <Primitive.Cancel {...props} asChild>
      {children}
    </Primitive.Cancel>
  )
}

export {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
}
