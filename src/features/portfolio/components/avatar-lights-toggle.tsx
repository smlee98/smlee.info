"use client"

import React from "react"
import { useHotkeys } from "react-hotkeys-hook"

import { useAvatarLights } from "@/hooks/use-avatar-lights"

export function AvatarLightsToggle(
  props: Omit<React.ComponentProps<"button">, "onClick">
) {
  const { toggleLights } = useAvatarLights()

  useHotkeys("l", toggleLights)

  return (
    <button aria-label="프로필 조명 전환" onClick={toggleLights} {...props} />
  )
}
