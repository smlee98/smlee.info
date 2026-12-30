"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp, Monitor, Moon, Sun } from "lucide-react"

import { Button } from "@/components/sml/button"

const modes = [
  { name: "밝게", Icon: Sun },
  { name: "어둡게", Icon: Moon },
  { name: "기기 설정", Icon: Monitor },
]
export function IconState({
  initial = "arrow",
  duration = "0.2",
  icon,
  onIconChange,
}: {
  duration?: string
  icon?: string
  onIconChange?: (icon: string) => void
  initial?: "arrow" | "mode"
} = {}) {
  const [open, setOpen] = useState(initial === "mode")
  const [local, setLocal] = useState(0)
  const ids = ["sun", "moon", "monitor"]
  const mode = icon ? Math.max(0, ids.indexOf(icon)) : local
  const { Icon, name } = modes[mode]
  return (
    <div className="grid w-full max-w-72 gap-2">
      <Button
        variant="secondary"
        className="justify-between [&_[data-slot=button-label]]:w-full"
        aria-expanded={open}
        aria-label="화살표 방향 바꾸기"
        onClick={() => setOpen(!open)}
      >
        <Icon className="size-5" />
        <span className="me-auto">{name}</span>
        <span className="relative grid size-5 place-items-center" aria-hidden>
          <ChevronUp
            style={{ transitionDuration: duration + "s" }}
            className={
              "absolute size-4 motion-safe:transition-transform motion-safe:duration-200 " +
              (open ? "translate-y-0.5 rotate-180" : "-translate-y-1")
            }
          />
          <ChevronDown
            style={{ transitionDuration: duration + "s" }}
            className={
              "absolute size-4 motion-safe:transition-transform motion-safe:duration-200 " +
              (open ? "-translate-y-0.5 rotate-180" : "translate-y-1")
            }
          />
        </span>
      </Button>
      {open && (
        <div className="grid grid-cols-3 gap-1">
          {modes.map(({ name, Icon }, index) => (
            <Button
              key={name}
              variant="ghost"
              className="aria-pressed:bg-muted"
              aria-label={name}
              aria-pressed={mode === index}
              onClick={() => {
                if (onIconChange) onIconChange(ids[index])
                else setLocal(index)
              }}
            >
              <Icon />
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
