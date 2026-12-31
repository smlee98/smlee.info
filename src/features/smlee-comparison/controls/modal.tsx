"use client"

import * as React from "react"
import { Dialog as Primitive } from "radix-ui"

import { siteColorStyle } from "../color-tokens"
import styles from "./panels.module.css"
import { cn } from "./utils"

function Modal({ ...props }: React.ComponentProps<typeof Primitive.Root>) {
  return <Primitive.Root data-slot="modal" {...props} />
}

function ModalTrigger({
  ...props
}: React.ComponentProps<typeof Primitive.Trigger>) {
  return <Primitive.Trigger data-slot="modal-trigger" {...props} />
}

function ModalPortal({
  ...props
}: React.ComponentProps<typeof Primitive.Portal>) {
  return <Primitive.Portal data-slot="modal-portal" {...props} />
}

function ModalClose({
  ...props
}: React.ComponentProps<typeof Primitive.Close>) {
  return <Primitive.Close data-slot="modal-close" {...props} />
}

function ModalOverlay({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Overlay>) {
  return (
    <Primitive.Overlay
      data-slot="modal-overlay"
      className={cn(styles.overlay, className)}
      {...props}
    />
  )
}

function ModalContent({
  className,
  style,
  ...props
}: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <ModalPortal>
      <ModalOverlay />
      <Primitive.Content
        data-slot="modal-content"
        style={{ ...siteColorStyle, ...style }}
        className={cn(styles.panel, styles.modal, className)}
        {...props}
      />
    </ModalPortal>
  )
}
function ModalFooter({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="modal-footer"
      className={cn(styles.footer, className)}
      {...props}
    >
      {children}
    </div>
  )
}

function ModalTitle({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Title>) {
  return (
    <Primitive.Title
      data-slot="modal-title"
      className={cn(styles.title, className)}
      {...props}
    />
  )
}

function ModalDescription({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Description>) {
  return (
    <Primitive.Description
      data-slot="modal-description"
      className={cn(styles.description, className)}
      {...props}
    />
  )
}

export {
  Modal,
  ModalTrigger,
  ModalPortal,
  ModalClose,
  ModalOverlay,
  ModalContent,
  ModalFooter,
  ModalTitle,
  ModalDescription,
}
