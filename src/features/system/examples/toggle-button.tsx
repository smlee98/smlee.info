"use client"

import { Heart } from "lucide-react"

import { Toggle } from "@/components/ui/toggle"

export default function Example({
  variant = "default",
  size = "default",
}: { variant?: "default" | "outline"; size?: "default" | "sm" | "lg" } = {}) {
  return (
    <Toggle
      size={size}
      variant={variant}
      className="data-[state=on]:bg-rose-600 data-[state=on]:text-white data-[state=on]:[&_svg]:fill-current"
    >
      <Heart />
      좋아요
    </Toggle>
  )
}
