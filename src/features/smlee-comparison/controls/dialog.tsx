"use client"

import type { ComponentProps } from "react"
import { Dialog as Primitive } from "radix-ui"

import { siteColorStyle } from "../color-tokens"
import styles from "./disclosure.module.css"

export const Dialog = Primitive.Root
export const DialogTrigger = Primitive.Trigger
export const DialogTitle = Primitive.Title

export function DialogContent({
  children,
  style,
  ...props
}: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className={styles.overlay} />
      <Primitive.Content
        data-slot="dialog-content"
        className={styles.dialog}
        aria-describedby={undefined}
        style={{ ...siteColorStyle, ...style }}
        {...props}
      >
        {children}
      </Primitive.Content>
    </Primitive.Portal>
  )
}
