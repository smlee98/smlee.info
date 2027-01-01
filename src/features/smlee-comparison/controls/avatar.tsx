"use client"

import * as React from "react"
import { Avatar as AvatarPrimitive } from "radix-ui"

import styles from "./identity.module.css"
import { cn } from "./utils"

function Avatar({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & {
  size?: "default" | "sm" | "lg"
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(styles.avatar, className)}
      {...props}
    />
  )
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(styles.image, className)}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(styles.fallback, className)}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-group"
      className={cn(styles.group, className)}
      {...props}
    />
  )
}

function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-group-count"
      className={cn(styles.count, className)}
      {...props}
    />
  )
}

function Portrait({
  name,
  src,
  size,
  "aria-hidden": hidden,
  onLoadingStatusChange,
  className,
}: {
  className?: string
  "aria-hidden"?: boolean
  name: string
  src?: string
  size?: "default" | "sm" | "lg"
  onLoadingStatusChange?: React.ComponentProps<
    typeof AvatarImage
  >["onLoadingStatusChange"]
}) {
  return (
    <Avatar
      className={className}
      size={size}
      role="img"
      aria-label={name}
      aria-hidden={hidden}
    >
      {src && (
        <AvatarImage
          src={src}
          alt=""
          onLoadingStatusChange={onLoadingStatusChange}
        />
      )}
      <AvatarFallback aria-hidden>
        {Array.from(name.trim())[0] || "?"}
      </AvatarFallback>
    </Avatar>
  )
}

export {
  Portrait,
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
}
