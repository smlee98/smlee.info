"use client"

import type { ComponentProps } from "react"
import { AlertDialog as Primitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { DialogFooter, DialogHeader } from "@/components/ui/dialog"

const AlertDialog = Primitive.Root
const AlertDialogTrigger = Primitive.Trigger
const AlertDialogPortal = Primitive.Portal
const AlertDialogHeader = DialogHeader
const AlertDialogFooter = DialogFooter
function AlertDialogOverlay({
  className,
  ...props
}: ComponentProps<typeof Primitive.Overlay>) {
  return (
    <Primitive.Overlay
      data-slot="dialog-overlay"
      data-ui-alert=""
      className={cn("fixed inset-0 z-50 bg-black/50", className)}
      {...props}
    />
  )
}
function AlertDialogContent({
  className,
  ...props
}: ComponentProps<typeof Primitive.Content>) {
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <Primitive.Content
        data-slot="dialog-content"
        data-ui-alert=""
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-5 overflow-y-auto overscroll-contain rounded-3xl bg-popover p-6 text-sm text-popover-foreground shadow-[0_4px_16px_rgb(0_0_0/8%)] outline-hidden sm:max-w-sm dark:ring-1 dark:ring-white/10",
          className
        )}
        {...props}
      />
    </AlertDialogPortal>
  )
}
function AlertDialogTitle({
  className,
  ...props
}: ComponentProps<typeof Primitive.Title>) {
  return (
    <Primitive.Title
      className={cn("text-lg font-semibold tracking-tight", className)}
      {...props}
    />
  )
}
function AlertDialogDescription({
  className,
  ...props
}: ComponentProps<typeof Primitive.Description>) {
  return (
    <Primitive.Description
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}
function AlertDialogAction({
  asChild,
  children,
  variant,
  ...props
}: ComponentProps<typeof Primitive.Action> & {
  variant?: ComponentProps<typeof Button>["variant"]
}) {
  return (
    <Primitive.Action {...props} asChild>
      <Button asChild={asChild} variant={variant}>
        {children}
      </Button>
    </Primitive.Action>
  )
}
function AlertDialogCancel({
  asChild,
  children,
  ...props
}: ComponentProps<typeof Primitive.Cancel>) {
  return (
    <Primitive.Cancel {...props} asChild>
      <Button asChild={asChild} variant="outline">
        {children}
      </Button>
    </Primitive.Cancel>
  )
}
export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
