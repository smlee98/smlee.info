"use client"

import { Sparkles } from "lucide-react"

import { HoloCard } from "@/components/ui/interactive-display"

export default function Example() {
  return (
    <HoloCard className="flex min-h-44 w-full max-w-56 flex-col justify-end [&>[data-slot=holo-surface]]:pointer-events-none">
      <Sparkles className="mb-auto size-5 text-sky-200" aria-hidden />
      <h3 className="font-semibold">디자인 실험실</h3>
      <p className="mt-1 text-xs text-zinc-300">
        빛이 닿는 곳에 따라 색이 달라져요.
      </p>
    </HoloCard>
  )
}
