// Adapted from src/components/ui/avatar.tsx
"use client"

import { Avatar as Primitive } from "radix-ui"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import type { AvatarProps } from "./props"

import "./style.css"

function AvatarRoot({
  size = "default",
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Root> & {
  size?: "sm" | "default" | "lg"
}) {
  return (
    <Primitive.Root
      data-slot="avatar"
      data-size={size}
      className={className}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Fallback>) {
  return (
    <Primitive.Fallback
      data-slot="avatar-fallback"
      className={className}
      {...props}
    />
  )
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Image>) {
  return (
    <Primitive.Image
      data-slot="avatar-image"
      className={className}
      {...props}
    />
  )
}

function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span data-slot="avatar-group-count" className={className} {...props} />
  )
}

export { AvatarRoot, AvatarImage, AvatarFallback, AvatarGroupCount }

function Portrait({ name, src }: { name: string; src?: string }) {
  return (
    <AvatarRoot>
      {src && <AvatarImage alt={name} src={src} />}
      <AvatarFallback aria-label={name} role="img">
        {name.slice(0, 1)}
      </AvatarFallback>
    </AvatarRoot>
  )
}
export function Avatar({ people, max = 3, onOpen }: AvatarProps) {
  const content = (
    <>
      {people.slice(0, max).map((p, i) => (
        <Portrait key={p.name + i} {...p} />
      ))}
      {people.length > max && (
        <AvatarGroupCount>+{people.length - max}</AvatarGroupCount>
      )}
    </>
  )
  return onOpen ? (
    <ControlButton
      variant="plain"
      className="smlee-avatar"
      onClick={onOpen}
      aria-label={"참여자 " + people.length + "명 보기"}
    >
      {content}
    </ControlButton>
  ) : (
    <div className="smlee-avatar">{content}</div>
  )
}
