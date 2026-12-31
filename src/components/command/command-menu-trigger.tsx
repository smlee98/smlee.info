"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { useHotkeys } from "react-hotkeys-hook"

import { trackEvent } from "@/lib/events"
import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { SearchIcon } from "@/components/icons"
import type { DocPreview } from "@/features/doc/types/document"

const loadMenu = () => import("./command-menu")
const CommandMenu = dynamic(loadMenu)

export function CommandMenuTrigger({
  docs,
  enabledHotkeys = false,
}: {
  docs: DocPreview[]
  enabledHotkeys?: boolean
}) {
  // Mount on first use, then keep the dialog mounted for its exit animation.
  const [open, setOpen] = useState<boolean>()

  useHotkeys(
    "mod+k, slash",
    (e) => {
      e.preventDefault()

      setOpen((open) => {
        if (!open) {
          trackEvent({
            name: "open_command_menu",
            properties: {
              method: "keyboard",
              key: e.key === "/" ? "/" : e.metaKey ? "cmd+k" : "ctrl+k",
            },
          })
        }
        return !open
      })
    },
    {
      enabled: enabledHotkeys,
      // A focused control can own this shortcut. Document listeners still run
      // after React handles the key on the same event target.
      ignoreEventWhen: (event) =>
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.repeat,
    }
  )

  return (
    <>
      <Button
        data-slot="command-menu-trigger"
        aria-label="사이트 검색"
        className="gap-1.5 border-none px-1.5 text-muted-foreground will-change-[scale] select-none"
        variant="ghost"
        size="sm"
        onPointerEnter={loadMenu}
        onFocus={loadMenu}
        onClick={() => {
          setOpen(true)
          trackEvent({
            name: "open_command_menu",
            properties: {
              method: "click",
            },
          })
        }}
      >
        <SearchIcon />

        <span className="font-sans text-sm/4 font-medium @min-[40rem]/site:hidden">
          검색
        </span>

        <KbdGroup className="hidden gap-0.75 @min-[40rem]/site:in-[.os-macos_&]:flex">
          <Kbd className="w-5 min-w-auto">⌘</Kbd>
          <Kbd className="w-5 min-w-auto">K</Kbd>
        </KbdGroup>

        <KbdGroup className="hidden gap-0.75 @min-[40rem]/site:not-[.os-macos_&]:flex">
          <Kbd>Ctrl</Kbd>
          <Kbd className="w-5 min-w-auto">K</Kbd>
        </KbdGroup>
      </Button>
      {open !== undefined && (
        <CommandMenu docs={docs} open={open} setOpen={setOpen} />
      )}
    </>
  )
}
